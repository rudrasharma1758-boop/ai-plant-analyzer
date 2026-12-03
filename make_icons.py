from PIL import Image, ImageDraw
for s in (192, 512):
    im = Image.new("RGB", (s, s), "#1f4a28")
    d = ImageDraw.Draw(im)
    m = s * 0.28
    d.ellipse([m, m * 0.9, s - m, s - m * 0.9], fill="#e3efe0")
    d.line([s * 0.36, s * 0.64, s * 0.64, s * 0.36], fill="#2f6b3a", width=max(2, s // 40))
    im.save(f"icon-{s}.png")
print("icons created")