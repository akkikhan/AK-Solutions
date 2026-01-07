"""
Demo Video Creator - Creates a sample video from generated images
Works on any GPU including GTX 1050 Ti (4GB)
Uses simple frame animation approach
"""
import os
import sys
import base64
import requests
import imageio
import numpy as np
from PIL import Image, ImageDraw, ImageFont
import io
import time

# Configuration
LOCAL_SD_URL = "http://localhost:5051"
OUTPUT_DIR = os.path.join(os.path.dirname(__file__), "..", "public", "demo")

def check_sd_server():
    """Check if SD server is running"""
    try:
        response = requests.get(f"{LOCAL_SD_URL}/health", timeout=5)
        return response.status_code == 200
    except:
        return False

def generate_image(prompt, width=512, height=512, steps=15):
    """Generate a single image using local SD"""
    print(f"  Generating: {prompt[:50]}...")
    
    response = requests.post(
        f"{LOCAL_SD_URL}/api/sd/generate",
        json={
            "prompt": prompt,
            "negative_prompt": "blurry, bad quality, distorted",
            "width": width,
            "height": height,
            "steps": steps,
            "guidance": 7.5,
        },
        timeout=300  # 5 minutes max
    )
    
    if response.status_code == 200:
        data = response.json()
        if data.get("success") and data.get("image"):
            # Decode base64 image
            img_data = data["image"]
            if img_data.startswith("data:image"):
                img_data = img_data.split(",")[1]
            img_bytes = base64.b64decode(img_data)
            return Image.open(io.BytesIO(img_bytes))
    
    return None

def create_transition_frames(img1, img2, num_frames=5):
    """Create smooth transition frames between two images"""
    frames = []
    for i in range(num_frames):
        alpha = i / (num_frames - 1)
        blended = Image.blend(img1, img2, alpha)
        frames.append(np.array(blended))
    return frames

def add_text_overlay(image, text, position="bottom"):
    """Add text overlay to image"""
    img = image.copy()
    draw = ImageDraw.Draw(img)
    
    # Get image size
    width, height = img.size
    
    # Try to use a nice font, fallback to default
    try:
        font = ImageFont.truetype("arial.ttf", 24)
    except:
        font = ImageFont.load_default()
    
    # Calculate text position
    bbox = draw.textbbox((0, 0), text, font=font)
    text_width = bbox[2] - bbox[0]
    text_height = bbox[3] - bbox[1]
    
    if position == "bottom":
        x = (width - text_width) // 2
        y = height - text_height - 20
    else:
        x = (width - text_width) // 2
        y = 20
    
    # Draw text with shadow
    draw.text((x+2, y+2), text, font=font, fill=(0, 0, 0))
    draw.text((x, y), text, font=font, fill=(255, 255, 255))
    
    return img

def create_demo_video():
    """Create a demo video showing AI generation capabilities"""
    
    print("=" * 60)
    print("PRIMUS AI - DEMO VIDEO GENERATOR")
    print("=" * 60)
    
    # Check SD server
    if not check_sd_server():
        print("ERROR: Local SD server not running!")
        print("Start with: python local-sd-server.py")
        return None
    
    print("SD Server: OK")
    
    # Create output directory
    os.makedirs(OUTPUT_DIR, exist_ok=True)
    
    # Define scenes for the demo video
    scenes = [
        ("Primus AI Platform", "cinematic text logo, dark background, neon glow, professional"),
        ("AI Image Generation", "beautiful sunset over mountains, photorealistic, golden hour"),
        ("Video Creation", "futuristic city with flying cars at night, neon lights, cinematic"),
        ("Creative Content", "abstract digital art, vibrant colors, flowing shapes, artistic"),
        ("Professional Quality", "modern office workspace, clean design, technology, professional"),
    ]
    
    all_frames = []
    generated_images = []
    
    print(f"\nGenerating {len(scenes)} scenes...")
    print("-" * 40)
    
    for i, (title, prompt) in enumerate(scenes):
        print(f"\n[{i+1}/{len(scenes)}] {title}")
        
        # Generate image
        img = generate_image(prompt, width=512, height=384, steps=15)
        
        if img is None:
            print(f"  ERROR: Failed to generate image")
            continue
        
        print(f"  OK: Image generated")
        
        # Add title overlay
        img_with_text = add_text_overlay(img, title, "bottom")
        generated_images.append(img_with_text)
        
        # Save individual frame
        frame_path = os.path.join(OUTPUT_DIR, f"frame_{i+1}.png")
        img_with_text.save(frame_path)
        print(f"  Saved: {frame_path}")
    
    if len(generated_images) < 2:
        print("\nERROR: Not enough images generated")
        return None
    
    print(f"\n\nCreating video from {len(generated_images)} images...")
    print("-" * 40)
    
    # Create video frames with transitions
    fps = 10
    hold_frames = 20  # Hold each image for 2 seconds at 10fps
    transition_frames = 5
    
    for i, img in enumerate(generated_images):
        # Hold the current image
        for _ in range(hold_frames):
            all_frames.append(np.array(img))
        
        # Add transition to next image
        if i < len(generated_images) - 1:
            next_img = generated_images[i + 1]
            # Ensure same size
            if img.size != next_img.size:
                next_img = next_img.resize(img.size)
            transition = create_transition_frames(img, next_img, transition_frames)
            all_frames.extend(transition)
    
    # Add final hold
    for _ in range(hold_frames):
        all_frames.append(np.array(generated_images[-1]))
    
    # Save as MP4
    video_path = os.path.join(OUTPUT_DIR, "demo_video.mp4")
    print(f"Saving video: {video_path}")
    
    try:
        imageio.mimwrite(video_path, all_frames, fps=fps, codec='libx264', quality=8)
        print(f"SUCCESS: Video saved!")
        print(f"Duration: {len(all_frames) / fps:.1f} seconds")
        print(f"Frames: {len(all_frames)}")
        print(f"FPS: {fps}")
    except Exception as e:
        print(f"ERROR saving MP4: {e}")
        # Fallback to GIF
        gif_path = os.path.join(OUTPUT_DIR, "demo_video.gif")
        print(f"Trying GIF: {gif_path}")
        try:
            imageio.mimsave(gif_path, all_frames, duration=1000/fps)
            print(f"SUCCESS: GIF saved!")
            video_path = gif_path
        except Exception as e2:
            print(f"ERROR saving GIF: {e2}")
            return None
    
    print("\n" + "=" * 60)
    print("DEMO VIDEO CREATED SUCCESSFULLY!")
    print("=" * 60)
    print(f"\nOutput: {video_path}")
    print(f"\nFrames saved in: {OUTPUT_DIR}")
    
    return video_path

if __name__ == "__main__":
    video_path = create_demo_video()
    if video_path:
        print(f"\nVideo ready: {video_path}")
    else:
        print("\nFailed to create demo video")
        sys.exit(1)

















