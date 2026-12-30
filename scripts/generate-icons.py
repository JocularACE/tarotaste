#!/usr/bin/env python3
"""纯标准库生成 TaroTaste 樱花粉底 + 奶油白可爱圆脸小猫 PNG 图标。"""

import math
import os
import struct
import zlib

OUT_DIR = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "icons")


def encode_png(width, height, rgba_bytes):
    def chunk(tag, data):
        return (
            struct.pack(">I", len(data))
            + tag
            + data
            + struct.pack(">I", zlib.crc32(tag + data) & 0xFFFFFFFF)
        )

    raw = bytearray()
    stride = width * 4
    for y in range(height):
        raw.append(0)
        raw.extend(rgba_bytes[y * stride : (y + 1) * stride])

    ihdr = struct.pack(">IIBBBBB", width, height, 8, 6, 0, 0, 0)
    idat = zlib.compress(bytes(raw), level=9)
    return b"\x89PNG\r\n\x1a\n" + chunk(b"IHDR", ihdr) + chunk(b"IDAT", idat) + chunk(b"IEND", b"")


def blend(bg, fg, alpha):
    a = max(0.0, min(1.0, alpha))
    return (
        int(round(bg[0] * (1.0 - a) + fg[0] * a)),
        int(round(bg[1] * (1.0 - a) + fg[1] * a)),
        int(round(bg[2] * (1.0 - a) + fg[2] * a)),
        255,
    )


def sdf_ellipse(px, py, cx, cy, rx, ry):
    # 近似椭圆有符号距离（按短轴缩放保证抗锯齿顺滑）
    nx = (px - cx) / rx
    ny = (py - cy) / ry
    return (math.hypot(nx, ny) - 1.0) * min(rx, ry)


def sdf_triangle(px, py, ax, ay, bx, by, cx, cy):
    def edge(x1, y1, x2, y2):
        dx, dy = x2 - x1, y2 - y1
        l2 = dx * dx + dy * dy
        t = max(0.0, min(1.0, ((px - x1) * dx + (py - y1) * dy) / (l2 if l2 else 1.0)))
        d = math.hypot(px - (x1 + t * dx), py - (y1 + t * dy))
        cross = dx * (py - y1) - dy * (px - x1)
        return d, cross

    d1, c1 = edge(ax, ay, bx, by)
    d2, c2 = edge(bx, by, cx, cy)
    d3, c3 = edge(cx, cy, ax, ay)
    inside = (c1 >= 0 and c2 >= 0 and c3 >= 0) or (c1 <= 0 and c2 <= 0 and c3 <= 0)
    return -min(d1, d2, d3) if inside else min(d1, d2, d3)


def sdf_round_rect(px, py, cx, cy, hw, hh, r):
    qx = abs(px - cx) - hw + r
    qy = abs(py - cy) - hh + r
    return math.hypot(max(qx, 0.0), max(qy, 0.0)) + min(max(qx, qy), 0.0) - r


