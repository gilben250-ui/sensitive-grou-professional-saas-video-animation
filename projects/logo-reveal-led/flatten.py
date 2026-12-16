# Flatten the logo SVG (pdftocairo output) into one path per glyph/mark, in logo order.
import re, json, sys
s = open(sys.argv[1] if len(sys.argv) > 1 else 'logo_src.svg').read()
glyph = {m.group(1): m.group(2) for m in re.finditer(r'<g id="(glyph-[\d-]+)">\s*<path[^>]*?d="([^"]+)"', s)}
items = []
mark = re.search(r'<path fill-rule="nonzero" fill="[^"]+" fill-opacity="1" d="([^"]+)"/>', s)
items.append({'kind': 'mark', 'd': mark.group(1), 'x': 0, 'y': 0, 'line': -1})
body = s[s.index('</defs>'):]
for g in re.finditer(r'<g fill="rgb\(([^)]+)\)"[^>]*>(.*?)</g>', body, re.S):
    col = [float(v.strip().rstrip('%')) / 100 for v in g.group(1).split(',')]
    for u in re.finditer(r'<use xlink:href="#([^"]+)" x="([\d.]+)" y="([\d.]+)"/>', g.group(2)):
        y = float(u.group(3))
        items.append({'kind': 'letter', 'd': glyph[u.group(1)], 'x': float(u.group(2)), 'y': y, 'line': 0 if y < 300 else 1, 'teal': col[1] > .5})
items[1:] = sorted(items[1:], key=lambda i: (i['line'], i['x']))
json.dump(items, open('logo_paths.json', 'w'))
print(len(items), 'items;', sum(i['line'] == 0 for i in items), 'top,', sum(i['line'] == 1 for i in items), 'bottom')
