"""
Simple Demo Video Creator - Creates a demo video using simple graphics
No GPU required - works on any system
"""
import os
import sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont
import imageio

OUTPUT_DIR = os.path.join(os.path.dirname(__file__), "..", "public", "demo")

def create_gradient_image(width, height, color1, color2, horizontal=True):
    """Create a gradient background"""
    img = Image.new('RGB', (width, height))
    draw = ImageDraw.Draw(img)
    
    if horizontal:
        for x in range(width):
            r = int(color1[0] + (color2[0] - color1[0]) * x / width)
            g = int(color1[1] + (color2[1] - color1[1]) * x / width)
            b = int(color1[2] + (color2[2] - color1[2]) * x / width)
            draw.line([(x, 0), (x, height)], fill=(r, g, b))
    else:
        for y in range(height):
            r = int(color1[0] + (color2[0] - color1[0]) * y / height)
            g = int(color1[1] + (color2[1] - color1[1]) * y / height)
            b = int(color1[2] + (color2[2] - color1[2]) * y / height)
            draw.line([(0, y), (width, y)], fill=(r, g, b))
    
    return img

def add_text(img, text, font_size=48, y_offset=0, color=(255, 255, 255)):
    """Add centered text to image"""
    draw = ImageDraw.Draw(img)
    
    try:
        font = ImageFont.truetype("arial.ttf", font_size)
    except:
        font = ImageFont.load_default()
    
    bbox = draw.textbbox((0, 0), text, font=font)
    text_width = bbox[2] - bbox[0]
    text_height = bbox[3] - bbox[1]
    
    x = (img.width - text_width) // 2
    y = (img.height - text_height) // 2 + y_offset
    
    # Shadow
    draw.text((x+3, y+3), text, font=font, fill=(0, 0, 0, 128))
    # Main text
    draw.text((x, y), text, font=font, fill=color)
    
    return img

def create_scene(title, subtitle, bg_colors, width=640, height=360):
    """Create a single scene"""
    img = create_gradient_image(width, height, bg_colors[0], bg_colors[1], horizontal=False)
    img = add_text(img, title, font_size=48, y_offset=-30)
    img = add_text(img, subtitle, font_size=24, y_offset=40, color=(200, 200, 200))
    return img

def create_transition(img1, img2, num_frames=10):
    """Create smooth transition frames"""
    frames = []
    for i in range(num_frames):
        alpha = i / (num_frames - 1)
        blended = Image.blend(img1, img2, alpha)
        frames.append(np.array(blended))
    return frames

def create_demo_video():
    """Create the demo video"""
    print("=" * 60)
    print("PRIMUS AI - SIMPLE DEMO VIDEO CREATOR")
    print("=" * 60)
    
    # Create output directory
    os.makedirs(OUTPUT_DIR, exist_ok=True)
    
    # Define scenes
    scenes = [
        ("PRIMUS AI", "AI-Powered Platform", [(20, 20, 40), (60, 20, 80)]),
        ("Text Generation", "Powered by Ollama LLMs", [(40, 20, 60), (80, 40, 100)]),
        ("Image Creation", "Local Stable Diffusion", [(60, 40, 80), (100, 60, 120)]),
        ("Video Generation", "Stable Video Diffusion", [(80, 40, 100), (120, 60, 140)]),
        ("Voice Synthesis", "Text-to-Speech Engine", [(60, 60, 100), (100, 80, 140)]),
        ("Code Assistant", "AI-Powered Development", [(40, 60, 80), (80, 80, 120)]),
        ("100% LOCAL", "No Cloud Required", [(20, 40, 60), (60, 60, 100)]),
        ("PRIMUS AI", "Get Started Today", [(20, 20, 40), (60, 20, 80)]),
    ]
    
    print(f"\nCreating {len(scenes)} scenes...")
    
    all_frames = []
    images = []
    
    fps = 15
    hold_frames = 30  # 2 seconds at 15fps
    transition_frames = 10
    
    for i, (title, subtitle, colors) in enumerate(scenes):
        print(f"[{i+1}/{len(scenes)}] {title}")
        img = create_scene(title, subtitle, colors)
        images.append(img)
        
        # Save frame
        frame_path = os.path.join(OUTPUT_DIR, f"scene_{i+1}.png")
        img.save(frame_path)
    
    print("\nCreating video...")
    
    for i, img in enumerate(images):
        # Hold current image
        for _ in range(hold_frames):
            all_frames.append(np.array(img))
        
        # Transition to next
        if i < len(images) - 1:
            transition = create_transition(img, images[i + 1], transition_frames)
            all_frames.extend(transition)
    
    # Final hold
    for _ in range(hold_frames):
        all_frames.append(np.array(images[-1]))
    
    # Save video
    video_path = os.path.join(OUTPUT_DIR, "primus_demo.mp4")
    print(f"Saving: {video_path}")
    
    try:
        imageio.mimwrite(video_path, all_frames, fps=fps, codec='libx264', quality=8)
        print("SUCCESS: MP4 saved!")
    except Exception as e:
        print(f"MP4 error: {e}")
        # Fallback to GIF
        gif_path = os.path.join(OUTPUT_DIR, "primus_demo.gif")
        print(f"Trying GIF: {gif_path}")
        imageio.mimsave(gif_path, all_frames, duration=1000/fps)
        video_path = gif_path
        print("SUCCESS: GIF saved!")
    
    duration = len(all_frames) / fps
    print("\n" + "=" * 60)
    print("DEMO VIDEO CREATED!")
    print("=" * 60)
    print(f"Output: {video_path}")
    print(f"Duration: {duration:.1f} seconds")
    print(f"Frames: {len(all_frames)}")
    print(f"FPS: {fps}")
    
    return video_path

if __name__ == "__main__":
    create_demo_video()

















