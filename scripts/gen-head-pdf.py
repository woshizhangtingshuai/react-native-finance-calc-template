import os, re
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import ParagraphStyle
from reportlab.lib.enums import TA_CENTER
from reportlab.lib.colors import HexColor
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Preformatted, Table, TableStyle
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.lib.units import mm

for fp in ['C:/Windows/Fonts/msyh.ttc','C:/Windows/Fonts/simhei.ttf']:
    if os.path.exists(fp): pdfmetrics.registerFont(TTFont('CJK',fp)); break

W,H = A4
dark = HexColor('#1a1a2e'); blue = HexColor('#2c3e50'); gold = HexColor('#d4a853')
grey = HexColor('#777'); green = HexColor('#27ae60'); red = HexColor('#e74c3c')

styles = {
    'title': ParagraphStyle('T',fontName='CJK',fontSize=24,leading=34,spaceAfter=12,textColor=dark,alignment=TA_CENTER),
    'subtitle': ParagraphStyle('ST',fontName='CJK',fontSize=10,leading=14,textColor=grey,alignment=TA_CENTER),
    'h1': ParagraphStyle('H1',fontName='CJK',fontSize=16,leading=22,spaceBefore=20,spaceAfter=8,textColor=blue),
    'h2': ParagraphStyle('H2',fontName='CJK',fontSize=13,leading=18,spaceBefore=12,spaceAfter=6,textColor=HexColor('#34495e')),
    'body': ParagraphStyle('B',fontName='CJK',fontSize=10,leading=16,spaceAfter=4),
    'code': ParagraphStyle('C',fontName='CJK',fontSize=9,leading=14,leftIndent=12,backColor=HexColor('#f5f5f5'),borderPadding=6),
    'quote': ParagraphStyle('Q',fontName='CJK',fontSize=11,leading=17,leftIndent=16,textColor=HexColor('#555'),spaceBefore=10,spaceAfter=10),
    'bold': ParagraphStyle('BD',fontName='CJK',fontSize=10,leading=16,spaceAfter=4),
    'note': ParagraphStyle('N',fontName='CJK',fontSize=9.5,leading=14,leftIndent=16,spaceAfter=2,textColor=HexColor('#555')),
    'th': ParagraphStyle('TH',fontName='CJK',fontSize=9,leading=13,textColor=HexColor('#fff')),
    'tb': ParagraphStyle('TB',fontName='CJK',fontSize=9,leading=13),
}

def esc(s): return s.replace('&','&amp;').replace('<','&lt;').replace('>','&gt;')

src = r'C:\Users\张廷帅\Desktop\App头部攻略.md'
dst = r'C:\Users\张廷帅\Desktop\App头部攻略.pdf'

with open(src,'r',encoding='utf-8') as f: content = f.read()

story = [Spacer(1,25*mm), Paragraph('App 头部攻略',styles['title']),
         Paragraph('从上线到类目前五 · 独立开发者实战手册',styles['subtitle']), Spacer(1,18)]

in_code = False; buf = []
for line in content.split('\n'):
    s = line.rstrip()
    if s.strip().startswith('```'):
        if in_code:
            if buf: story.append(Preformatted('\n'.join(buf),styles['code'])); buf=[]
        in_code = not in_code; continue
    if in_code: buf.append(s); continue

    if not s: story.append(Spacer(1,3)); continue

    if s.startswith('# ') and not s.startswith('## '): story.append(Paragraph(esc(s[2:]),styles['h1']))
    elif s.startswith('## '): story.append(Paragraph(esc(s[3:]),styles['h2']))
    elif s.startswith('### '): story.append(Paragraph(f'<b>{esc(s[4:])}</b>',styles['bold']))
    elif s.startswith('> '): story.append(Paragraph(esc(s[2:]),styles['quote']))
    elif s.startswith('- '):
        t = re.sub(r'\*\*(.+?)\*\*',r'<b>\1</b>',s[2:])
        story.append(Paragraph(f'• {esc(t)}',styles['body']))
    elif re.match(r'^\d+\.\s',s):
        t = re.sub(r'\*\*(.+?)\*\*',r'<b>\1</b>',s)
        story.append(Paragraph(esc(t),styles['body']))
    elif s.startswith('**') and s.endswith('**') and len(s)<80:
        story.append(Paragraph(f'<b>{esc(s[2:-2])}</b>',styles['bold']))
    elif s.startswith('```'):
        t = re.sub(r'\*\*(.+?)\*\*',r'<b>\1</b>',s)
        story.append(Paragraph(esc(t),styles['body']))
    else:
        t = re.sub(r'\*\*(.+?)\*\*',r'<b>\1</b>',s)
        story.append(Paragraph(esc(t),styles['body']))

doc = SimpleDocTemplate(dst,pagesize=A4,leftMargin=20*mm,rightMargin=20*mm,topMargin=15*mm,bottomMargin=15*mm,title='App头部攻略')
doc.build(story)
print('Done')
