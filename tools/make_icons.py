#!/usr/bin/env python3
"""Generate PWA / favicon / apple-touch icons for DSA Shorts.

Brand: a binary-tree glyph (data structures) in white on a diagonal
indigo -> violet -> fuchsia gradient. Rendered at 4x and downscaled
(supersampling) for crisp edges. No external assets required.

Run:  python3 tools/make_icons.py
"""
import os
from PIL import Image, ImageDraw, ImageFilter

OUT = os.path.normpath(os.path.join(os.path.dirname(__file__), "..", "icons"))
os.makedirs(OUT, exist_ok=True)

# Brand gradient stops (indigo -> violet -> fuchsia)
STOPS = [(99, 102, 241), (139, 92, 246), (217, 70, 239)]
WHITE = (255, 255, 255, 255)


def _lerp(a, b, t):
    return tuple(round(a[i] + (b[i] - a[i]) * t) for i in range(3))


def grad3(t):
    """3-stop gradient sample, t in [0,1]."""
    if t <= 0.5:
        return _lerp(STOPS[0], STOPS[1], t / 0.5)
    return _lerp(STOPS[1], STOPS[2], (t - 0.5) / 0.5)


def diagonal_bg(size):
    """Smooth diagonal gradient via a tiny image upscaled."""
    n = 64
    small = Image.new("RGB", (n, n))
    px = small.load()
    for x in range(n):
        for y in range(n):
            t = (x + y) / (2 * (n - 1))
            px[x, y] = grad3(t)
    return small.resize((size, size), Image.BICUBIC).convert("RGBA")


def rounded_mask(size, radius):
    m = Image.new("L", (size, size), 0)
    ImageDraw.Draw(m).rounded_rectangle([0, 0, size - 1, size - 1], radius=radius, fill=255)
    return m


def draw_icon(px, full_bleed=False):
    S = px * 4  # supersample
    bg = diagonal_bg(S)

    # subtle radial highlight (top-left) for a glassy sheen
    sheen = Image.new("L", (S, S), 0)
    ds = ImageDraw.Draw(sheen)
    ds.ellipse([-S * 0.2, -S * 0.3, S * 0.8, S * 0.7], fill=70)
    sheen = sheen.filter(ImageFilter.GaussianBlur(S * 0.08))
    white_layer = Image.new("RGBA", (S, S), (255, 255, 255, 255))
    bg = Image.composite(white_layer, bg, sheen)

    # emblem: binary tree (root + two children) drawn on its own layer w/ glow
    emblem = Image.new("RGBA", (S, S), (0, 0, 0, 0))
    d = ImageDraw.Draw(emblem)
    root, left, right = (0.50, 0.30), (0.30, 0.64), (0.70, 0.64)
    P = lambda p: (p[0] * S, p[1] * S)
    r = S * (0.072 if full_bleed else 0.080)
    lw = max(1, int(S * 0.028))
    for child in (left, right):
        d.line([P(root), P(child)], fill=WHITE, width=lw)
    for c in (root, left, right):
        x, y = P(c)
        d.ellipse([x - r, y - r, x + r, y + r], fill=WHITE)

    glow = emblem.filter(ImageFilter.GaussianBlur(S * 0.02))
    img = bg.copy()
    img.alpha_composite(glow)
    img.alpha_composite(emblem)

    if not full_bleed:
        img.putalpha(rounded_mask(S, int(S * 0.22)))

    return img.resize((px, px), Image.LANCZOS)


def save(img, name, rgb=False):
    path = os.path.join(OUT, name)
    (img.convert("RGB") if rgb else img).save(path)
    return path


def main():
    save(draw_icon(192), "icon-192.png")
    save(draw_icon(512), "icon-512.png")
    save(draw_icon(192, full_bleed=True), "icon-192-maskable.png")
    save(draw_icon(512, full_bleed=True), "icon-512-maskable.png")
    save(draw_icon(180, full_bleed=True), "apple-touch-icon.png", rgb=True)  # opaque
    save(draw_icon(32), "favicon-32.png")
    save(draw_icon(16), "favicon-16.png")
    print("Icons written to", OUT)


if __name__ == "__main__":
    main()
