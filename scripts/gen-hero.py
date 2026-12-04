#!/usr/bin/env python3
"""Generates src/theme/hero.svg: an isometric 'sales hub' scene (growth towers, parcels, route, pin)
in the grey + coral palette of the Serenity theme. Pure geometry, no external assets."""
import math, pathlib

C, S = math.cos(math.radians(30)), 0.5
U = 30.0            # pixels per unit
OX, OY = 260.0, 120.0

def P(x, y, z=0.0):
    return (OX + (x - y) * C * U, OY + (x + y) * S * U - z * U)

def pts(*ps):
    return ' '.join(f'{a:.1f},{b:.1f}' for a, b in ps)

out = []
def add(s): out.append(s)

def box(x, y, w, d, h, z0=0.0, top='url(#gTop)', left='url(#gLeft)', right='url(#gRight)', edge=True, floors=0):
    """Draw a cuboid; 'left' face is the +y face, 'right' face the +x face (both face the viewer)."""
    z1 = z0 + h
    t = [P(x, y, z1), P(x + w, y, z1), P(x + w, y + d, z1), P(x, y + d, z1)]
    rf = [P(x + w, y, z0), P(x + w, y + d, z0), P(x + w, y + d, z1), P(x + w, y, z1)]
    lf = [P(x, y + d, z0), P(x + w, y + d, z0), P(x + w, y + d, z1), P(x, y + d, z1)]
    add(f'<polygon points="{pts(*rf)}" fill="{right}"/>')
    add(f'<polygon points="{pts(*lf)}" fill="{left}"/>')
    if floors:
        step = h / floors
        for i in range(1, floors):
            zz = z0 + i * step
            a, b, c2 = P(x, y + d, zz), P(x + w, y + d, zz), P(x + w, y, zz)
            add(f'<polyline points="{pts(a, b, c2)}" fill="none" stroke="#ffffff" stroke-opacity=".55" stroke-width=".8"/>')
    add(f'<polygon points="{pts(*t)}" fill="{top}"/>')
    if edge:
        add(f'<polyline points="{pts(t[3], t[0], t[1])}" fill="none" stroke="#fff" stroke-opacity=".9" stroke-width="1"/>')
        add(f'<polyline points="{pts(P(x, y + d, z1), P(x + w, y + d, z1), P(x + w, y, z1))}" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width=".8"/>')
        add(f'<line x1="{P(x+w,y+d,z0)[0]:.1f}" y1="{P(x+w,y+d,z0)[1]:.1f}" x2="{P(x+w,y+d,z1)[0]:.1f}" y2="{P(x+w,y+d,z1)[1]:.1f}" stroke="#fff" stroke-opacity=".45" stroke-width=".8"/>')
    return t

defs = '''<defs>
  <linearGradient id="gTop" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fbfbfb"/><stop offset="1" stop-color="#ececec"/></linearGradient>
  <linearGradient id="gLeft" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e9e9e9"/><stop offset="1" stop-color="#d3d3d3"/></linearGradient>
  <linearGradient id="gRight" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#cfcfcf"/><stop offset="1" stop-color="#b7b7b7"/></linearGradient>
  <linearGradient id="gPlatTop" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f4f4f4"/><stop offset="1" stop-color="#e2e2e2"/></linearGradient>
  <linearGradient id="gPlatL" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d8d8d8"/><stop offset="1" stop-color="#c9c9c9"/></linearGradient>
  <linearGradient id="gPlatR" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c4c4c4"/><stop offset="1" stop-color="#b3b3b3"/></linearGradient>
  <linearGradient id="gCoral" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ff7a6b"/><stop offset="1" stop-color="#ef4b3f"/></linearGradient>
  <linearGradient id="gCoralFace" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f6645a"/><stop offset="1" stop-color="#e2443a"/></linearGradient>
  <linearGradient id="gCoralSide" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d8473d"/><stop offset="1" stop-color="#c23b33"/></linearGradient>
  <linearGradient id="gGlow" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#ffb3a9"/><stop offset="1" stop-color="#f2574a"/></linearGradient>
  <linearGradient id="gBoxTop" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#f0f0f0"/></linearGradient>
  <filter id="fBlur" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="9"/></filter>
  <filter id="fSoft" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="3"/></filter>
</defs>'''

