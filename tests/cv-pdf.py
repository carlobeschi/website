"""Render two A4 pages from the semantic blocks of cv.html."""
import sys
from pathlib import Path
from html import escape
from html.parser import HTMLParser
from urllib.parse import urljoin

sys.path.insert(0, str(Path('.cv-libs').resolve()))
import reportlab
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import ParagraphStyle
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.pdfgen.canvas import Canvas
from reportlab.platypus import Paragraph

fonts = Path(reportlab.__file__).parent / 'fonts'
pdfmetrics.registerFont(TTFont('VeraBold', str(fonts/'VeraBd.ttf')))
base = 'https://carlobeschi.com/'
root = Path(sys.argv[1])
ink, navy, muted, accent = '#223040', '#183650', '#485F74', '#195778'

def link(href, label):
    target = escape(urljoin(base + 'cv.html', href))
    return f'<a href="{target}" color="{accent}">{label}</a>'

class CV(HTMLParser):
    active = False
    kind = None
    email = False

    def __init__(self):
        super().__init__()
        self.pages = [[], []]
        self.page = 0

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if tag == 'main':
            self.active = True
        if tag == 'footer':
            self.active = False
        if not self.active:
            return
        if tag == 'section' and attrs.get('id') == 'humans-and-ai':
            self.page = 1
        if tag in ('h1','h2','h3','p','li','address'):
            self.kind = attrs.get('class', tag)
            self.parts = []
        elif tag == 'a':
            if self.kind == 'address':
                self.parts.append('   /   ')
            self.email = 'data-email' in attrs
            if not self.email:
                self.parts.append(link(attrs['href'], '').removesuffix('</a>'))
        elif tag == 'br':
            self.parts.append(' · ')
        elif tag not in ('div','section','img','span','i','ul','main'):
            raise ValueError(f'Unrecognised CV markup: {tag}')

    def handle_data(self, data):
        if not self.active or not data.strip():
            return
        if not self.kind:
            raise ValueError(f'Unmapped CV text: {data}')
        if self.email:
            addr = data.strip().replace(' at ', '@')
            self.parts.append(link('mailto:' + addr, escape(addr)))
        else:
            self.parts.append(escape(data.replace(' ↗','').replace(' →','')))

    def handle_endtag(self, tag):
        if not self.active:
            return
        if tag == 'a':
            if not self.email:
                self.parts.append('</a>')
            self.email = False
        if tag in ('h1','h2','h3','p','li','address'):
            if tag == 'address':
                self.parts.append('   /   ' + link(base,'carlobeschi.com'))
            blocks = self.pages[self.page]
            text = ''.join(self.parts)
            if self.kind == 'role':
                kind, heading = blocks.pop()
                assert kind == 'h2'
                text = heading + f' <font name="Helvetica" size="11" color="{muted}"> / {text}</font>'
                self.kind = kind
            blocks.append((self.kind,text))
            self.kind = None

cv = CV()
cv.feed((root/'cv.html').read_text(encoding='utf-8'))
pdf = Canvas(str(root/'Carlo-Beschi-CV.pdf'), pagesize=A4, invariant=True)
pdf.setTitle('Carlo Beschi — CV')
pdf.setAuthor('Carlo Beschi')
width, height = A4
margin = 43

def layout(blocks, size, spacing):
    styles = {
        'h1': ('VeraBold', 24, navy, 0),
        'focus': ('VeraBold', 11.5, navy, 1),
        'address': ('Helvetica', 9.5, muted, 2),
        'lead': ('Helvetica', size, ink, 10),
        'summary': ('Helvetica', size, ink, 5),
        'tinker': ('Helvetica-Oblique', size, ink, 5),
        'h2': ('VeraBold', 13, navy, 10),
        'h3': ('VeraBold', 11, navy, 8),
        'meta': ('Helvetica', 9.5, muted, 1),
        'p': ('Helvetica', size, ink, 4),
        'li': ('Helvetica', size, ink, 3),
    }
    rows = []
    y = height - margin
    for kind, text in blocks:
        font, points, color, gap = styles[kind]
        para = Paragraph(text, ParagraphStyle(kind, fontName=font, fontSize=points,
                         leading=points*(1.19 + spacing*0.18), textColor=color))
        if rows:
            y -= gap*(1 + spacing)
        y -= para.wrap(width-2*margin,height)[1]
        rows.append((para,y))
    return rows

if not all(cv.pages):
    raise ValueError('Review CV page break')
for size in (11,10.75,10.5,10.25,10,9.75,9.5):
    if all(layout(blocks,size,0)[-1][1] >= 56 for blocks in cv.pages):
        break
else:
    raise ValueError('CV no longer fits two pages. Review print layout.')

for number, blocks in enumerate(cv.pages, 1):
    for step in range(10,-1,-1):
        rows = layout(blocks,size,step/10)
        if rows[-1][1] >= 56:
            break
    print(f'CV page {number}: {size} pt, bottom margin {rows[-1][1]:.1f} pt')
    for para,y in rows:
        para.drawOn(pdf,margin,y)
    pdf.setStrokeColor('#BACAD6')
    pdf.setLineWidth(0.5)
    pdf.line(margin,39,width-margin,39)
    pdf.setFillColor(muted)
    pdf.setFont('Helvetica',9)
    pdf.drawString(margin,25,'Carlo Beschi   /   carlobeschi.com')
    pdf.linkURL(base, (margin, 22, margin+135, 36), relative=0)
    pdf.drawRightString(width-margin,25,f'{number} / 2')
    pdf.showPage()
pdf.save()
