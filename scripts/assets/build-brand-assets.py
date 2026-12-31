"""One-off brand asset builder (run manually, outputs are committed).

- One unique avatar per advisor: public/images/advisors/<id>.webp (initials, unique palette, logo badge).
- One unique cover per article: public/images/articles/<id>.webp (title, category, logo badge).
- Links every listing to the advisor who owns it (agents.listings is the source of truth).

Usage: python3 scripts/assets/build-brand-assets.py
"""
import hashlib, json, os, re
from PIL import Image, ImageDraw, ImageFont

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
DATA = os.path.join(ROOT, "scripts/seed/data")
PUB = os.path.join(ROOT, "public/images")
FONT_BOLD = os.path.join(ROOT, "scripts/assets/fonts/Shabnam-bold.ttf")
FONT_REG = os.path.join(ROOT, "scripts/assets/fonts/Shabnam-regular.ttf")
LOGO = os.path.join(PUB, "logos/logo.png")
PERSIAN = "۰۱۲۳۴۵۶۷۸۹"

PALETTES = [("#cb1b1b", "#5c0d0d"), ("#1f3a5f", "#0b1a2e"), ("#1d6b5a", "#0b3129"), ("#7a4a1d", "#3b2410"),
            ("#4b2a6b", "#21122f"), ("#2c5d2f", "#132b14"), ("#8a2a4b", "#3f1222"), ("#2a5c7f", "#11293a")]
CATEGORY_LABEL = {"construction": "ساخت‌وساز", "housing": "مسکن", "rental": "اجاره"}
CATEGORY_COLOR = {"construction": ("#1f3a5f", "#0b1a2e"), "housing": ("#cb1b1b", "#5c0d0d"), "rental": ("#1d6b5a", "#0b3129")}

def rgb(h): return tuple(int(h[i:i+2], 16) for i in (1, 3, 5))

def gradient(size, c1, c2):
    # Diagonal blend between two colours using a PIL mask (fast, no per-pixel loop).
    w, h = size
    a, b = Image.new("RGB", size, rgb(c1)), Image.new("RGB", size, rgb(c2))
    mask = Image.linear_gradient("L").rotate(45, resample=Image.BICUBIC, expand=False).resize(size)
    return Image.composite(b, a, mask)

