import os, re
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import ParagraphStyle
from reportlab.lib.enums import TA_CENTER
from reportlab.lib.colors import HexColor
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Preformatted
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.lib.units import mm

for fp in ['C:/Windows/Fonts/msyh.ttc', 'C:/Windows/Fonts/simhei.ttf']:
    if os.path.exists(fp):
        pdfmetrics.registerFont(TTFont('CJK', fp))
        break

dark = HexColor('#1a1a2e')
blue = HexColor('#2c3e50')

styles = {
    'title': ParagraphStyle('T', fontName='CJK', fontSize=22, leading=30, spaceAfter=16, textColor=dark, alignment=TA_CENTER),
    'h1': ParagraphStyle('H1', fontName='CJK', fontSize=16, leading=22, spaceBefore=16, spaceAfter=8, textColor=blue),
    'h2': ParagraphStyle('H2', fontName='CJK', fontSize=13, leading=18, spaceBefore=10, spaceAfter=6, textColor=blue),
    'body': ParagraphStyle('B', fontName='CJK', fontSize=10, leading=15, spaceAfter=3),
    'code': ParagraphStyle('C', fontName='CJK', fontSize=8, leading=12, leftIndent=10, backColor=HexColor('#f5f5f5'), borderPadding=5),
    'note': ParagraphStyle('N', fontName='CJK', fontSize=9.5, leading=14, leftIndent=16, spaceAfter=2, textColor=HexColor('#555')),
}

def esc(s):
    return s.replace('&','&amp;').replace('<','&lt;').replace('>','&gt;')

def parse(text):
    story = []
    in_code = False
    buf = []
    for line in text.split('\n'):
        s = line.rstrip()
        if s.strip().startswith('```'):
            if in_code:
                if buf: story.append(Preformatted('\n'.join(buf), styles['code'])); buf = []
                in_code = False; continue
            else: in_code = True; continue
        if in_code: buf.append(s); continue
        if not s: story.append(Spacer(1, 3)); continue
        if s.startswith('# ') and not s.startswith('## '): story.append(Paragraph(esc(s[2:]), styles['h1']))
        elif s.startswith('## '): story.append(Paragraph(esc(s[3:]), styles['h2']))
        elif s.startswith('**') and s.endswith('**') and len(s) < 80: story.append(Paragraph(f'<b>{esc(s[2:-2])}</b>', styles['h2']))
        else:
            t = re.sub(r'\*\*(.+?)\*\*', r'<b>\1</b>', s)
            t = re.sub(r'`(.+?)`', r'<font color="#c7254e">\1</font>', t)
            story.append(Paragraph(esc(t), styles['note'] if (s.startswith('- ') or re.match(r'^\d+', s)) else styles['body']))
    return story

src = r'C:\Users\张廷帅\Desktop\Python选择判断题-加练.md'
dst = r'C:\Users\张廷帅\Desktop\Python选择判断题-加练.pdf'
with open(src, 'r', encoding='utf-8') as f:
    story = parse(f.read())
doc = SimpleDocTemplate(dst, pagesize=A4, leftMargin=18*mm, rightMargin=18*mm, topMargin=15*mm, bottomMargin=15*mm)
doc.build(story)
print('Done')
