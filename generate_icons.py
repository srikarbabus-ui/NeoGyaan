"""Generate NeoGyaan app icons in 192 and 512 sizes.
Design: gradient background, stylized 'N' mark.
Run once: python3 generate_icons.py
"""
from PIL import Image, ImageDraw, ImageFont
import os

OUTPUT_DIR = os.path.join(os.path.dirname(__file__), 'public')
os.makedirs(OUTPUT_DIR, exist_ok=True)

def gradient_bg(size, c1, c2):
    img = Image.new('RGB', (size, size), c1)
    draw = ImageDraw.Draw(img)
    for y in range(size):
        ratio = y / size
        r = int(c1[0] * (1 - ratio) + c2[0] * ratio)
        g = int(c1[1] * (1 - ratio) + c2[1] * ratio)
        b = int(c1[2] * (1 - ratio) + c2[2] * ratio)
        draw.line([(0, y), (size, y)], fill=(r, g, b))
    return img

def round_corners(img, radius):
    mask = Image.new('L', img.size, 0)
    draw = ImageDraw.Draw(mask)
    draw.rounded_rectangle((0, 0, img.size[0], img.size[1]), radius=radius, fill=255)
    out = Image.new('RGBA', img.size)
    out.paste(img, (0, 0), mask)
    return out

def make_icon(size):
    # Purple-violet gradient matching app accent
    bg = gradient_bg(size, (124, 92, 255), (180, 100, 255))
    bg = round_corners(bg, int(size * 0.22))
    draw = ImageDraw.Draw(bg)
    # Big "N" centered
    try:
        font = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', int(size * 0.6))
    except Exception:
        font = ImageFont.load_default()
    text = 'N'
    bbox = draw.textbbox((0, 0), text, font=font)
    w, h = bbox[2] - bbox[0], bbox[3] - bbox[1]
    x = (size - w) / 2 - bbox[0]
    y = (size - h) / 2 - bbox[1] - int(size * 0.03)
    draw.text((x, y), text, fill=(255, 255, 255, 255), font=font)
    return bg

for s in (192, 512):
    icon = make_icon(s)
    icon.save(os.path.join(OUTPUT_DIR, f'icon-{s}.png'))
    print(f'Wrote icon-{s}.png')

# Also a 180x180 for iOS apple-touch-icon
ios = make_icon(180)
ios.save(os.path.join(OUTPUT_DIR, 'apple-touch-icon.png'))
print('Wrote apple-touch-icon.png')
