"""Builds the README banner: 3D background (docs/banner-bg.png) + Persian title, logo and stack chips.
Stack logos are the official brand marks from Simple Icons (CC0), pre-rendered in scripts/assets/brand/.

Usage: python3 scripts/assets/build-banner.py  ->  docs/hero.png (1600x900)
The text block sits in the empty left part of the background; the buildings stay untouched.
"""
import os, re
from PIL import Image, ImageDraw, ImageFont

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
BG = os.path.join(ROOT, "docs/banner-bg.png")
LOGO = os.path.join(ROOT, "public/images/logos/logo.png")
BOLD = os.path.join(ROOT, "scripts/assets/fonts/Shabnam-bold.ttf")
REG = os.path.join(ROOT, "scripts/assets/fonts/Shabnam-regular.ttf")
OUT = os.path.join(ROOT, "docs/hero.png")
BRAND = os.path.join(ROOT, "scripts/assets/brand")
RED = (203, 27, 27)
INK = (28, 28, 28)
MUTED = (88, 88, 88)
RIGHT_EDGE = 740  # right edge of the text column (RTL); buildings start around x=800
PERSIAN = re.compile(r"[\u0600-\u06FF]")

def chip(canvas, draw, x, y, label, slug, font):
    """White pill with the brand logo and its name; returns the pill width."""
    logo = Image.open(os.path.join(BRAND, f"{slug}.png")).convert("RGBA").resize((28, 28), Image.LANCZOS)
    w = 18 + 28 + 10 + int(draw.textlength(label, font=font)) + 20
    draw.rounded_rectangle([x, y, x + w, y + 46], radius=23, fill=(255, 255, 255, 240), outline=(0, 0, 0, 24), width=1)
    canvas.alpha_composite(logo, (x + 16, y + 9))
    draw.text((x + 16 + 28 + 10, y + 23), label, font=font, fill=INK, anchor="lm")
    return w

def main():
    canvas = Image.open(BG).convert("RGBA").resize((1600, 900), Image.LANCZOS)
    draw = ImageDraw.Draw(canvas)

    # Logo on a white badge, top-left
    logo = Image.open(LOGO).convert("RGBA")
    logo = logo.resize((230, int(logo.height * 230 / logo.width)), Image.LANCZOS)
    badge = Image.new("RGBA", (logo.width + 44, logo.height + 30), (255, 255, 255, 245))
    mask = Image.new("L", badge.size, 0)
    ImageDraw.Draw(mask).rounded_rectangle([0, 0, badge.width - 1, badge.height - 1], radius=22, fill=255)
    canvas.paste(badge, (80, 70), mask)
    canvas.paste(logo, (102, 85), logo)

    # Eyebrow pill, title, subtitle, body: right-aligned to RIGHT_EDGE
    eyebrow = "خرید · اجاره · مشاوره املاک"
    ef = ImageFont.truetype(BOLD, 26)
    ew = int(draw.textlength(eyebrow, font=ef, direction="rtl", language="fa")) + 58
    draw.rounded_rectangle([RIGHT_EDGE - ew, 250, RIGHT_EDGE, 296], radius=23, fill=(255, 255, 255, 240), outline=(0, 0, 0, 24), width=1)
    draw.text((RIGHT_EDGE - 22, 273), eyebrow, font=ef, fill=INK, anchor="rm", direction="rtl", language="fa")

    draw.text((RIGHT_EDGE, 470), "سقفینو", font=ImageFont.truetype(BOLD, 150), fill=RED, anchor="rm", direction="rtl", language="fa")
    draw.text((RIGHT_EDGE, 575), "پلتفرم مدرن املاک", font=ImageFont.truetype(BOLD, 60), fill=INK, anchor="rm", direction="rtl", language="fa")
    body = ImageFont.truetype(REG, 26)
    draw.text((RIGHT_EDGE, 630), "جست‌وجوی آگهی‌ها روی نقشه، مقایسه و گفتگوی مستقیم", font=body, fill=MUTED, anchor="rm", direction="rtl", language="fa")
    draw.text((RIGHT_EDGE, 668), "با مشاوران املاک", font=body, fill=MUTED, anchor="rm", direction="rtl", language="fa")

    # Stack chips in three rows, starting at the left margin
    cf = ImageFont.truetype(BOLD, 22)
    rows = [[("Next.js 16", "nextdotjs"), ("React 19", "react"), ("TypeScript", "typescript"), ("MongoDB", "mongodb")],
            [("Tailwind CSS 4", "tailwindcss"), ("Better Auth", "betterauth"), ("shadcn/ui", "shadcnui"), ("Leaflet", "leaflet")],
            [("Zod", "zod"), ("React Hook Form", "reacthookform")]]
    y = 716
    for row in rows:
        x = 84
        for label, slug in row:
            x += chip(canvas, draw, x, y, label, slug, cf) + 12
        y += 58

    canvas.convert("RGB").save(OUT, "PNG", optimize=True)
    print("saved", OUT, canvas.size)

if __name__ == "__main__":
    main()
