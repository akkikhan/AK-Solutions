"""
Local Stable Diffusion Server using diffusers
Runs on port 5051 - completely offline after initial model download
Uses GPU (CUDA) for fast generation
"""
from flask import Flask, request, jsonify, send_file
from flask_cors import CORS
import torch
from diffusers import StableDiffusionPipeline, DPMSolverMultistepScheduler
import io
import base64
from PIL import Image
import threading
import os

app = Flask(__name__)
CORS(app)

# Global pipeline (loaded once)
pipe = None
pipe_lock = threading.Lock()

# Model options (will be downloaded on first use)
MODELS = {
    'sd-1.5': 'runwayml/stable-diffusion-v1-5',
    'sd-2.1': 'stabilityai/stable-diffusion-2-1',
    'dreamlike': 'dreamlike-art/dreamlike-photoreal-2.0',
    'openjourney': 'prompthero/openjourney-v4',
    'anything-v5': 'stablediffusionapi/anything-v5',
}

def get_device():
    """Get the best available device"""
    if torch.cuda.is_available():
        return "cuda"
    return "cpu"

def load_pipeline(model_id='sd-1.5'):
    """Load the Stable Diffusion pipeline"""
    global pipe
    
    model_name = MODELS.get(model_id, MODELS['sd-1.5'])
    device = get_device()
    
    print(f"Loading model: {model_name} on {device}...")
    print(f"This may take several minutes on first run (downloading ~4GB model)...")
    
    try:
        import traceback
        pipe = StableDiffusionPipeline.from_pretrained(
            model_name,
            torch_dtype=torch.float16 if device == "cuda" else torch.float32,
            safety_checker=None,  # Disable safety checker for speed
            requires_safety_checker=False,
        )
        
        # Use faster scheduler
        pipe.scheduler = DPMSolverMultistepScheduler.from_config(pipe.scheduler.config)
        
        pipe = pipe.to(device)
        
        # Enable memory optimizations
        if device == "cuda":
            pipe.enable_attention_slicing()
            try:
                pipe.enable_xformers_memory_efficient_attention()
            except:
                pass  # xformers not available
        
        print(f"Model loaded successfully on {device}!")
        return True
    except Exception as e:
        error_msg = str(e)
        print(f"Error loading model: {error_msg}")
        traceback.print_exc()
        return False

@app.route('/api/sd/models', methods=['GET'])
def list_models():
    """List available models"""
    return jsonify({
        'models': list(MODELS.keys()),
        'loaded': pipe is not None,
        'device': get_device(),
        'local': True
    })

@app.route('/api/sd/load', methods=['POST'])
def load_model():
    """Load a specific model"""
    data = request.json
    model_id = data.get('model', 'sd-1.5')
    
    try:
        with pipe_lock:
            success = load_pipeline(model_id)
        
        if success:
            return jsonify({'success': True, 'model': model_id, 'device': get_device()})
        else:
            return jsonify({
                'error': 'Failed to load model',
                'hint': 'Check server console for detailed error. Model download may take time on first run.'
            }), 500
    except Exception as e:
        return jsonify({
            'error': 'Failed to load model',
            'message': str(e),
            'hint': 'Check server console for detailed error'
        }), 500

@app.route('/api/sd/generate', methods=['POST'])
def generate_image():
    """Generate an image from text prompt"""
    global pipe
    
    if pipe is None:
        # Auto-load default model
        with pipe_lock:
            if pipe is None:
                if not load_pipeline('sd-1.5'):
                    return jsonify({
                        'error': 'Failed to load model',
                        'hint': 'Check server console for detailed error. Model download may take time on first run (~4GB).'
                    }), 500
    
    try:
        data = request.json
        prompt = data.get('prompt', '')
        negative_prompt = data.get('negative_prompt', 'blurry, bad quality, distorted')
        width = min(data.get('width', 512), 1024)
        height = min(data.get('height', 512), 1024)
        steps = min(data.get('steps', 25), 50)
        guidance = data.get('guidance', 7.5)
        seed = data.get('seed')
        
        if not prompt:
            return jsonify({'error': 'Prompt is required'}), 400
        
        # Set seed if provided
        generator = None
        if seed is not None:
            generator = torch.Generator(device=get_device()).manual_seed(seed)
        
        print(f"Generating: {prompt[:50]}...")
        
        with pipe_lock:
            image = pipe(
                prompt=prompt,
                negative_prompt=negative_prompt,
                width=width,
                height=height,
                num_inference_steps=steps,
                guidance_scale=guidance,
                generator=generator,
            ).images[0]
        
        # Convert to base64
        img_byte_arr = io.BytesIO()
        image.save(img_byte_arr, format='PNG')
        img_byte_arr.seek(0)
        img_base64 = base64.b64encode(img_byte_arr.getvalue()).decode('utf-8')
        
        return jsonify({
            'success': True,
            'image': f'data:image/png;base64,{img_base64}',
            'width': width,
            'height': height,
            'local': True,
            'device': get_device()
        })
        
    except Exception as e:
        print(f"Generation error: {e}")
        return jsonify({'error': str(e)}), 500

@app.route('/health', methods=['GET'])
def health_check():
    """Health check endpoint"""
    return jsonify({
        'status': 'healthy',
        'service': 'local-stable-diffusion',
        'model_loaded': pipe is not None,
        'device': get_device(),
        'cuda_available': torch.cuda.is_available(),
        'local': True
    })

if __name__ == '__main__':
    print("=" * 50)
    print("Local Stable Diffusion Server")
    print("=" * 50)
    print(f"Device: {get_device()}")
    print(f"CUDA Available: {torch.cuda.is_available()}")
    if torch.cuda.is_available():
        print(f"GPU: {torch.cuda.get_device_name(0)}")
    print("=" * 50)
    print("Starting server on port 5051...")
    print("Note: First generation will download the model (~4GB)")
    print("This is a 100% LOCAL service - no external API calls")
    print("=" * 50)
    app.run(host='0.0.0.0', port=5051, debug=False, threaded=True)




