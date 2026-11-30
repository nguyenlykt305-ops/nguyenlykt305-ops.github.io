"""Vẽ biểu tượng ứng dụng (cài lên màn hình chính): python3 tools/icons.py"""
from PIL import Image, ImageDraw
import pathlib
ROOT = pathlib.Path(__file__).resolve().parent.parent
GREEN, AMBER, WHITE = (22, 163, 74), (245, 158, 11), (255, 255, 255)
def icon(size, mask=False):
    S = size * 4
    im = Image.new('RGBA', (S, S), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    if mask: d.rectangle([0, 0, S, S], fill=GREEN); pad = S * .2
    else: d.rounded_rectangle([0, 0, S - 1, S - 1], radius=S * .22, fill=GREEN); pad = S * .14
    k = (S - 2 * pad) / 40.0
    P = lambda x, y: (pad + x * k, pad + y * k)
    d.polygon([P(5, 7), P(35, 7), P(35, 27), P(18, 27), P(10, 34), P(10, 27), P(5, 27)], fill=WHITE)
    w = int(3.2 * k)
    d.line([P(11, 14), P(29, 14)], fill=GREEN, width=w); d.line([P(11, 20), P(23, 20)], fill=GREEN, width=w)
    for x, y in [P(11, 14), P(29, 14), P(11, 20), P(23, 20)]: d.ellipse([x - w / 2, y - w / 2, x + w / 2, y + w / 2], fill=GREEN)
    cx, cy = P(35, 7); r = 5.5 * k; d.ellipse([cx - r, cy - r, cx + r, cy + r], fill=AMBER)
    return im.resize((size, size), Image.LANCZOS)
icon(192).save(ROOT / 'icon-192.png'); icon(512).save(ROOT / 'icon-512.png'); icon(512, True).save(ROOT / 'icon-maskable-512.png')
a = icon(180, True).convert('RGB'); a.save(ROOT / 'apple-touch-icon.png')
print('  đã vẽ icon-192.png, icon-512.png, icon-maskable-512.png, apple-touch-icon.png')
