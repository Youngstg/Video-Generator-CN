import os
import shutil
from PIL import Image

DIR = r"c:\Generate Video\projects\artcraft-swiss"
OUT = os.path.join(DIR, "out")
STILLS = os.path.join(DIR, "stills")
os.makedirs(STILLS, exist_ok=True)

still_files = ["t_5.0.jpg", "t_10.0.jpg", "t_15.0.jpg", "t_18.5.jpg", "t_27.0.jpg", "t_38.0.jpg", "t_48.0.jpg", "t_56.0.jpg"]
for f in still_files:
    src = os.path.join(OUT, f)
    dst = os.path.join(STILLS, f)
    if os.path.exists(src):
        shutil.copy(src, dst)

# Poster
shutil.copy(os.path.join(OUT, "t_5.0.jpg"), os.path.join(DIR, "poster.jpg"))

# 6-shot Contact Sheet showcasing complete narrative arc (Hook -> Rules -> Value)
sheet_files = [
    os.path.join(OUT, "t_5.0.jpg"),   # Hook & Title
    os.path.join(OUT, "t_10.0.jpg"),  # Metric Badges
    os.path.join(OUT, "t_18.5.jpg"),  # Rule 1: Buang Web Wrapper
    os.path.join(OUT, "t_27.0.jpg"),  # Rule 2: Rekonstruksi Rust
    os.path.join(OUT, "t_38.0.jpg"),  # Rule 3: Otonomi AI via MCP
    os.path.join(OUT, "t_48.0.jpg")   # Rule 4: Dinding Ekosistem
]

imgs = [Image.open(f).resize((360, 640), Image.Resampling.LANCZOS) for f in sheet_files]
sheet = Image.new("RGB", (1080, 1280), (242, 240, 234))

for idx, img in enumerate(imgs):
    r = idx // 3
    c = idx % 3
    sheet.paste(img, (c * 360, r * 640))

sheet.save(os.path.join(STILLS, "contact_sheet.jpg"), quality=95)
print("Deliverables generated successfully.")
