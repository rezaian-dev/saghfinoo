"""Assigns the generated portraits to advisors (gender-matched, random with a fixed seed).

Input : public/images/advisors/portraits/{female,male}-{1..5}.png
Output: public/images/advisors/portraits/*.webp (480x480), agents.json and listings.json image fields.

Usage: python3 scripts/assets/assign-portraits.py
"""
import glob, json, os, random
from PIL import Image

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
DATA = os.path.join(ROOT, "scripts/seed/data")
PORTRAITS = os.path.join(ROOT, "public/images/advisors/portraits")
SIZE = 480

# Gender follows the first name (the old random flag contradicted names). Unknown names stop the run.
FEMALE_NAMES = {"آناهیتا", "آیدا", "الناز", "الهام", "بهاره", "ترانه", "دیبا", "زهرا", "سارا", "ساناز", "شیدا", "شیوا",
                "لیلا", "مریم", "مهسا", "مینا", "نازنین", "نرگس", "نسترن", "نگار", "هستی", "پریسا", "گلناز", "یلدا",
                "فاطمه", "یاسمن"}
MALE_NAMES = {"امیر", "جواد", "سینا", "فرهاد", "مجید", "کیوان", "آرش", "احمد", "بهنام", "حامد", "حسین", "رضا", "سعید",
              "علی", "مانی", "محمد", "مهدی", "نیما", "هادی", "پویا", "پیمان", "کامران", "یوسف"}

def gender_of(name):
    first = name.split()[0]
    if first in FEMALE_NAMES:
        return True
    if first in MALE_NAMES:
        return False
    raise SystemExit(f"unknown first name, add it to FEMALE_NAMES or MALE_NAMES: {first}")

def to_square_webp(src, dst):
    img = Image.open(src).convert("RGB")
    side = min(img.size)
    left, top = (img.width - side) // 2, (img.height - side) // 2
    img = img.crop((left, top, left + side, top + side)).resize((SIZE, SIZE), Image.LANCZOS)
    img.save(dst, "WEBP", quality=84, method=6)

def main():
    pools = {"female": [], "male": []}
    for src in sorted(glob.glob(os.path.join(PORTRAITS, "*.png"))):
        name = os.path.splitext(os.path.basename(src))[0]
        gender = name.split("-")[0]
        dst = os.path.join(PORTRAITS, f"{name}.webp")
        to_square_webp(src, dst)
        pools[gender].append(f"images/advisors/portraits/{name}.webp")
    assert all(len(v) == 5 for v in pools.values()), pools

    rng = random.Random(20261225)  # fixed seed: the same advisor always gets the same portrait on re-runs
    agents = json.load(open(os.path.join(DATA, "agents.json"), encoding="utf-8"))
    listings = json.load(open(os.path.join(DATA, "listings.json"), encoding="utf-8"))
    chosen = {}
    for a in sorted(agents, key=lambda x: x["id"]):
        a["isFemale"] = gender_of(a["name"])
        pool = pools["female" if a["isFemale"] else "male"]
        chosen[a["id"]] = rng.choice(pool)
        a["image"] = chosen[a["id"]]
        a["alt"] = f"{a['name']} - مشاور املاک سقفینو"
    for l in listings:
        owner = l.get("advisor", {}).get("id")
        if owner in chosen:
            l["advisor"]["profileImage"] = chosen[owner]
    for name, data in [("agents.json", agents), ("listings.json", listings)]:
        with open(os.path.join(DATA, name), "w", encoding="utf-8") as f:
            json.dump(data, f, ensure_ascii=False, indent=2)
            f.write("\n")

    # Remove the old one-letter monogram avatars: they are no longer referenced.
    removed = 0
    for old in glob.glob(os.path.join(ROOT, "public/images/advisors/*.webp")):
        os.remove(old); removed += 1
    print("advisors", len(agents), "portraits used", len(set(chosen.values())), "removed monograms", removed)

if __name__ == "__main__":
    main()
