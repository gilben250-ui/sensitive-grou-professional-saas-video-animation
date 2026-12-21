# Paints the VW Polo surface masks from the blueprint (ref/polo-blueprint.jpg) views, as projected RGBA textures:
#   R = glass, G = black trim, B = lamp, A = panel surface (dark lines = shut lines / creases, used as bump + groove shade)
# side: X 0..4000 mm (from the nose) x Z 0..1600 ; front/rear: Y -1000..1000 x Z 0..1600 ; top: X 0..4000 x Y -1000..1000
from PIL import Image, ImageDraw, ImageFilter
import os
os.chdir(os.path.dirname(os.path.abspath(__file__)))
SS = 2  # supersampling

# blueprint pixel -> mm
side = lambda px, py: ((px - 86) * 3.29, (572 - py) * 3.29)
front = lambda px, py: ((px - 333) * 3.317, (1138 - py) * 3.317)
rear = lambda px, py: ((px - 1026) * 3.317, (1138 - py) * 3.317)

class Mask:
    def __init__(self, name, u0, u1, v0, v1):  # u horizontal axis range (mm), v vertical axis range; image v grows downward
        self.name, self.u0, self.u1, self.v0, self.v1 = name, u0, u1, v0, v1
        self.w, self.h = int(u1 - u0) // 1 * SS // 1, int(v1 - v0) * SS
        self.ch = {k: Image.new('L', (self.w, self.h), 255 if k == 'A' else 0) for k in 'RGBA'}
        self.d = {k: ImageDraw.Draw(v) for k, v in self.ch.items()}
    def P(self, u, v): return ((u - self.u0) * SS, (self.v1 - v) * SS)
    def poly(self, k, pts, val=255, mirror=False):
        self.d[k].polygon([self.P(u, v) for u, v in pts], fill=val)
        if mirror: self.d[k].polygon([self.P(-u, v) for u, v in pts], fill=val)
    def line(self, pts, width=4, val=40, mirror=False):  # width in mm
        self.d['A'].line([self.P(u, v) for u, v in pts], fill=val, width=int(width * SS), joint='curve')
        if mirror: self.d['A'].line([self.P(-u, v) for u, v in pts], fill=val, width=int(width * SS), joint='curve')
    def ellipse(self, k, cu, cv, ru, rv, val=255, mirror=False):
        for s in ([1, -1] if mirror else [1]):
            a, b = self.P(s * cu - ru, cv + rv), self.P(s * cu + ru, cv - rv); self.d[k].ellipse([min(a[0], b[0]), min(a[1], b[1]), max(a[0], b[0]), max(a[1], b[1])], fill=val)
    def save(self, soft=None):
        A = self.ch['A']
        if soft: A = A.filter(ImageFilter.GaussianBlur(soft * SS))
        im = Image.merge('RGBA', (self.ch['R'], self.ch['G'], self.ch['B'], A)).resize((self.w // SS, self.h // SS), Image.LANCZOS)
        im.save(f'tex/polo_{self.name}.png')

S = lambda pts: [side(*p) for p in pts]
F = lambda pts: [front(*p) for p in pts]
Rr = lambda pts: [rear(*p) for p in pts]

# ---------------- side (X, Z)
m = Mask('side', 0, 4000, 0, 1600)
m.poly('R', S([(482, 292), (520, 250), (560, 207), (600, 182), (636, 170), (700, 162), (760, 160), (762, 168), (758, 270)]))   # front door glass
m.poly('R', S([(814, 268), (816, 158), (900, 160), (1000, 166), (1008, 260)]))                                                # rear door glass
m.poly('R', S([(1014, 170), (1050, 184), (1080, 205), (1096, 224), (1090, 237), (1048, 252), (1016, 259)]))                    # quarter glass
m.poly('R', S([(1168, 172), (1200, 202), (1228, 230), (1244, 252), (1236, 256), (1196, 240), (1170, 214)]))                    # hatch glass wrap
m.poly('G', S([(760, 158), (814, 156), (812, 270), (758, 272)]))                                                              # B-pillar
m.poly('G', S([(1006, 164), (1016, 166), (1014, 262), (1006, 262)]))                                                          # C divider
m.poly('G', S([(470, 296), (482, 286), (760, 268), (1010, 256), (1050, 254), (1050, 260), (760, 276), (484, 296)]))           # belt seal
m.poly('G', S([(476, 300), (548, 292), (548, 262), (520, 258), (492, 276)]))                                                  # mirror sail
m.poly('B', S([(97, 375), (100, 357), (150, 340), (230, 336), (228, 350), (215, 375), (175, 390), (110, 390)]))                # headlight
m.poly('B', S([(1188, 276), (1240, 268), (1250, 300), (1248, 334), (1214, 334), (1190, 290)]))                                  # tail light
m.poly('G', S([(92, 470), (100, 455), (175, 452), (178, 468), (100, 480)]))                                                   # front intake side
m.poly('G', S([(1258, 470), (1294, 455), (1294, 470), (1270, 490)]))                                                          # rear diffuser
for pts in [[(463, 292), (462, 400), (460, 488)], [(778, 268), (774, 380), (770, 488)],
            [(1042, 256), (1050, 300), (1060, 330), (1040, 365), (1008, 400), (992, 440), (986, 485)],
            [(460, 488), (770, 488), (986, 485)], [(232, 338), (236, 380), (226, 420), (238, 470), (250, 510)],
            [(1186, 276), (1205, 345), (1240, 360), (1268, 362)], [(98, 420), (180, 412), (238, 420)]]:
    m.line(S(pts), 4)
m.line(S([(232, 336), (410, 317), (800, 297), (1190, 277)]), 9, 170)   # shoulder crease (soft)
m.ellipse('A', *side(735, 325), 70, 14, 90); m.ellipse('A', *side(1000, 310), 70, 14, 90)  # handle recesses
m.save(soft=.8)

# ---------------- front (Y, Z)
m = Mask('front', -1000, 1000, 0, 1600)
m.poly('R', F([(135, 828), (531, 828), (505, 716), (165, 716)]))                                   # windscreen
m.poly('G', F([(130, 840), (536, 840), (531, 828), (135, 828)]))                                   # cowl
m.poly('B', F([(108, 900), (150, 896), (205, 912), (212, 945), (140, 952), (110, 936)]), mirror=False)
m.poly('B', [(-u, v) for u, v in F([(108, 900), (150, 896), (205, 912), (212, 945), (140, 952), (110, 936)])])
m.poly('G', F([(205, 912), (461, 912), (455, 942), (211, 942)]))                                   # upper grille
m.poly('G', F([(195, 1008), (471, 1008), (462, 1047), (204, 1047)]))                               # lower grille
m.poly('G', F([(112, 1005), (172, 1003), (172, 1033), (118, 1033)])); m.poly('G', [(-u, v) for u, v in F([(112, 1005), (172, 1003), (172, 1033), (118, 1033)])])
m.ellipse('B', *front(150, 1019), 40, 25, mirror=True)                                              # fog lamps
m.poly('G', F([(110, 1062), (556, 1062), (548, 1078), (118, 1078)]))                                # lip
m.line(F([(110, 895), (200, 900), (333, 905), (466, 900), (556, 895)]), 4)                         # hood front edge
m.line(F([(150, 885), (110, 880)]), 4); m.line(F([(516, 885), (556, 880)]), 4)
m.save(soft=.6)

# ---------------- rear (Y, Z)
m = Mask('rear', -1000, 1000, 0, 1600)
m.poly('R', Rr([(862, 815), (1190, 815), (1180, 740), (872, 740)]))                               # rear glass
m.poly('B', Rr([(793, 830), (862, 833), (866, 905), (800, 905), (793, 870)]))
m.poly('B', [(-u, v) for u, v in Rr([(793, 830), (862, 833), (866, 905), (800, 905), (793, 870)])])
m.poly('B', Rr([(966, 720), (1086, 720), (1086, 728), (966, 728)]))                               # third brake light
m.poly('G', Rr([(800, 1040), (1252, 1040), (1240, 1064), (812, 1064)]))                           # diffuser
m.line(Rr([(862, 830), (858, 905), (870, 940), (1182, 940), (1194, 905), (1190, 830)]), 4)        # tailgate shut line
m.line(Rr([(790, 1000), (1262, 1000)]), 3, 120)
m.save(soft=.6)

# ---------------- top (X, Y)  (plan view px: X = (px-68)*3.298, Y = (py-1525)*3.298)
m = Mask('top', 0, 4000, -1000, 1000)
m.poly('R', [(1140, -640), (1140, 640), (1745, 570), (1745, -570)])          # windscreen
m.poly('G', [(1090, -690), (1090, 690), (1140, 680), (1140, -680)])          # cowl
m.poly('R', [(3545, -520), (3545, 520), (3800, 540), (3800, -540)])          # rear glass
for s in (1, -1):
    m.line([(250, s * 560), (500, s * 650), (1090, s * 700)], 4)               # hood shut lines
m.line([(250, -560), (180, -300), (165, 0), (180, 300), (250, 560)], 4)
m.line([(3810, -560), (3810, 560)], 4)                                        # tailgate top
m.save(soft=.6)
print('masks ok')
