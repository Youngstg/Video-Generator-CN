import os
from PIL import Image, ImageDraw, ImageFont

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
OUT_DIR = os.path.join(BASE_DIR, "out")
STILLS_DIR = os.path.join(BASE_DIR, "stills")
os.makedirs(STILLS_DIR, exist_ok=True)

# 1. Poster: Peak exploded view at t=16.0s
t16_path = os.path.join(OUT_DIR, "t_16.0.jpg")
poster_path = os.path.join(BASE_DIR, "poster.jpg")
if os.path.exists(t16_path):
    img_poster = Image.open(t16_path)
    img_poster.save(poster_path, quality=95)
    print(f"Created {poster_path}")

# 2. Key stills metadata
stills_meta = [
    ("t_5.0.jpg", "still_01_hook.jpg", "00:05", "Arduino Uno Rev3 Overview"),
    ("t_16.0.jpg", "still_02_atmega328p.jpg", "00:16", "ATmega328P DIP-28 Unseating (+24mm)"),
    ("t_28.0.jpg", "still_03_usb_serial.jpg", "00:28", "USB Type-B & ATmega16U2 Bridge"),
    ("t_40.0.jpg", "still_04_power_ldo.jpg", "00:40", "DC Barrel Jack & Dual LDO Regulators"),
    ("t_55.0.jpg", "still_05_dimension.jpg", "00:55", "CAD Perspective Dimensioning (68.6x53.4)"),
    ("t_64.0.jpg", "still_06_hero.jpg", "01:04", "Hero Orbit & Sebentar Paham Signoff"),
]

for src_name, dst_name, tc, title in stills_meta:
    src = os.path.join(OUT_DIR, src_name)
    dst = os.path.join(STILLS_DIR, dst_name)
    if os.path.exists(src):
        img = Image.open(src)
        img.save(dst, quality=95)

# 3. Create Contact Sheet (2 rows x 3 columns)
thumb_w, thumb_h = 360, 640
pad = 24
header_h = 90
footer_h = 40
cols, rows = 3, 2

sheet_w = cols * thumb_w + (cols + 1) * pad
sheet_h = rows * thumb_h + (rows + 1) * pad + header_h + footer_h

sheet = Image.new("RGB", (sheet_w, sheet_h), "#0d0e10")
draw = ImageDraw.Draw(sheet)

# Header
font_large = ImageFont.load_default()
try:
    font_title = ImageFont.truetype("Inter.ttf", 32)
    font_sub = ImageFont.truetype("JetBrainsMono.ttf", 16)
    font_label = ImageFont.truetype("Inter.ttf", 15)
    font_time = ImageFont.truetype("JetBrainsMono.ttf", 14)
except Exception:
    font_title = font_large
    font_sub = font_large
    font_label = font_large
    font_time = font_large

draw.text((pad, 22), "ARDUINO UNO REV3 · EXPLODED TEARDOWN", fill="#FFFFFF", font=font_title)
draw.text((pad, 62), "ARDUINO LLC // ATMEGA328P // 1080x1920 24FPS // 69.0s", fill="#FF6B3D", font=font_sub)

for idx, (src_name, dst_name, tc, title) in enumerate(stills_meta):
    c = idx % cols
    r = idx // cols
    x = pad + c * (thumb_w + pad)
    y = header_h + pad + r * (thumb_h + pad)

    src = os.path.join(OUT_DIR, src_name)
    if os.path.exists(src):
        im = Image.open(src)
        im_thumb = im.resize((thumb_w, thumb_h), Image.Resampling.LANCZOS)
        sheet.paste(im_thumb, (x, y))

        draw.rectangle([x, y, x + thumb_w, y + thumb_h], outline="#303540", width=1)

        badge_h = 32
        draw.rectangle([x, y + thumb_h - badge_h, x + thumb_w, y + thumb_h], fill="#08090bcc")
        draw.text((x + 8, y + thumb_h - badge_h + 8), f"[{tc}] {title[:32]}", fill="#FFFFFF", font=font_label)

contact_sheet_path = os.path.join(STILLS_DIR, "contact_sheet.jpg")
sheet.save(contact_sheet_path, quality=92)
print(f"Created {contact_sheet_path}")
