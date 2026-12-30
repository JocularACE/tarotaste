#!/usr/bin/env python3
"""纯标准库生成 TaroTaste 深墨底 + 古铜金星芒塔罗牌框 PNG 图标。"""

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
        raw.append(0)  # filter type 0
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


def dist_to_segment(px, py, x1, y1, x2, y2):
    dx = x2 - x1
    dy = y2 - y1
    length_sq = dx * dx + dy * dy
    if length_sq == 0:
        return math.hypot(px - x1, py - y1)
    t = max(0.0, min(1.0, ((px - x1) * dx + (py - y1) * dy) / length_sq))
    return math.hypot(px - (x1 + t * dx), py - (y1 + t * dy))


def sdf_round_rect(px, py, cx, cy, half_w, half_h, radius):
    qx = abs(px - cx) - half_w + radius
    qy = abs(py - cy) - half_h + radius
    return math.hypot(max(qx, 0.0), max(qy, 0.0)) + min(max(qx, qy), 0.0) - radius


def render_icon(size):
    bg = (20, 19, 17, 255)      # #141311 暖炭墨布
    card_bg = (24, 37, 46, 255) # #18252E 深普鲁士墨蓝
    gold = (199, 154, 91, 255)  # #C79A5B 古铜烫金
    soft_gold = (199, 154, 91, 160)

    s = float(size)
    cx = s * 0.5
    cy = s * 0.5
    card_hw = s * 0.275
    card_hh = s * 0.385
    card_r = s * 0.042
    stroke_outer = max(1.5, s * 0.015)
    stroke_inner = max(1.0, s * 0.007)

    # 中心八芒星顶点（交替长短半径）
    star_outer = s * 0.145
    star_inner = s * 0.045
    star_diag = s * 0.095
    star_rays = [
        (0, star_outer),
        (45, star_diag),
        (90, star_outer),
        (135, star_diag),
        (180, star_outer),
        (225, star_diag),
        (270, star_outer),
        (315, star_diag),
    ]

    buf = bytearray(size * size * 4)
    idx = 0

    for y in range(size):
        py = y + 0.5
        for x in range(size):
            px = x + 0.5
            col = bg

            # 牌面底矩形
            d_card = sdf_round_rect(px, py, cx, cy, card_hw, card_hh, card_r)
            if d_card < 1.0:
                col = blend(col, card_bg, 0.5 - d_card)

            # 外金框
            d_outer = abs(d_card + s * 0.024) - stroke_outer * 0.5
            if d_outer < 1.0:
                col = blend(col, gold, 0.5 - d_outer)

            # 内细框
            d_inner_rect = sdf_round_rect(px, py, cx, cy, card_hw - s * 0.052, card_hh - s * 0.052, card_r * 0.5)
            d_inner = abs(d_inner_rect) - stroke_inner * 0.5
            if d_inner < 1.0:
                col = blend(col, soft_gold, (0.5 - d_inner) * 0.65)

            # 菱形星轨
            dx = abs(px - cx)
            dy = abs(py - cy)
            d_diamond = abs((dx / (card_hw * 0.72) + dy / (card_hh * 0.72)) - 1.0) * (card_hw * 0.55)
            if d_diamond < stroke_inner * 0.9:
                col = blend(col, gold, (1.0 - d_diamond / (stroke_inner * 0.9)) * 0.48)

            # 中心星环
            r = math.hypot(px - cx, py - cy)
            d_ring = abs(r - s * 0.165) - stroke_inner * 0.55
            if d_ring < 1.0:
                col = blend(col, gold, (0.5 - d_ring) * 0.78)

            # 中心八芒射线
            if r < star_outer + stroke_outer * 2:
                for deg, r_len in star_rays:
                    rad = math.radians(deg)
                    ex = cx + math.cos(rad) * r_len
                    ey = cy + math.sin(rad) * r_len
                    d_seg = dist_to_segment(px, py, cx, cy, ex, ey)
                    w = stroke_outer * (0.62 if deg % 90 == 0 else 0.42)
                    if d_seg < w + 0.8:
                        col = blend(col, gold, (w + 0.4 - d_seg) * 0.95)

                # 中心实心菱核
                d_core = r - star_inner * 0.65
                if d_core < 1.0:
                    col = blend(col, gold, 0.5 - d_core)
                d_hole = r - star_inner * 0.24
                if d_hole < 1.0:
                    col = blend(col, card_bg, 0.5 - d_hole)

            # 上下小圆点
            for dy_dot in (-card_hh * 0.66, card_hh * 0.66):
                d_dot = math.hypot(px - cx, py - (cy + dy_dot)) - max(1.6, s * 0.015)
                if d_dot < 1.0:
                    col = blend(col, gold, (0.5 - d_dot) * 0.9)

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