# ground shadow
# soft contact shadow: the platform's footprint, pushed down and blurred
foot = [P(0, 0, -0.7), P(14, 0, -0.7), P(14, 10, -0.7), P(0, 10, -0.7)]
add(f'<polygon points="{pts(*[(a + 6, b + 26) for a, b in foot])}" fill="#6b4642" opacity=".22" filter="url(#fBlur)"/>')
# platform
box(0, 0, 14, 10, 0.7, z0=-0.7, top='url(#gPlatTop)', left='url(#gPlatL)', right='url(#gPlatR)')
# inset grid on platform top (subtle tiles)
for i in range(1, 14):
    a, b = P(i, 0, 0), P(i, 10, 0)
    add(f'<line x1="{a[0]:.1f}" y1="{a[1]:.1f}" x2="{b[0]:.1f}" y2="{b[1]:.1f}" stroke="#ffffff" stroke-opacity=".5" stroke-width=".6"/>')
for j in range(1, 10):
    a, b = P(0, j, 0), P(14, j, 0)
    add(f'<line x1="{a[0]:.1f}" y1="{a[1]:.1f}" x2="{b[0]:.1f}" y2="{b[1]:.1f}" stroke="#ffffff" stroke-opacity=".5" stroke-width=".6"/>')

# route (drawn on the platform before objects)
r0, r1, r2 = P(3.4, 7.6, 0), P(6.8, 9.2, 0), P(10.2, 8.2, 0)
add(f'<path d="M{r0[0]:.1f},{r0[1]:.1f} Q{r1[0]:.1f},{r1[1]:.1f} {r2[0]:.1f},{r2[1]:.1f}" fill="none" stroke="#ef4b3f" stroke-width="2.2" stroke-dasharray="6 6" stroke-linecap="round" opacity=".85"/>')
for p in (r0, r2):
    add(f'<ellipse cx="{p[0]:.1f}" cy="{p[1]:.1f}" rx="7" ry="3.6" fill="#ef4b3f" opacity=".9"/>')

# growth towers (back row), tallest gets the coral 'balcony' strip
towers = [(1.0, 1.4, 2.4), (3.3, 1.4, 3.6), (5.6, 1.4, 5.0), (7.9, 1.4, 6.6), (10.2, 1.4, 8.8)]
tops = []
for k, (x, y, h) in enumerate(towers):
    t = box(x, y, 1.8, 1.8, h, floors=int(round(h / 0.75)))
    tops.append((x + 0.9, y + 0.9, h))
    if k == len(towers) - 1:
        # coral balconies on the +y face, like the reference building's accent strip
        n = int(h / 0.75)
        for i in range(1, n):
            z = i * (h / n)
            a = P(x + 0.55, y + 1.8, z); b = P(x + 1.25, y + 1.8, z)
            c2 = P(x + 1.25, y + 1.8, z + 0.28); d2 = P(x + 0.55, y + 1.8, z + 0.28)
            add(f'<polygon points="{pts(a, b, c2, d2)}" fill="url(#gGlow)" opacity=".95"/>')
        # coral strip on the +x face too (side of the tower)
        for i in range(1, n):
            z = i * (h / n)
            a = P(x + 1.8, y + 0.6, z); b = P(x + 1.8, y + 1.2, z)
            c2 = P(x + 1.8, y + 1.2, z + 0.28); d2 = P(x + 1.8, y + 0.6, z + 0.28)
            add(f'<polygon points="{pts(a, b, c2, d2)}" fill="#d9473d" opacity=".75"/>')

# trend line over the towers
pts_line = [P(x, y, h + 1.0) for x, y, h in tops]
d = 'M' + ' L'.join(f'{a:.1f},{b:.1f}' for a, b in pts_line)
add(f'<path d="{d}" fill="none" stroke="#ef4b3f" stroke-width="7" stroke-linecap="round" stroke-linejoin="round" opacity=".14" filter="url(#fSoft)"/>')
add(f'<path d="{d}" fill="none" stroke="url(#gCoral)" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>')
for a, b in pts_line[:-1]:
    add(f'<circle cx="{a:.1f}" cy="{b:.1f}" r="5" fill="#fff" stroke="#ef4b3f" stroke-width="2.4"/>')
