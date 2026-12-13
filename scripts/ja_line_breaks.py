"""Usage: pip install budoux && python3 scripts/ja_line_breaks.py  (safe to re-run)

Insert <wbr> at BudouX phrase boundaries in short Japanese text (headings, labels).

BudouX runs on the element's plain text, so inline tags (highlights, links) don't create
false break points. <wbr> leaves the text itself unchanged for search and AI crawlers.
"""
import glob
import html
import re

import budoux

import os
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '')
parser = budoux.load_default_japanese_parser()

# (tag, required class or None)
TARGETS = [('h1', None), ('h2', None), ('h3', None), ('p', 'lead'), ('p', 'fix__problem'),
           ('p', 'eyebrow'), ('p', 'hero-note'), ('strong', None)]
TAG_RE = re.compile(r'<[^>]+>|&[#\w]+;|.', re.S)


def add_breaks(inner):
    if '<wbr>' in inner:
        return inner
    tokens = TAG_RE.findall(inner)
    text = ''.join(html.unescape(t) for t in tokens if not t.startswith('<'))
    if not re.search(r'[぀-ヿ一-鿿]', text):
        return inner
    cuts, n = set(), 0
    for phrase in parser.parse(text)[:-1]:
        n += len(phrase)
        cuts.add(n)
    out, pos = [], 0
    for t in tokens:
        if t.startswith('<'):
            out.append(t)
            continue
        if pos in cuts and pos > 0:
            out.append('<wbr>')
        out.append(t)
        pos += len(html.unescape(t))
    return ''.join(out)


def add_class(open_tag):
    if 'class="' in open_tag:
        return re.sub(r'class="([^"]*)"', lambda m: f'class="{m.group(1)} bx"', open_tag, count=1)
    return open_tag[:-1] + ' class="bx">'


total = 0
for f in sorted(glob.glob(R + 'ja/**/index.html', recursive=True)):
    s = open(f).read()
    head_end = s.index('</head>')
    head, body = s[:head_end], s[head_end:]
    count = [0]
    for tag, cls in TARGETS:
        cls_re = rf'[^>]*class="[^"]*\b{cls}\b[^"]*"' if cls else r''
        pat = re.compile(rf'(<{tag}\b{cls_re}[^>]*>)(.*?)(</{tag}>)', re.S)

        def repl(m):
            inner = m.group(2)
            if '<svg' in inner or ' bx' in m.group(1) or 'class="bx"' in m.group(1):
                return m.group(0)
            new = add_breaks(inner)
            if new == inner:
                return m.group(0)
            count[0] += 1
            return add_class(m.group(1)) + new + m.group(3)
        body = pat.sub(repl, body)
    open(f, 'w').write(head + body)
    total += count[0]
    print(f.replace(R, ''), count[0])
print('elements', total)
