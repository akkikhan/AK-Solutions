"""
Local Video Generation Server using Stable Video Diffusion (SVD)
Runs on port 5052 - completely offline after initial model download
Uses GPU (CUDA) for fast generation
Production-ready solution
"""
from flask import Flask, request, jsonify
from flask_cors import CORS
import torch
from diffusers import StableVideoDiffusionPipeline
from diffusers.utils import load_image, export_to_video
import io
import base64
from PIL import Image
import threading
import os
import numpy as np
from pathlib import Path
import tempfile
import imageio

app = Flask(__name__)
CORS(app)

# Global pipeline (loaded once)
pipe = None
pipe_lock = threading.Lock()

# Model options
MODELS = {
    'svd': 'stabilityai/stable-video-diffusion-img2vid',
    'svd-xt': 'stabilityai/stable-video-diffusion-img2vid-xt',
}

def get_device():
    """Get the best available device"""
    if torch.cuda.is_available():
        return "cuda"
    return "cpu"

def load_pipeline(model_id='svd'):
    """Load the Stable Video Diffusion pipeline"""
    global pipe
    
    model_name = MODELS.get(model_id, MODELS['svd'])
    device = get_device()
    
    print(f"Loading video model: {model_name} on {device}...")
    print(f"This may take several minutes on first run (downloading ~5GB model)...")
    
    try:
        import traceback
        pipe = StableVideoDiffusionPipeline.from_pretrained(
            model_name,
            torch_dtype=torch.float16 if device == "cuda" else torch.float32,
            variant="fp16" if device == "cuda" else None,
        )
        pipe = pipe.to(device)
        pipe.enable_model_cpu_offload()
        
        # Use memory efficient attention if available
        if hasattr(pipe, 'enable_attention_slicing'):
            pipe.enable_attention_slicing()
        
        print(f"Model loaded successfully on {device}")
        return True
    except Exception as e:
        print(f"Error loading model: {e}")
        traceback.print_exc()
        pipe = None
        return False

@app.route('/health', methods=['GET'])
def health():
    """Health check endpoint"""
    return jsonify({
        'status': 'ok',
        'model_loaded': pipe is not None,
        'device': get_device(),
    })

@app.route('/api/video/load', methods=['POST'])
def load_model():
    """Load a specific model"""
    global pipe
    
    data = request.json or {}
    model_id = data.get('model', 'svd')
    
    with pipe_lock:
        if load_pipeline(model_id):
            return jsonify({
                'success': True,
                'model': model_id,
                'device': get_device(),
            })
        else:
            return jsonify({
                'error': 'Failed to load model',
                'hint': 'Check server console for detailed error. Model download may take time on first run (~5GB).'
            }), 500

@app.route('/api/video/generate', methods=['POST'])
def generate_video():
    """Generate a video from an image"""
    global pipe
    
    if pipe is None:
        # Auto-load default model
        with pipe_lock:
            if pipe is None:
                if not load_pipeline('svd'):
                    return jsonify({
                        'error': 'Failed to load model',
                        'hint': 'Check server console for detailed error. Model download may take time on first run (~5GB).'
                    }), 500
    
    try:
        data = request.json
        prompt = data.get('prompt', '')
        image_data = data.get('image')  # Base64 encoded image
        num_frames = data.get('num_frames', 25)  # Default 25 frames (~1 second at 25fps)
        num_inference_steps = min(data.get('num_inference_steps', 25), 50)
        motion_bucket_id = data.get('motion_bucket_id', 127)  # Motion intensity (1-255)
        fps = data.get('fps', 7)  # Frames per second
        
        if not image_data and not prompt:
            return jsonify({'error': 'Either image or prompt is required'}), 400
        
        # If prompt provided but no image, generate image first using text-to-image
        if prompt and not image_data:
            # For text-to-video, we need to generate an image first
            # This is a limitation - SVD requires an input image
            return jsonify({
                'error': 'Stable Video Diffusion requires an input image',
                'hint': 'Please provide an image. For text-to-video, generate an image first and then convert to video.',
                'suggestion': 'Use image generation first, then video generation'
            }), 400
        
        # Decode base64 image
        try:
            if image_data.startswith('data:image'):
                image_data = image_data.split(',')[1]
            image_bytes = base64.b64decode(image_data)
            image = Image.open(io.BytesIO(image_bytes))
            image = image.convert('RGB')
            # Resize to 1024x576 (SVD recommended size) - maintain aspect ratio
            # SVD works best with 1024x576 or 576x1024
            original_width, original_height = image.size
            target_width, target_height = 1024, 576
            
            # Maintain aspect ratio
            aspect_ratio = original_width / original_height
            if aspect_ratio > (target_width / target_height):
                # Wider than target, fit to width
                new_width = target_width
                new_height = int(target_width / aspect_ratio)
            else:
                # Taller than target, fit to height
                new_height = target_height
                new_width = int(target_height * aspect_ratio)
            
            image = image.resize((new_width, new_height), Image.Resampling.LANCZOS)
        except Exception as e:
            import traceback
            traceback.print_exc()
            return jsonify({
                'error': 'Invalid image data',
                'details': str(e)
            }), 400
        
        print(f"Generating video: {num_frames} frames, {num_inference_steps} steps...")
        
        with pipe_lock:
            # Generate video frames
            generator = torch.manual_seed(data.get('seed', 42))
            frames = pipe(
                image=image,
                decode_chunk_size=8,
                num_frames=num_frames,
                num_inference_steps=num_inference_steps,
                motion_bucket_id=motion_bucket_id,
                generator=generator,
            ).frames[0]
        
        # Convert frames (list of PIL Images) to video
        with tempfile.NamedTemporaryFile(suffix='.mp4', delete=False) as tmp_file:
            video_path = tmp_file.name
        
        try:
            # Convert PIL Images to numpy arrays
            frame_arrays = [np.array(frame) for frame in frames]
            
            # Save as video using imageio
            imageio.mimwrite(video_path, frame_arrays, fps=fps, codec='libx264', quality=8)
            
            # Read video file and convert to base64
            with open(video_path, 'rb') as f:
                video_bytes = f.read()
            
            video_base64 = base64.b64encode(video_bytes).decode('utf-8')
            
            # Clean up temp file
            os.unlink(video_path)
            
            return jsonify({
                'success': True,
                'video': f'data:video/mp4;base64,{video_base64}',
                'num_frames': num_frames,
                'fps': fps,
                'duration': num_frames / fps,
                'device': get_device(),
            })
        except Exception as e:
            # Clean up temp file on error
            if os.path.exists(video_path):
                try:
                    os.unlink(video_path)
                except:
                    pass
            raise e
        
    except Exception as e:
        import traceback
        print(f"Error generating video: {e}")
        traceback.print_exc()
        return jsonify({
            'error': 'Video generation failed',
            'details': str(e),
            'hint': 'Check server console for detailed error. Ensure GPU has enough memory (8GB+ recommended).'
        }), 500

if __name__ == '__main__':
    print("=" * 60)
    print("Local Video Generation Server")
    print("Using Stable Video Diffusion (SVD)")
    print("=" * 60)
    print(f"Device: {get_device()}")
    print("Starting server on http://localhost:5052")
    print("API endpoint: http://localhost:5052/api/video/generate")
    print("=" * 60)
    
    app.run(host='0.0.0.0', port=5052, debug=False)

