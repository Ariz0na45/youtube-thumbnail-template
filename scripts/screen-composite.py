#!/usr/bin/env python3
"""Composite a screenshot onto a screen quad with perspective warp.
Usage: screen-composite.py BASE SHOT OUT  TLx,TLy TRx,TRy BRx,BRy BLx,BLy [--glow]
Corners are the destination screen quad in BASE pixel coords, order: TL TR BR BL.
"""
import sys
from PIL import Image, ImageDraw, ImageFilter

def solve(A, b):
    n = len(A)
    M = [row[:] + [b[i]] for i, row in enumerate(A)]
    for c in range(n):
        p = max(range(c, n), key=lambda r: abs(M[r][c]))
        M[c], M[p] = M[p], M[c]
        piv = M[c][c]
        for j in range(c, n + 1):
            M[c][j] /= piv
        for r in range(n):
            if r != c:
                f = M[r][c]
                for j in range(c, n + 1):
                    M[r][j] -= f * M[c][j]
    return [M[i][n] for i in range(n)]

def find_coeffs(dest, src):
    # map output(dest) -> input(src); transform applied to src image
    A, b = [], []
    for (dx, dy), (sx, sy) in zip(dest, src):
        A.append([dx, dy, 1, 0, 0, 0, -sx*dx, -sx*dy]); b.append(sx)
        A.append([0, 0, 0, dx, dy, 1, -sy*dx, -sy*dy]); b.append(sy)
    return solve(A, b)

base = Image.open(sys.argv[1]).convert("RGBA")
shot = Image.open(sys.argv[2]).convert("RGBA")
out_path = sys.argv[3]
corners = [tuple(map(float, p.split(","))) for p in sys.argv[4:8]]  # TL TR BR BL
glow = "--glow" in sys.argv
W, H = base.size
sw, sh = shot.size
src = [(0, 0), (sw, 0), (sw, sh), (0, sh)]
coeffs = find_coeffs(corners, src)
warped = shot.transform((W, H), Image.PERSPECTIVE, coeffs, Image.BICUBIC)
# mask from quad polygon
mask = Image.new("L", (W, H), 0)
ImageDraw.Draw(mask).polygon([tuple(c) for c in corners], fill=255)
mask = mask.filter(ImageFilter.GaussianBlur(0.6))
comp = base.copy()
comp.paste(warped, (0, 0), mask)
if glow:
    # subtle screen bloom: blurred bright copy of warped, screen-blended around edges
    bloom = warped.filter(ImageFilter.GaussianBlur(18))
    comp = Image.alpha_composite(comp, Image.composite(bloom, Image.new("RGBA", (W, H), (0,0,0,0)),
            mask.filter(ImageFilter.GaussianBlur(25)).point(lambda v: int(v*0.35))))
comp.convert("RGB").save(out_path, quality=95)
print("saved", out_path, "corners", corners)
