import sys, os, re
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import ParagraphStyle
from reportlab.lib.enums import TA_CENTER, TA_LEFT
from reportlab.lib.colors import HexColor
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle, PageBreak
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.lib.units import mm

# Register Chinese font
for fp in ["C:/Windows/Fonts/msyh.ttc", "C:/Windows/Fonts/simhei.ttf"]:
    if os.path.exists(fp):
        pdfmetrics.registerFont(TTFont('CJK', fp))
        print(f"Font: {fp}")
        break

W, H = A4
dark = HexColor('#1a1a2e')
gold = HexColor('#d4a853')
green = HexColor('#2ecc71')
blue = HexColor('#3498db')
white = HexColor('#ffffff')
grey = HexColor('#cccccc')
light_bg = HexColor('#f8f9fa')

styles = {
    'title': ParagraphStyle('T', fontName='CJK', fontSize=28, leading=38, spaceAfter=6, textColor=white, alignment=TA_CENTER),
    'subtitle': ParagraphStyle('S', fontName='CJK', fontSize=11, leading=16, spaceAfter=20, textColor=grey, alignment=TA_CENTER),
    'phase': ParagraphStyle('PH', fontName='CJK', fontSize=18, leading=26, spaceBefore=24, spaceAfter=12, textColor=gold),
    'level_name': ParagraphStyle('LN', fontName='CJK', fontSize=14, leading=20, spaceBefore=14, spaceAfter=2, textColor=HexColor('#2c3e50')),
    'level_desc': ParagraphStyle('LD', fontName='CJK', fontSize=10, leading=15, spaceAfter=2, textColor=HexColor('#555555'), leftIndent=12),
    'victory': ParagraphStyle('V', fontName='CJK', fontSize=11, leading=16, spaceBefore=4, spaceAfter=4, textColor=green, leftIndent=12),
    'quote': ParagraphStyle('Q', fontName='CJK', fontSize=11, leading=18, spaceBefore=30, textColor=HexColor('#888888'), alignment=TA_CENTER),
    'progress': ParagraphStyle('PR', fontName='CJK', fontSize=10, leading=14, textColor=HexColor('#333')),
}

def esc(s):
    return s.replace('&','&amp;').replace('<','&lt;').replace('>','&gt;').replace('"','&quot;')

md_path = r"C:\Users\张廷帅\Desktop\人生游戏闯关项目.md"
pdf_path = r"C:\Users\张廷帅\Desktop\人生游戏闯关项目.pdf"

with open(md_path, 'r', encoding='utf-8') as f:
    content = f.read()

story = []
lines = content.split('\n')
in_table = False
table_data = []

# Cover block
story.append(Spacer(1, 40*mm))
story.append(Paragraph('🎮 人生游戏闯关项目', styles['title']))
story.append(Paragraph('13 关 · 从 ¥100/月 到 ¥8,000,000/月', styles['subtitle']))
story.append(Spacer(1, 15*mm))

for line in lines:
    text = line.strip()
    if not text:
        if in_table and table_data:
            t = Table(table_data)
            t.setStyle(TableStyle([
                ('BACKGROUND', (0, 0), (-1, 0), dark),
                ('TEXTCOLOR', (0, 0), (-1, 0), white),
                ('BACKGROUND', (0, 1), (-1, -1), light_bg),
                ('GRID', (0, 0), (-1, -1), 0.5, HexColor('#dee2e6')),
                ('FONTNAME', (0, 0), (-1, -1), 'CJK'),
                ('FONTSIZE', (0, 0), (-1, -1), 9),
                ('VALIGN', (0, 0), (-1, -1), 'MIDDLE'),
                ('TOPPADDING', (0, 0), (-1, -1), 6),
                ('BOTTOMPADDING', (0, 0), (-1, -1), 6),
                ('LEFTPADDING', (0, 0), (-1, -1), 8),
                ('RIGHTPADDING', (0, 0), (-1, -1), 8),
            ]))
            story.append(t)
            story.append(Spacer(1, 6))
            table_data = []
        in_table = False
        continue

    if text.startswith('# ') and not text.startswith('## '):
        continue
    elif text.startswith('## ') and '阶段' in text:
        story.append(Paragraph(f'—— {esc(text[3:])} ——', styles['phase']))
    elif text.startswith('### 第'):
        story.append(Paragraph(text[4:], styles['level_name']))
    elif text.startswith('> ') and '阶段性胜利' in text:
        story.append(Paragraph('⚡ ' + esc(text[2:]), styles['victory']))
    elif text.startswith('> ') and '终极胜利' in text:
        story.append(Paragraph('👑 ' + esc(text[2:]), styles['victory']))
    elif text.startswith('> ') and '玩家' in text:
        story.append(Paragraph(esc(text[2:]), styles['subtitle']))
    elif text.startswith('> ') and '起始' in text or '核心策略' in text or '终极目标' in text:
        pass
    elif text.startswith('> ') and '「' in text:
        pass
    elif text.startswith('> '):
        story.append(Paragraph(esc(text[2:]), styles['level_desc']))
    elif '|' in text and text.startswith('|'):
        if not in_table:
            in_table = True
            table_data = []
        if re.match(r'^\|[\s\-:|]+\|$', text):
            continue
        cells = [c.strip() for c in text.strip().split('|')[1:-1]]
        table_data.append([Paragraph(esc(c), styles['progress']) for c in cells])
    elif text.startswith('---'):
        continue
    elif text.startswith('🏆') or text.startswith('🥈') or text.startswith('🥇') or text.startswith('👑'):
        pass  # phase title already handled
    else:
        t = esc(text)
        t = re.sub(r'\*\*(.+?)\*\*', r'<b>\1</b>', t)
        story.append(Paragraph(t, styles['level_desc']))

# End
story.append(Spacer(1, 20))
story.append(Paragraph('「我要与天斗，与地斗，与人斗，与社会斗，与地球斗，与全宇宙斗。」', styles['quote']))
story.append(Paragraph('—— 张廷帅，2026 年 6 月 28 日', styles['subtitle']))

doc = SimpleDocTemplate(pdf_path, pagesize=A4,
                        leftMargin=20*mm, rightMargin=20*mm,
                        topMargin=15*mm, bottomMargin=15*mm,
                        title='人生游戏闯关项目')
doc.build(story)
print(f"PDF saved: {pdf_path}")
