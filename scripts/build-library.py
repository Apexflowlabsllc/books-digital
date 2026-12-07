"""Build the catalog, responsive jackets and wall textures from audited sources."""
import argparse
import csv
from io import BytesIO
import json
import math
import random
import re
from collections import Counter
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from zipfile import ZipFile

from PIL import Image, ImageDraw, ImageFilter, ImageFont, ImageOps


PUBLISHER = Path(__file__).resolve().parents[1]
PALETTE = (
    "#e8ad53", "#ed6f78", "#8e9eff", "#ec985f", "#b4c0d2", "#a2d179",
    "#68d8d6", "#ec8dc8", "#b99afa", "#ef896f", "#ddd8c9", "#f1c46f",
)
FONT = Path("C:/Windows/Fonts/arialbd.ttf")
UPDATED_TITLES = {"s07_b22", "s08_b06", "s11_b02"}


def as_json(path, data):
    path.write_text(json.dumps(data, ensure_ascii=False, separators=(",", ":")) + "\n", encoding="utf-8")


def read_csv(path):
    with path.open(encoding="utf-8-sig", newline="") as file:
        return list(csv.DictReader(file))


def rgb(color):
    return tuple(bytes.fromhex(color.strip("#")))


def mix(a, b, factor):
    return tuple(round(x + (y - x) * factor) for x, y in zip(a, b))


def source(books, book_id):
    # Native jackets already have 1600 pixels across. Never enlarge a source.
    if book_id in UPDATED_TITLES:
        with ZipFile(books / "FINAL" / book_id / "ebook.epub") as epub:
            return Image.open(BytesIO(epub.read("OEBPS/cover.jpg"))).convert("RGB")
    return Image.open(books / "FINAL" / book_id / "cover.jpg").convert("RGB")


def spine(book, jacket, color):
    width, height = 36, 232
    img = Image.new("RGB", (width, height))
    d = ImageDraw.Draw(img)
    base = mix(rgb(color), jacket.resize((1, 1)).getpixel((0, 0)), .34)
    for x in range(width):
        d.line((x, 0, x, height), fill=mix(base, (6, 8, 21), .20 + .38 * (x / width) ** 2))
    d.line((1, 0, 1, height), fill=mix(base, (255, 255, 255), .31), width=2)
    d.line((0, 16, width, 16), fill=mix(base, (255, 255, 255), .26))
    d.line((0, height - 27, width, height - 27), fill=mix(base, (255, 255, 255), .38))
    d.text((width / 2, height - 13), str(book["number"]).zfill(2), font=ImageFont.truetype(str(FONT), 12), fill="#ffffff", anchor="mm")
    title = book["title"]
    for size in range(16, 7, -1):
        font = ImageFont.truetype(str(FONT), size)
        if font.getlength(title) <= height - 49:
            break
    ink = Image.new("RGBA", (height - 43, width))
    ImageDraw.Draw(ink).text(((height - 43) / 2, width / 2), title, font=font, fill="#fffaf0", stroke_width=1, stroke_fill="#342b36", anchor="mm")
    ink = ink.transpose(Image.Transpose.ROTATE_270)
    img.paste(ink, (0, 17), ink)
    return img


