"""Convert iPhone screenshots to iPad format (2048x2732, app centered)"""
from PIL import Image
import os

iphone_dir = r'C:\Users\张廷帅\Desktop\照片'
ipad_dir = os.path.join(iphone_dir, 'ipad')
os.makedirs(ipad_dir, exist_ok=True)

IPAD_W, IPAD_H = 2048, 2732  # 12.9-inch iPad Pro portrait

files = sorted([f for f in os.listdir(iphone_dir) if f.endswith('.png')])
print(f'Found {len(files)} iPhone screenshots')

for fname in files:
    iphone_path = os.path.join(iphone_dir, fname)
    img = Image.open(iphone_path)
    iw, ih = img.size

    # Scale iPhone screenshot to fit iPad canvas (centered, no cropping)
    scale = min(IPAD_W / iw, IPAD_H / ih) * 0.85  # 85% to leave nice margins
    new_w, new_h = int(iw * scale), int(ih * scale)
    scaled = img.resize((new_w, new_h), Image.LANCZOS)

    # Create iPad canvas with dark background
    canvas = Image.new('RGB', (IPAD_W, IPAD_H), (28, 28, 30))  # dark iOS background

    # Center the screenshot
    x = (IPAD_W - new_w) // 2
    y = (IPAD_H - new_h) // 2
    canvas.paste(scaled, (x, y))

    # Save
    base = os.path.splitext(fname)[0]
    out_path = os.path.join(ipad_dir, f'{base}_ipad.png')
    canvas.save(out_path, 'PNG')
    print(f'  {fname} -> {base}_ipad.png ({IPAD_W}x{IPAD_H})')

print(f'\nDone! {len(files)} iPad screenshots saved to: {ipad_dir}')
