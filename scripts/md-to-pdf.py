"""
将 Markdown 文件转换为 PDF，支持中文、代码块、表格
用法: python scripts/md-to-pdf.py
"""
import os, re, sys

from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.enums import TA_LEFT, TA_CENTER
from reportlab.lib.colors import HexColor
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, PageBreak, Table, TableStyle, Preformatted
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.lib.units import mm

# ─── 注册中文字体 ───
FONT_PATHS = [
    "C:/Windows/Fonts/msyh.ttc",       # 微软雅黑
    "C:/Windows/Fonts/simhei.ttf",     # 黑体
    "C:/Windows/Fonts/simsun.ttc",     # 宋体
    "C:/Windows/Fonts/simkai.ttf",     # 楷体
]
font_name = None
for fp in FONT_PATHS:
    if os.path.exists(fp):
        try:
            pdfmetrics.registerFont(TTFont('CJK', fp))
            pdfmetrics.registerFont(TTFont('CJKBold', fp))  # same font for bold
            font_name = 'CJK'
            print(f"Using font: {fp}")
            break
        except Exception as e:
            print(f"Failed to register {fp}: {e}")
            continue

if not font_name:
    print("ERROR: No Chinese font found!")
    sys.exit(1)

# ─── 样式 ───
W, H = A4

styles = {
    'title': ParagraphStyle('Title', fontName='CJK', fontSize=24, leading=32, spaceAfter=16, textColor=HexColor('#1a1a2e'), alignment=TA_CENTER),
    'h1': ParagraphStyle('H1', fontName='CJK', fontSize=18, leading=24, spaceBefore=20, spaceAfter=10, textColor=HexColor('#0F2027')),
    'h2': ParagraphStyle('H2', fontName='CJK', fontSize=15, leading=20, spaceBefore=16, spaceAfter=8, textColor=HexColor('#203A43')),
    'h3': ParagraphStyle('H3', fontName='CJK', fontSize=13, leading=18, spaceBefore=12, spaceAfter=6, textColor=HexColor('#2C5364')),
    'body': ParagraphStyle('Body', fontName='CJK', fontSize=10, leading=16, spaceAfter=4),
    'code': ParagraphStyle('Code', fontName='CJK', fontSize=8.5, leading=13, spaceAfter=8, leftIndent=12, backColor=HexColor('#f0f0f0'), borderWidth=0.5, borderColor=HexColor('#ddd'), borderPadding=6),
    'note': ParagraphStyle('Note', fontName='CJK', fontSize=10, leading=15, spaceAfter=4, leftIndent=20, textColor=HexColor('#333333')),
    'small': ParagraphStyle('Small', fontName='CJK', fontSize=8, leading=12, textColor=HexColor('#888888')),
}

def escape_xml(text):
    return text.replace('&', '&amp;').replace('<', '&lt;').replace('>', '&gt;').replace('"', '&quot;')

