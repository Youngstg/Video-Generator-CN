from PIL import Image
import os
import shutil

DIR = r"c:\Generate Video\projects\repo-anyps5"
OUT = os.path.join(DIR, "out")
STILLS = os.path.join(DIR, "stills")
os.makedirs(STILLS, exist_ok=True)

# Copy stills
for f in ["t_3.0.jpg", "t_10.0.jpg", "t_18.0.jpg", "t_28.0.jpg", "t_35.0.jpg", "t_41.5.jpg"]:
    src = os.path.join(OUT, f)
    dst = os.path.join(STILLS, f)
    if os.path.exists(src):
        shutil.copy(src, dst)

# Poster
shutil.copy(os.path.join(OUT, "t_41.5.jpg"), os.path.join(DIR, "poster.jpg"))

# Contact sheet (2 rows, 3 cols)
files = [
    os.path.join(OUT, "t_3.0.jpg"),
    os.path.join(OUT, "t_10.0.jpg"),
    os.path.join(OUT, "t_18.0.jpg"),
    os.path.join(OUT, "t_28.0.jpg"),
    os.path.join(OUT, "t_35.0.jpg"),
    os.path.join(OUT, "t_41.5.jpg")
]

imgs = [Image.open(f).resize((360, 640), Image.Resampling.LANCZOS) for f in files]
sheet = Image.new("RGB", (1080, 1280), (7, 8, 11))

for idx, img in enumerate(imgs):
    r = idx // 3
    c = idx % 3
    sheet.paste(img, (c * 360, r * 640))

sheet.save(os.path.join(STILLS, "contact_sheet.jpg"), quality=95)
print("Contact sheet and poster created successfully.")