# arrow head at the last point
(ax, ay), (bx, by) = pts_line[-2], pts_line[-1]
ang = math.atan2(by - ay, bx - ax)
L = 15
h1 = (bx + L * math.cos(ang + math.radians(150)), by + L * math.sin(ang + math.radians(150)))
h2 = (bx + L * math.cos(ang - math.radians(150)), by + L * math.sin(ang - math.radians(150)))
add(f'<polygon points="{pts((bx + 4*math.cos(ang), by + 4*math.sin(ang)), h1, h2)}" fill="#ef4b3f"/>')

# parcels (front right): white boxes with coral tape
def parcel(x, y, w, d, h, z0=0.0):
    box(x, y, w, d, h, z0=z0, top='url(#gBoxTop)')
    z1 = z0 + h
    tx = x + w * 0.42
    a, b, c2, d2 = P(tx, y, z1), P(tx + w * 0.16, y, z1), P(tx + w * 0.16, y + d, z1), P(tx, y + d, z1)
    add(f'<polygon points="{pts(a, b, c2, d2)}" fill="url(#gCoral)"/>')
    a, b, c2, d2 = P(tx, y + d, z1), P(tx + w * 0.16, y + d, z1), P(tx + w * 0.16, y + d, z1 - h * 0.55), P(tx, y + d, z1 - h * 0.55)
    add(f'<polygon points="{pts(a, b, c2, d2)}" fill="url(#gCoralFace)"/>')
parcel(10.0, 6.2, 2.0, 2.0, 1.5)
parcel(12.2, 6.6, 1.5, 1.5, 1.1)
parcel(10.3, 6.5, 1.4, 1.4, 1.0, z0=1.5)

# map pin floating above the start of the route
px, py = P(3.4, 7.6, 3.0)
sx, sy = P(3.4, 7.6, 0)
add(f'<ellipse cx="{sx:.1f}" cy="{sy:.1f}" rx="16" ry="7" fill="#7a3d38" opacity=".18" filter="url(#fSoft)"/>')
R = 22
add(f'<path d="M{px:.1f},{py+R*2.05:.1f} C{px-R*0.35:.1f},{py+R*1.35:.1f} {px-R:.1f},{py+R*0.75:.1f} {px-R:.1f},{py:.1f} '
    f'A{R},{R} 0 1,1 {px+R:.1f},{py:.1f} C{px+R:.1f},{py+R*0.75:.1f} {px+R*0.35:.1f},{py+R*1.35:.1f} {px:.1f},{py+R*2.05:.1f} Z" fill="url(#gCoral)"/>')
add(f'<circle cx="{px:.1f}" cy="{py:.1f}" r="{R*0.46:.1f}" fill="#fff"/>')
add(f'<path d="M{px-5:.1f},{py+4:.1f} L{px+5:.1f},{py-5:.1f} M{px-1:.1f},{py-5:.1f} L{px+5:.1f},{py-5:.1f} L{px+5:.1f},{py+1:.1f}" fill="none" stroke="#ef4b3f" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>')

# bounding box -> viewBox
import re
nums = [tuple(map(float, m)) for m in re.findall(r'(-?\d+\.?\d*),(-?\d+\.?\d*)', ' '.join(out))]
xs = [a for a, _ in nums]; ys = [b for _, b in nums]
pad = 24
x0, y0, x1, y1 = min(xs) - pad, min(ys) - pad, max(xs) + pad, max(ys) + pad + 40
svg = (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{x0:.0f} {y0:.0f} {x1-x0:.0f} {y1-y0:.0f}" '
       f'role="img" aria-label="مركز مبيعات زاجل: نمو المبيعات والطرود ومسارات التوصيل">{defs}' + ''.join(out) + '</svg>')
path = pathlib.Path(__file__).resolve().parent.parent / 'src' / 'theme' / 'hero.svg'
path.write_text(svg, encoding='utf-8')
print('wrote', path, len(svg), 'bytes', f'viewBox {x1-x0:.0f}x{y1-y0:.0f}')
