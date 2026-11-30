"""Lighten a TrueType font by insetting every outline. No dependencies.
usage: python3 scripts/lighten-font.py in.ttf out.ttf 14   (font units removed from each side of a stroke)
Advance widths and kerning stay; hinting is dropped, since it describes the old outlines."""
import sys, struct, math
src, dst, inset = sys.argv[1], sys.argv[2], float(sys.argv[3])
b = open(src, 'rb').read()
P = lambda f, o, d=None: struct.unpack_from('>' + f, b if d is None else d, o)
T = {}
for i in range(P('H', 4)[0]):
    t, _, o, l = P('4sIII', 12 + 16 * i); T[t] = bytearray(b[o:o + l])
n = P('H', 4, T[b'maxp'])[0]; long = P('h', 50, T[b'head'])[0]
loca = P(f'{n+1}I', 0, T[b'loca']) if long else [2 * x for x in P(f'{n+1}H', 0, T[b'loca'])]
glyf = bytes(T[b'glyf'])

def shrink(pts, inset):
    out, k = [], len(pts)
    for i, (x, y) in enumerate(pts):
        a = next((pts[(i - j) % k] for j in range(1, k) if pts[(i - j) % k] != (x, y)), None)
        c = next((pts[(i + j) % k] for j in range(1, k) if pts[(i + j) % k] != (x, y)), None)
        if a is None: out.append((x, y)); continue
        l1, l2 = math.hypot(x - a[0], y - a[1]), math.hypot(c[0] - x, c[1] - y)
        # filled area lies to the right of the direction of travel
        n1 = ((y - a[1]) / l1, -(x - a[0]) / l1); n2 = ((c[1] - y) / l2, -(c[0] - x) / l2)
        m = max(1 + n1[0] * n2[0] + n1[1] * n2[1], .35)
        out.append((round(x + inset * (n1[0] + n2[0]) / m), round(y + inset * (n1[1] + n2[1]) / m)))
    return out

new, offs, mins, area0, area1 = bytearray(), [0], {}, 0, 0
def area(p): return sum(p[i-1][0] * p[i][1] - p[i][0] * p[i-1][1] for i in range(len(p))) / 2
for g in range(n):
    d = glyf[loca[g]:loca[g + 1]]
    if d:
        nc = P('h', 0, d)[0]
        if nc > 0:
            ends = P(f'{nc}H', 10, d); o = 10 + 2 * nc; o += 2 + P('H', o, d)[0]; N = ends[-1] + 1
            fl = []
            while len(fl) < N:
                f = d[o]; o += 1; fl.append(f)
                if f & 8: fl += [f] * d[o]; o += 1
            ax = []
            for s, same in ((2, 16), (4, 32)):
                v, r = 0, []
                for f in fl:
                    if f & s: v += d[o] if f & same else -d[o]; o += 1
                    elif not f & same: v += P('h', o, d)[0]; o += 2
                    r.append(v)
                ax.append(r)
            pts = list(zip(*ax)); q, st = [], 0
            # a few glyphs are drawn the other way round; for those, inside is to the left
            way = -1 if sum(area(pts[a:e + 1]) for a, e in zip([0] + [e + 1 for e in ends], ends)) > 0 else 1
            for e in ends:
                c = pts[st:e + 1]; s2 = shrink(c, way * inset); area0 += way * area(c); area1 += way * area(s2); q += s2; st = e + 1
            X, Y = [p[0] for p in q], [p[1] for p in q]; mins[g] = min(X)
            d = struct.pack('>5h', nc, min(X), min(Y), max(X), max(Y)) + struct.pack(f'>{nc}H', *ends) + b'\0\0' + bytes(f & 1 for f in fl)
            for r in (X, Y): d += b''.join(struct.pack('>h', v - (r[i - 1] if i else 0)) for i, v in enumerate(r))
        elif nc < 0:  # composite: drop any instructions flag
            d = bytearray(d); o = 10
            while True:
                f = P('H', o, d)[0]; struct.pack_into('>H', d, o, f & ~0x100)
                o += 4 + (4 if f & 1 else 2) + (2 if f & 8 else 4 if f & 64 else 8 if f & 128 else 0)
                if not f & 32: break
            d = bytes(d[:o])
        new += d + b'\0' * (-len(d) % 4)
    offs.append(len(new))
assert area0 < 0 and abs(area1) < abs(area0), 'outline direction unexpected'
print(f'ink: {abs(area1) / abs(area0):.0%} of original')
h = P('H', 34, T[b'hhea'])[0]
for g, v in mins.items():
    struct.pack_into('>h', T[b'hmtx'], 4 * g + 2 if g < h else 4 * h + 2 * (g - h), v)
T[b'glyf'] = new; T[b'loca'] = bytearray(struct.pack(f'>{n+1}I', *offs)); struct.pack_into('>h', T[b'head'], 50, 1)
struct.pack_into('>H', T[b'OS/2'], 4, 400); struct.pack_into('>I', T[b'head'], 8, 0)
for t in (b'cvt ', b'fpgm', b'prep', b'hdmx', b'PCLT'): T.pop(t, None)
def csum(x): x = bytes(x) + b'\0' * (-len(x) % 4); return sum(struct.unpack(f'>{len(x)//4}I', x)) & 0xffffffff
k = len(T); e = int(math.log2(k)); head = struct.pack('>IHHHH', 0x10000, k, 16 << e, e, 16 * k - (16 << e))
body, pos = b'', 12 + 16 * k
for t in sorted(T):
    head += struct.pack('>4sIII', t, csum(T[t]), pos + len(body), len(T[t]))
    if t == b'head': hp = pos + len(body)
    body += bytes(T[t]) + b'\0' * (-len(T[t]) % 4)
f = bytearray(head + body); struct.pack_into('>I', f, hp + 8, (0xB1B0AFBA - csum(f)) & 0xffffffff)
open(dst, 'wb').write(f)
