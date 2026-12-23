#!/usr/bin/env python3
"""Rebuild the "Projects completed" photos on projects.html and index.html.

1. Put the new photo (.jpg, .jpeg or .png) in project-completed-images/.
2. Optional: describe it in project-completed-images/projects.json
   ("alt" describes the photo, "caption" is the text shown under it).
3. Run: python3 tools/update_projects.py   (needs: pip install pillow)

Photos appear in file name order. The home page shows the first four.
"""
import html
import json
import re
from pathlib import Path

from PIL import Image, ImageOps

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "project-completed-images"
WEB = SRC / "web"
WIDTHS = (640, 960, 1280)
HOME_COUNT = 4
DEFAULT_ALT = "Completed project photo"


def variants(photo):
    """Write the resized copies and return [(width, height, webp, jpg)]."""
    im = ImageOps.exif_transpose(Image.open(photo)).convert("RGB")
    out = []
    for w in sorted({min(w, im.width) for w in WIDTHS}):
        h = round(im.height * w / im.width)
        small = im.resize((w, h), Image.LANCZOS)
        base = WEB / f"{photo.stem}-{w}"
        for ext, opts in (("webp", {"quality": 78, "method": 6}),
                          ("jpg", {"quality": 80, "progressive": True, "optimize": True})):
            path = Path(f"{base}.{ext}")
            if not path.exists() or path.stat().st_mtime < photo.stat().st_mtime:
                small.save(path, **opts)
        out.append((w, h, f"{base}.webp", f"{base}.jpg"))
    return out


def figure(photo, info, sizes):
    files = variants(photo)
    rel = lambda p: Path(p).relative_to(ROOT).as_posix()
    webp = ", ".join(f"{rel(f[2])} {f[0]}w" for f in files)
    jpg = ", ".join(f"{rel(f[3])} {f[0]}w" for f in files)
    w, h, _, full = files[-1]
    alt = html.escape(info.get("alt") or DEFAULT_ALT)
    cap = html.escape(info.get("caption") or "")
    return (f'<figure><a href="{rel(full)}" data-lightbox><picture>'
            f'<source type="image/webp" srcset="{webp}" sizes="{sizes}">'
            f'<img src="{rel(full)}" srcset="{jpg}" sizes="{sizes}" width="{w}" height="{h}" '
            f'loading="lazy" decoding="async" alt="{alt}"></picture></a>'
            + (f"<figcaption>{cap}</figcaption>" if cap else "") + "</figure>")


def fill(page, figures):
    path = ROOT / page
    text = path.read_text(encoding="utf-8")
    block = "<!-- projects:start -->\n" + "\n".join(figures) + "\n<!-- projects:end -->"
    text, n = re.subn(r"<!-- projects:start -->.*?<!-- projects:end -->", lambda _: block, text, flags=re.S)
    if n != 1:
        raise SystemExit(f"{page}: expected one projects block, found {n}")
    path.write_text(text, encoding="utf-8")


def main():
    WEB.mkdir(exist_ok=True)
    info = json.loads((SRC / "projects.json").read_text(encoding="utf-8"))
    photos = sorted(p for p in SRC.iterdir() if p.suffix.lower() in (".jpg", ".jpeg", ".png"))
    sizes = "(max-width: 640px) calc(100vw - 36px), (max-width: 1240px) 46vw, 570px"
    figures = [figure(p, info.get(p.name, {}), sizes) for p in photos]
    fill("projects.html", figures)
    fill("index.html", figures[:HOME_COUNT])
    print(f"{len(photos)} project photos on projects.html, {min(len(photos), HOME_COUNT)} on index.html")


if __name__ == "__main__":
    main()
