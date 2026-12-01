import os
import subprocess
from PIL import Image

BASE = r"c:\Generate Video\projects\first-computer-blueprint"
OUT = os.path.join(BASE, "out")
STILLS_DIR = os.path.join(BASE, "stills")
os.makedirs(STILLS_DIR, exist_ok=True)

# 1. Poster from t_55.0.jpg
poster_src = os.path.join(OUT, "t_55.0.jpg")
poster_dst = os.path.join(BASE, "poster.jpg")
if os.path.exists(poster_src):
    img = Image.open(poster_src)
    img.save(poster_dst, quality=95)
    print("Poster saved:", poster_dst)

# 2. Contact Sheet (2x3 grid of stills)
stills = ["t_5.0.jpg", "t_18.0.jpg", "t_30.0.jpg", "t_42.0.jpg", "t_48.0.jpg", "t_55.0.jpg"]
images = [Image.open(os.path.join(OUT, s)) for s in stills if os.path.exists(os.path.join(OUT, s))]

if len(images) == 6:
    thumb_w, thumb_h = 360, 640
    sheet = Image.new("RGB", (thumb_w * 3 + 40, thumb_h * 2 + 30), color=(12, 28, 62))
    
    for idx, im in enumerate(images):
        col = idx % 3
        row = idx // 3
        x = 10 + col * (thumb_w + 10)
        y = 10 + row * (thumb_h + 10)
        thumb = im.resize((thumb_w, thumb_h), Image.Resampling.LANCZOS)
        sheet.paste(thumb, (x, y))
        
    contact_path = os.path.join(STILLS_DIR, "contact_sheet.jpg")
    sheet.save(contact_path, quality=92)
    print("Contact sheet saved:", contact_path)

print("Deliverables generation complete!")
