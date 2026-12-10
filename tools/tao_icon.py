"""Vẽ icon PNG cho PWA (cùng hình với web/icon.svg). Chạy: python tools/tao_icon.py (cần Pillow)."""
import os
import sys

from PIL import Image, ImageDraw

GOC = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "web")


def ve(n):
    s = n / 512
    im = Image.new("RGBA", (n, n), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    d.rounded_rectangle([0, 0, n - 1, n - 1], radius=int(96 * s), fill="#232c55")
    d.rectangle([96 * s, 96 * s, 256 * s, 256 * s], fill="#2a5bd7")
    d.rectangle([256 * s, 96 * s, 416 * s, 256 * s], fill="#f1c232")
    # phần tư hình tròn đỏ: tâm (256, 256), bán kính 160, góc dưới trái
    d.pieslice([96 * s, 96 * s, 416 * s, 416 * s], 90, 180, fill="#e0442f")
    d.rectangle([256 * s, 256 * s, 416 * s, 416 * s], fill="#fffdf8")
    d.ellipse([292 * s, 292 * s, 380 * s, 380 * s], fill="#e0442f")
    return im


for kich in (192, 512):
    duong = os.path.join(GOC, f"icon-{kich}.png")
    ve(kich).save(duong)
    print("wrote", os.path.normpath(duong))
sys.exit(0)