def logo_badge(canvas, xy, width):
    logo = Image.open(LOGO).convert("RGBA")
    scale = width / logo.width
    logo = logo.resize((int(logo.width * scale), int(logo.height * scale)), Image.LANCZOS)
    pad = max(10, width // 12)
    badge = Image.new("RGBA", (logo.width + pad * 2, logo.height + pad), (255, 255, 255, 245))
    mask = Image.new("L", badge.size, 0)
    ImageDraw.Draw(mask).rounded_rectangle([0, 0, badge.width - 1, badge.height - 1], radius=pad, fill=255)
    canvas.paste(badge, xy, mask)
    canvas.paste(logo, (xy[0] + pad, xy[1] + (badge.height - logo.height) // 2), logo)

def fa_text(draw, xy, text, font, fill, anchor="ra"):
    draw.text(xy, text, font=font, fill=fill, anchor=anchor, direction="rtl", language="fa")

def wrap(text, font, max_w):
    words, lines, cur = text.split(), [], ""
    for w in words:
        trial = (cur + " " + w).strip()
        if font.getlength(trial, direction="rtl", language="fa") <= max_w or not cur:
            cur = trial
        else:
            lines.append(cur); cur = w
    if cur: lines.append(cur)
    return lines

def _unused_advisor_avatar(agent):  # superseded by assign-portraits.py (generated portraits)
    seed = int(hashlib.sha256(f"{agent['id']}-{agent['name']}".encode()).hexdigest(), 16)
    c1, c2 = PALETTES[seed % len(PALETTES)]
    size = 480
    img = gradient((size, size), c1, c2).convert("RGBA")
    layer = Image.new("RGBA", img.size, (0, 0, 0, 0))
    d = ImageDraw.Draw(layer)
    # unique geometric motif per advisor (ring positions derived from the hash)
    for i in range(5):
        r = 60 + ((seed >> (i * 7)) % 90)
        x = ((seed >> (i * 5 + 3)) % size); y = ((seed >> (i * 9 + 1)) % size)
        d.ellipse([x - r, y - r, x + r, y + r], outline=(255, 255, 255, 40), width=3)
    img = Image.alpha_composite(img, layer)
    d = ImageDraw.Draw(img)
    parts = agent["name"].split()
    first, last = parts[0], " ".join(parts[1:])
    fa_text(d, (size / 2, size / 2 - 40), first, ImageFont.truetype(FONT_BOLD, 96), (255, 255, 255, 255), anchor="mm")
    if last:
        fa_text(d, (size / 2, size / 2 + 50), last, ImageFont.truetype(FONT_BOLD, 64), (255, 255, 255, 215), anchor="mm")
    logo_badge(img, (size // 2 - 110, size - 110), 150)
    img.convert("RGB").save(os.path.join(PUB, "advisors", f"{agent['id']}.webp"), "WEBP", quality=82, method=6)

def article_cover(article):
    c1, c2 = CATEGORY_COLOR.get(article["category"], PALETTES[0])
    w, h = 1200, 675
    img = gradient((w, h), c1, c2).convert("RGBA")
    layer = Image.new("RGBA", img.size, (0, 0, 0, 0))
    ImageDraw.Draw(layer).rectangle([0, 0, w, 10], fill=(255, 255, 255, 230))
    img = Image.alpha_composite(img, layer)
    d = ImageDraw.Draw(img)
    label = CATEGORY_LABEL.get(article["category"], "اخبار")
    fa_text(d, (w - 70, 80), f"اخبار سقفینو · {label}", ImageFont.truetype(FONT_REG, 34), (255, 255, 255, 220))
    tfont = ImageFont.truetype(FONT_BOLD, 54)
    lines = wrap(article["title"], tfont, w - 140)
    if len(lines) > 2:  # keep two lines and end the second with an ellipsis
        lines = lines[:2]
        while tfont.getlength(lines[1] + "…", direction="rtl", language="fa") > w - 140 and " " in lines[1]:
            lines[1] = lines[1].rsplit(" ", 1)[0]
        lines[1] += "…"
    y = h - 90 - len(lines) * 80
    for line in lines:
        fa_text(d, (w - 70, y), line, tfont, (255, 255, 255, 255))
        y += 80
    logo_badge(img, (70, 70), 170)
    img.convert("RGB").save(os.path.join(PUB, "articles", f"{article['id']}.webp"), "WEBP", quality=82, method=6)

def alt_for(title):
    base = title if len(title) <= 100 else title[:100].rsplit(" ", 1)[0] + "…"
    return f"{base} - سقفینو"

def main():
    agents = json.load(open(os.path.join(DATA, "agents.json"), encoding="utf-8"))
    listings = json.load(open(os.path.join(DATA, "listings.json"), encoding="utf-8"))
    news = json.load(open(os.path.join(DATA, "news-articles.json"), encoding="utf-8"))
    by_id = {l["id"]: l for l in listings}

    # Every listing gets exactly one owner: advisors of the same city take turns; other cities fall back to all advisors.
    by_city = {}
    for a in agents:
        by_city.setdefault(a["city"], []).append(a)
    cursor = {}
    fallback = 0
    for a in agents:
        a["listings"] = []  # portraits are assigned by assign-portraits.py

    for l in sorted(listings, key=lambda x: x["id"]):
        pool = by_city.get(l["city"])
        if not pool:
            pool = agents
            fallback += 1
        key = id(pool)
        owner = pool[cursor.get(key, 0) % len(pool)]
        cursor[key] = cursor.get(key, 0) + 1
        phones = owner.get("contactNumbers", [])
        rating_digit = re.search(r"امتیاز\s*([۰-۹0-9]+)", owner.get("ratingText", ""))
        rating = int(rating_digit.group(1).translate(str.maketrans(PERSIAN, "0123456789"))) if rating_digit else 0
        mobile = next((p["display"] for p in phones if p["type"] == "mobile"), "")
        landline = next((p["display"] for p in phones if p["type"] != "mobile"), "")
        l["advisor"] = {
            "id": owner["id"], "name": owner["name"], "profileImage": owner["image"], "rating": rating,
            "activeListings": 0, "contactNumbers": phones, "office": owner["agency"],
            "logo": "images/logos/logo.png", "mobileNumber": mobile, "officeNumber": landline,
        }
        owner["listings"].append({"id": l["id"], "transactionType": l.get("transactionType"), "propertyType": l.get("propertyType"), "labelCity": l.get("labelCity"), "size": l.get("size"), "shortLocation": l.get("shortLocation")})

    for a in agents:
        a["listingCount"] = len(a["listings"])
    for l in listings:
        owner_id = l["advisor"]["id"]
        l["advisor"]["activeListings"] = next(a["listingCount"] for a in agents if a["id"] == owner_id)
    print("fallback listings:", fallback)

    for n in news:
        article_cover(n)
        n["image"] = f"images/articles/{n['id']}.webp"
        n["alt"] = alt_for(n["title"])  # the admin form caps alt text at 120 characters

    for name, data in [("agents.json", agents), ("listings.json", listings), ("news-articles.json", news)]:
        with open(os.path.join(DATA, name), "w", encoding="utf-8") as f:
            json.dump(data, f, ensure_ascii=False, indent=2)
            f.write("\n")
    print("advisors", len(agents), "listings linked", sum(1 for l in listings if l.get("advisor", {}).get("id")), "articles", len(news))

if __name__ == "__main__":
    main()