def parse_md(content):
    """简单 Markdown 解析器"""
    story = []
    lines = content.split('\n')
    i = 0
    in_code = False
    code_lines = []
    in_table = False
    table_rows = []

    while i < len(lines):
        line = lines[i]

        # Code block
        if line.strip().startswith('```'):
            if in_code:
                # End code block
                if code_lines:
                    code_text = '\n'.join(code_lines)
                    story.append(Preformatted(code_text, styles['code']))
                    code_lines = []
                in_code = False
                i += 1
                continue
            else:
                in_code = True
                i += 1
                continue

        if in_code:
            code_lines.append(line)
            i += 1
            continue

        # Table
        if '|' in line and line.strip().startswith('|'):
            if not in_table:
                in_table = True
                table_rows = []
            # Skip separator rows
            if re.match(r'^\|[\s\-:|]+\|$', line.strip()):
                i += 1
                continue
            cells = [c.strip() for c in line.strip().split('|')[1:-1]]
            table_rows.append(cells)
            i += 1
            continue
        else:
            if in_table and table_rows:
                # Render table
                formatted_rows = []
                for row in table_rows:
                    formatted_rows.append([Paragraph(escape_xml(c), styles['body']) for c in row])
                t = Table(formatted_rows)
                t.setStyle(TableStyle([
                    ('BACKGROUND', (0, 0), (-1, 0), HexColor('#1a1a2e')),
                    ('TEXTCOLOR', (0, 0), (-1, 0), HexColor('#ffffff')),
                    ('BACKGROUND', (0, 1), (-1, -1), HexColor('#f8f9fa')),
                    ('GRID', (0, 0), (-1, -1), 0.5, HexColor('#dee2e6')),
                    ('VALIGN', (0, 0), (-1, -1), 'MIDDLE'),
                    ('TOPPADDING', (0, 0), (-1, -1), 6),
                    ('BOTTOMPADDING', (0, 0), (-1, -1), 6),
                    ('LEFTPADDING', (0, 0), (-1, -1), 8),
                    ('RIGHTPADDING', (0, 0), (-1, -1), 8),
                ]))
                story.append(t)
                story.append(Spacer(1, 8))
                table_rows = []
            in_table = False

        # Blank line
        if not line.strip():
            story.append(Spacer(1, 4))
            i += 1
            continue

        # Separator
        if line.strip().startswith('---'):
            story.append(Spacer(1, 8))
            i += 1
            continue

        # Headings
        if line.startswith('# ') and not line.startswith('## '):
            story.append(Paragraph(escape_xml(line[2:]), styles['h1']))
        elif line.startswith('## '):
            story.append(Paragraph(escape_xml(line[3:]), styles['h2']))
        elif line.startswith('### '):
            story.append(Paragraph(escape_xml(line[4:]), styles['h3']))
        elif line.strip().startswith('**') and line.strip().endswith('**'):
            # Bold line
            text = line.strip()[2:-2]
            story.append(Paragraph(f"<b>{escape_xml(text)}</b>", styles['body']))
        elif line.startswith('- ') or line.startswith('* '):
            text = line[2:]
            # Bold inline
            text = re.sub(r'\*\*(.+?)\*\*', r'<b>\1</b>', text)
            text = re.sub(r'`(.+?)`', r'<font face="CJK" color="#c7254e" backColor="#f9f2f4">\1</font>', text)
            story.append(Paragraph(f"• {escape_xml(text)}", styles['note']))
        elif re.match(r'^\d+\.\s', line):
            text = re.sub(r'^\d+\.\s', '', line)
            text = re.sub(r'\*\*(.+?)\*\*', r'<b>\1</b>', text)
            text = re.sub(r'`(.+?)`', r'<font face="CJK" color="#c7254e" backColor="#f9f2f4">\1</font>', text)
            story.append(Paragraph(f"  {escape_xml(text)}", styles['note']))
        else:
            # Regular text
            text = escape_xml(line)
            text = re.sub(r'\*\*(.+?)\*\*', r'<b>\1</b>', text)
            text = re.sub(r'`(.+?)`', r'<font face="CJK" color="#c7254e" backColor="#f9f2f4">\1</font>', text)
            text = re.sub(r'~~(.+?)~~', r'<strike>\1</strike>', text)
            story.append(Paragraph(text, styles['body']))

        i += 1

    # Handle trailing table
    if in_table and table_rows:
        formatted_rows = []
        for row in table_rows:
            formatted_rows.append([Paragraph(escape_xml(c), styles['body']) for c in row])
        t = Table(formatted_rows)
        t.setStyle(TableStyle([
            ('BACKGROUND', (0, 0), (-1, 0), HexColor('#1a1a2e')),
            ('TEXTCOLOR', (0, 0), (-1, 0), HexColor('#ffffff')),
            ('BACKGROUND', (0, 1), (-1, -1), HexColor('#f8f9fa')),
            ('GRID', (0, 0), (-1, -1), 0.5, HexColor('#dee2e6')),
            ('VALIGN', (0, 0), (-1, -1), 'MIDDLE'),
            ('TOPPADDING', (0, 0), (-1, -1), 6),
            ('BOTTOMPADDING', (0, 0), (-1, -1), 6),
        ]))
        story.append(t)

    return story

# ─── 主程序 ───
md_path = r"C:\Users\张廷帅\Desktop\Python期末复习重点.md"
pdf_path = r"C:\Users\张廷帅\Desktop\Python期末复习重点.pdf"

with open(md_path, 'r', encoding='utf-8') as f:
    content = f.read()

story = parse_md(content)

doc = SimpleDocTemplate(pdf_path, pagesize=A4,
                        leftMargin=20*mm, rightMargin=20*mm,
                        topMargin=15*mm, bottomMargin=15*mm,
                        title='Python期末复习重点')

doc.build(story)
print(f"PDF saved: {pdf_path}")