def render_icon(size):
    bg = (255, 224, 235, 255)       # #FFE0EB 樱花粉奶底
    frame = (255, 245, 247, 255)    # #FFF5F7 柔白内衬
    rose_line = (216, 90, 138, 255) # #D85A8A 玫瑰描边
    cream = (255, 253, 251, 255)    # #FFFDFB 奶油白猫脸
    outline = (109, 65, 80, 255)    # #6D4150 可可玫棕描边
    inner_ear = (248, 174, 198, 255)# #F8AEC6 樱花粉内耳
    blush = (251, 168, 196, 255)    # #FBA8C4 腮红
    eye = (67, 40, 48, 255)         # #432830 深莓亮眼
    white = (255, 255, 255, 255)
    gold = (242, 184, 96, 255)      # #F2B860 玫瑰金小星芒
    nose = (235, 136, 168, 255)

    s = float(size)
    cx, cy = s * 0.5, s * 0.55
    stroke = max(1.6, s * 0.018)

    buf = bytearray(size * size * 4)
    idx = 0

    for y in range(size):
        py = y + 0.5
        for x in range(size):
            px = x + 0.5
            col = bg

            # 内圈柔白圆角底
            d_pad = sdf_round_rect(px, py, s * 0.5, s * 0.5, s * 0.42, s * 0.42, s * 0.14)
            if d_pad < 1.0:
                col = blend(col, frame, (0.5 - d_pad) * 0.85)
            d_border = abs(d_pad + s * 0.025) - max(1.0, s * 0.008)
            if d_border < 1.0:
                col = blend(col, rose_line, (0.5 - d_border) * 0.42)

            # 左右猫耳（圆角三角形）
            er = s * 0.022
            d_ear_l = sdf_triangle(px, py, cx - s * 0.28, cy - s * 0.02, cx - s * 0.26, cy - s * 0.34, cx - s * 0.05, cy - s * 0.18) - er
            d_ear_r = sdf_triangle(px, py, cx + s * 0.28, cy - s * 0.02, cx + s * 0.26, cy - s * 0.34, cx + s * 0.05, cy - s * 0.18) - er
            d_ears = min(d_ear_l, d_ear_r)
            if d_ears < stroke + 1.0:
                col = blend(col, outline, 0.5 - (d_ears - stroke))
            if d_ears < 1.0:
                col = blend(col, cream, 0.5 - d_ears)

            # 粉色内耳
            d_ie_l = sdf_triangle(px, py, cx - s * 0.23, cy - s * 0.07, cx - s * 0.225, cy - s * 0.28, cx - s * 0.10, cy - s * 0.17) - er * 0.55
            d_ie_r = sdf_triangle(px, py, cx + s * 0.23, cy - s * 0.07, cx + s * 0.225, cy - s * 0.28, cx + s * 0.10, cy - s * 0.17) - er * 0.55
            d_ie = min(d_ie_l, d_ie_r)
            if d_ie < 1.0:
                col = blend(col, inner_ear, (0.5 - d_ie) * 0.92)

            # 奶油白圆脸
            d_face = sdf_ellipse(px, py, cx, cy, s * 0.30, s * 0.245)
            if d_face < stroke + 1.0:
                col = blend(col, outline, 0.5 - (d_face - stroke))
            if d_face < 1.0:
                col = blend(col, cream, 0.5 - d_face)

            # 腮红
            d_bl_l = sdf_ellipse(px, py, cx - s * 0.175, cy + s * 0.055, s * 0.068, s * 0.038)
            d_bl_r = sdf_ellipse(px, py, cx + s * 0.175, cy + s * 0.055, s * 0.068, s * 0.038)
            d_bl = min(d_bl_l, d_bl_r)
            if d_bl < 1.0:
                col = blend(col, blush, (0.5 - d_bl) * 0.65)

            # 亮眼 + 高光
            d_eye_l = math.hypot(px - (cx - s * 0.11), py - (cy - s * 0.015)) - s * 0.044
            d_eye_r = math.hypot(px - (cx + s * 0.11), py - (cy - s * 0.015)) - s * 0.044
            d_eye = min(d_eye_l, d_eye_r)
            if d_eye < 1.0:
                col = blend(col, eye, 0.5 - d_eye)

            d_gl_l = math.hypot(px - (cx - s * 0.095), py - (cy - s * 0.03)) - s * 0.017
            d_gl_r = math.hypot(px - (cx + s * 0.125), py - (cy - s * 0.03)) - s * 0.017
            if min(d_gl_l, d_gl_r) < 1.0:
                col = blend(col, white, 0.5 - min(d_gl_l, d_gl_r))

            # 小粉鼻
            d_nose = sdf_ellipse(px, py, cx, cy + s * 0.035, s * 0.028, s * 0.02)
            if d_nose < 1.0:
                col = blend(col, nose, 0.5 - d_nose)

            # ω 小嘴（两段圆弧）
            for sx in (-1.0, 1.0):
                mx = cx + sx * s * 0.036
                my = cy + s * 0.068
                dm = abs(math.hypot(px - mx, py - my) - s * 0.035) - stroke * 0.36
                if py > my - s * 0.004 and dm < 1.0:
                    col = blend(col, outline, (0.5 - dm) * 0.92)

            # 额头玫瑰金四芒星芒
            sx_st, sy_st = cx, cy - s * 0.145
            adx, ady = abs(px - sx_st), abs(py - sy_st)
            star_r = s * 0.065
            d_star = (adx ** 0.55 + ady ** 0.55) - (star_r ** 0.55)
            if d_star < 0.35:
                col = blend(col, gold, (0.35 - d_star) * 3.0)

            buf[idx] = col[0]
            buf[idx + 1] = col[1]
            buf[idx + 2] = col[2]
            buf[idx + 3] = 255
            idx += 4

    return encode_png(size, size, buf)


def main():
    os.makedirs(OUT_DIR, exist_ok=True)
    for sz in (180, 192, 512):
        path = os.path.join(OUT_DIR, f"icon-{sz}.png")
        with open(path, "wb") as f:
            f.write(render_icon(sz))
        print(f"Generated {path} ({os.path.getsize(path)} bytes)")


if __name__ == "__main__":
    main()