def poster(shelves, spines, out, portrait=False):
    cols, rows = (2, 6) if portrait else (3, 4)
    width, height = (860, 900) if portrait else (1610, 760)
    wall_width, wall_height = ((773, 768) if portrait else (1380, 606))
    left, top = (width - wall_width) / 2, (height - wall_height) / 2
    bay_width, bay_height = wall_width / cols, wall_height / rows
    image = Image.new("RGB", (width, height))
    pixels = image.load()
    for y in range(height):
        for x in range(width):
            halo = math.exp(-(((x - width * .50) / (width * .46)) ** 2 + ((y - height * .44) / (height * .62)) ** 2) * 2.1)
            side = math.exp(-(((x - width * .91) / (width * .37)) ** 2 + ((y - height * .67) / (height * .53)) ** 2) * 2.5)
            pixels[x, y] = (round(10 + halo * 30 + side * 19), round(9 + halo * 14 + side * 9), round(27 + halo * 62 + side * 45))
    draw = ImageDraw.Draw(image)
    rng = random.Random(624)
    for _ in range(900):
        x, y = rng.randrange(width), rng.randrange(height)
        radius = 1 if rng.random() > .91 else 0
        color = mix(pixels[x, y], (204, 178, 255), rng.uniform(.11, .70))
        draw.ellipse((x - radius, y - radius, x + radius, y + radius), fill=color)
    glow = Image.new("RGBA", image.size)
    light = ImageDraw.Draw(glow)
    for i, shelf in enumerate(shelves):
        x = left + (i % cols) * bay_width
        y = top + (i // cols) * bay_height
        light.rounded_rectangle((x + 4, y + 3, x + bay_width - 4, y + bay_height - 3), radius=11, fill=(*rgb(shelf["accent"]), 59))
    image.paste(glow, (0, 0), glow.filter(ImageFilter.GaussianBlur(31)))
    draw = ImageDraw.Draw(image)
    font = ImageFont.truetype(str(FONT), 18 if portrait else 21)
    for i, shelf in enumerate(shelves):
        accent = rgb(shelf["accent"])
        x = round(left + (i % cols) * bay_width)
        y = round(top + (i // cols) * bay_height)
        right, bottom = round(x + bay_width) - 8, round(y + bay_height) - 7
        draw.rounded_rectangle((x + 1, y + 5, right + 6, bottom + 6), radius=11, fill="#0e0a20")
        draw.rounded_rectangle((x, y, right, bottom), radius=10, fill="#18142a", outline="#8175a5", width=1)
        lip, book_top = bottom - 17, y + (33 if portrait else 39)
        draw.rectangle((x + 7, book_top - 4, right - 7, lip), fill="#0c0918")
        for n in range(53):
            start = round(x + 9 + n * (right - x - 18) / 53)
            end = round(x + 9 + (n + 1) * (right - x - 18) / 53)
            setback = (n * 19 + i * 2) % 13
            # Draw the same title art as the interactive wall at the visible scale.
            im = spines[i][n].resize((max(1, end - start - 1), lip - book_top - setback), Image.Resampling.LANCZOS)
            image.paste(im, (start, book_top + setback))
        draw.line((x + 7, lip, right - 7, lip), fill=accent, width=2)
        draw.line((x + 10, lip + 4, right - 10, lip + 4), fill=mix(accent, (15, 11, 33), .46))
        draw.ellipse((x + 13, y + 12, x + 22, y + 21), fill=accent)
        draw.text((x + 31, y + 17), shelf["name"], fill="#fffbf5", font=font, anchor="lm")
    image.save(out / ("wall-portrait.webp" if portrait else "wall-wide.webp"), quality=84, method=6)
    if portrait:
        for render_width in (672, 860):
            responsive = image.resize((render_width, round(render_width * height / width)), Image.Resampling.LANCZOS)
            responsive.save(out / f"wall-portrait-{render_width}.avif", quality=50, speed=6, subsampling="4:4:4")
    if not portrait:
        image.resize((880, 415), Image.Resampling.LANCZOS).save(out / "wall-small.webp", quality=83, method=6)


def generate(books, audit):
    listing_rows = read_csv(audit / "verified-public-listings.csv")
    master = {row["book"]: row for row in read_csv(books / "MASTER.csv")}
    audited = {row["id"]: row for row in read_csv(audit / "edition-audit.csv") if row["format"] == "ebook"}
    retailer = json.loads((PUBLISHER / "lib/apple-books-us.json").read_text(encoding="utf-8"))
    verified = {row["identifier"]: row["url"] for row in listing_rows if row["kind"] == "Apple Books" and row["matching_response"] == "True"}
    assert all(verified.get(key) == row["url"] for key, row in retailer.items())
    original = json.loads((audit / "live-catalog.json").read_text(encoding="utf-8"))["books"]
    by_id = {re.search(r"/(s\d+_b\d+)/", row["cover_r2_key"])[1]: row for row in original}
    shelf_rows, book_rows = [], []
    for book_id, row in sorted(audited.items()):
        final = json.loads((books / "FINAL" / book_id / "metadata.json").read_text(encoding="utf-8-sig"))
        live = by_id[book_id]
        shelf_number = int(book_id[1:3])
        if final["seriesNumber"] == 1:
            shelf_rows.append({"slug": live["series_slug"], "name": live["series_name"], "accent": PALETTE[shelf_number - 1], "wave": live["wave"]})
        assert final["title"] == row["title"] and final["isbn"]["ebook"] == row["isbn"]
        book_rows.append({
            "id": book_id, "slug": row["slug"], "shelf": shelf_number - 1, "number": final["seriesNumber"],
            "title": final["title"], "subtitle": final["subtitle"], "description": final["description"],
            "keyword": live.get("primary_keyword") or "", "voice": live.get("voice_intensity"),
            "listed": row["isbn"].replace("-", "") in retailer,
        })
    assert len(master) >= len(book_rows)
    assert len(book_rows) == len({book["slug"] for book in book_rows}) == 636
    assert Counter(book["shelf"] for book in book_rows) == {i: 53 for i in range(12)}
    assert sum(book["listed"] for book in book_rows) == len(retailer)
    covers = PUBLISHER / "public/jackets"
    wall = PUBLISHER / "public/wall"
    covers.mkdir(exist_ok=True)
    wall.mkdir(exist_ok=True)

    def assets(book):
        img = source(books, book["id"])
        for width in (240, 480, 800):
            assert img.width >= width
            out = covers / f'{book["id"]}-{width}.webp'
            if not out.exists() or book["id"] in UPDATED_TITLES:
                img.resize((width, round(img.height * width / img.width)), Image.Resampling.LANCZOS).save(out, quality=82, method=4)
        return spine(book, img, shelf_rows[book["shelf"]]["accent"]), ImageOps.fit(img, (88, 140), method=Image.Resampling.LANCZOS)

    with ThreadPoolExecutor(max_workers=8) as pool:
        artwork = list(pool.map(assets, book_rows))

    spine_atlas = Image.new("RGB", (53 * 36, 12 * 232))
    jacket_atlases = [Image.new("RGB", (16 * 92, 10 * 144)) for _ in range(4)]
    sequences = [[] for _ in shelf_rows]
    spines = [[] for _ in shelf_rows]
    for i, (book, (spine_art, jacket)) in enumerate(zip(book_rows, artwork)):
        shelf, slot = book["shelf"], book["number"] - 1
        spine_atlas.paste(spine_art, (slot * 36, shelf * 232))
        batch, j = divmod(i, 159)
        jacket_atlases[batch].paste(jacket, ((j % 16) * 92 + 2, (j // 16) * 144 + 2))
        sequences[shelf].append({key: book[key] for key in ("id", "slug", "title")})
        spines[shelf].append(spine_art)
    spine_atlas.save(wall / "spines.webp", quality=88, method=6)
    for i, atlas in enumerate(jacket_atlases):
        atlas.save(wall / f"jackets-{i}.webp", quality=78, method=6)
    poster(shelf_rows, spines, wall)
    poster(shelf_rows, spines, wall, portrait=True)
    as_json(PUBLISHER / "lib/library-data.json", {"shelves": shelf_rows, "books": book_rows})
    as_json(wall / "catalog.json", [{"name": shelf["name"], "slug": shelf["slug"], "color": shelf["accent"], "books": seq} for shelf, seq in zip(shelf_rows, sequences)])
    print(f"{len(book_rows)} jackets, {len(shelf_rows)} shelves, {len(retailer)} verified U.S. listings")


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--books", type=Path, required=True)
    parser.add_argument("--discovery-audit", type=Path, required=True)
    args = parser.parse_args()
    generate(args.books, args.discovery_audit)
