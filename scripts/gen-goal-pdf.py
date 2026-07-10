import os
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import ParagraphStyle
from reportlab.lib.enums import TA_CENTER, TA_LEFT
from reportlab.lib.colors import HexColor
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.lib.units import mm
from reportlab.graphics.shapes import Rect, String as RString

for fp in ['C:/Windows/Fonts/msyh.ttc', 'C:/Windows/Fonts/simhei.ttf']:
    if os.path.exists(fp):
        pdfmetrics.registerFont(TTFont('CJK', fp))
        break

W, H = A4

# Colors
gold = HexColor('#d4a853')
green = HexColor('#2ecc71')
blue = HexColor('#3498db')
purple = HexColor('#9b59b6')
red = HexColor('#e74c3c')
white = HexColor('#ffffff')
dark_bg = HexColor('#0F2027')
card_bg = HexColor('#1a2a35')
grey = HexColor('#999999')
light_grey = HexColor('#cccccc')

stage_colors = {
    '起步': ('#27ae60', '#1e8449'),   # green
    '成长': ('#3498db', '#2471a3'),   # blue
    '爆发': ('#e67e22', '#ca6f1e'),   # orange
    '辉煌': ('#e74c3c', '#c0392b'),   # red → gold final
}

levels = [
    (1,   '¥100',     '刚开始有收入，希望的起点！', ''),
    (2,   '¥300',     '日入10，每日都能攒下一顿早饭钱！', ''),
    (3,   '¥500',     '每日攒下一顿午饭或晚饭钱！', ''),
    (4,   '¥1,000',   '地基打好，基础建好了，新的起点！', '🏆 阶段性胜利'),
    (5,   '¥3,000',   '成功抵掉零花钱，不用再问父母要钱了！', ''),
    (6,   '¥5,000',   '成功抵掉零花钱和租房费！', ''),
    (7,   '¥6,000',   '抵掉所有花费：零花钱、租房费、学费、医药费！', ''),
    (8,   '¥10,000',  '破万！每人每月给500，准备跨境电商！告诉他们我的事！', '🏆 阶段性胜利'),
    (9,   '¥30,000',  '年入30w！吃喝自由！逛街自由！旅游自由！母亲可以辞职！', ''),
    (10,  '¥80,000',  '年薪百万！全球旅游自由！BBA豪车自由！家人全部辞职！', '🏆 阶段性胜利'),
    (11,  '¥300,000', '日入一万！一切自由！张家港小别墅！部署商业版图！', ''),
    (12,  '¥800,000', '年入千万！上海别墅/套房！兰博基尼+劳斯莱斯！产业一体化！', '🏆 阶段性胜利'),
]

stages = [
    ('🎯 起步阶段', 'Level 1 - 4', '从零到月入千元', levels[0:4]),
    ('📈 成长阶段', 'Level 5 - 8', '从千元到月入万元', levels[4:8]),
    ('🚀 爆发阶段', 'Level 9 - 10', '从万元到月入十万', levels[8:10]),
    ('👑 辉煌阶段', 'Level 11 - 12', '从十万到年入千万', levels[10:12]),
]

styles = {
    'cover_title': ParagraphStyle('CT', fontName='CJK', fontSize=32, leading=44, textColor=gold, alignment=TA_CENTER),
    'cover_sub': ParagraphStyle('CS', fontName='CJK', fontSize=14, leading=20, textColor=white, alignment=TA_CENTER),
    'cover_quote': ParagraphStyle('CQ', fontName='CJK', fontSize=11, leading=18, textColor=grey, alignment=TA_CENTER),
    'stage_title': ParagraphStyle('ST', fontName='CJK', fontSize=22, leading=30, textColor=gold, alignment=TA_CENTER),
    'stage_range': ParagraphStyle('SR', fontName='CJK', fontSize=11, leading=16, textColor=grey, alignment=TA_CENTER),
    'stage_desc': ParagraphStyle('SD', fontName='CJK', fontSize=10, leading=14, textColor=grey, alignment=TA_CENTER),
    'level_num': ParagraphStyle('LN', fontName='CJK', fontSize=13, leading=18, textColor=gold),
    'level_amount': ParagraphStyle('LA', fontName='CJK', fontSize=16, leading=22, textColor=white),
    'level_desc': ParagraphStyle('LD', fontName='CJK', fontSize=9.5, leading=14, textColor=grey),
    'level_victory': ParagraphStyle('LV', fontName='CJK', fontSize=10, leading=14, textColor=HexColor('#f1c40f')),
    'play_text': ParagraphStyle('PT', fontName='CJK', fontSize=10, leading=14, textColor=HexColor('#27ae60')),
    'footer': ParagraphStyle('FT', fontName='CJK', fontSize=9, leading=13, textColor=grey, alignment=TA_CENTER),
}

def esc(s):
    return s.replace('&','&amp;').replace('<','&lt;').replace('>','&gt;')

story = []

# ─── COVER PAGE ───
story.append(Spacer(1, 50*mm))
story.append(Paragraph('🎮 人生赚钱闯关', styles['cover_title']))
story.append(Spacer(1, 10))
story.append(Paragraph('12 关 · 4 个阶段 · 从 ¥100 到年入千万', styles['cover_sub']))
story.append(Spacer(1, 8))
story.append(Paragraph('玩家：张廷帅 ｜ 2026 年 6 月 29 日', styles['cover_quote']))
story.append(Spacer(1, 30))

# Progress overview table
progress_data = [
    [Paragraph('<b>关卡</b>', styles['level_num']),
     Paragraph('<b>月收入</b>', styles['level_amount']),
     Paragraph('<b>状态</b>', styles['level_desc'])],
]
for lvl in levels:
    progress_data.append([
        Paragraph(f'Level {lvl[0]}', styles['level_num']),
        Paragraph(lvl[1], styles['level_amount']),
        Paragraph('🔒' if lvl[0] > 1 else '🟡 进行中', styles['level_desc']),
    ])
pt = Table(progress_data, colWidths=[60, 70, 80])
pt.setStyle(TableStyle([
    ('BACKGROUND', (0, 0), (-1, 0), HexColor('#1a2a35')),
    ('TEXTCOLOR', (0, 0), (-1, 0), gold),
    ('ALIGN', (0, 0), (-1, -1), 'CENTER'),
    ('VALIGN', (0, 0), (-1, -1), 'MIDDLE'),
    ('TOPPADDING', (0, 0), (-1, -1), 5),
    ('BOTTOMPADDING', (0, 0), (-1, -1), 5),
    ('GRID', (0, 1), (-1, -1), 0.3, HexColor('#333')),
]))
story.append(pt)
story.append(Spacer(1, 15))

story.append(Paragraph('App Store 已上架 · 第 1 关进行中 · 通关后可解锁后续关卡', styles['play_text']))
story.append(Paragraph('「我要与天斗，与地斗，与人斗，与全宇宙斗。逆天改命，则是最精彩的人生。」', styles['cover_quote']))

# ─── STAGE PAGES ───
for stage_idx, (stage_name, stage_range, stage_desc_text, stage_levels) in enumerate(stages):
    story.append(Spacer(1, 20))
    story.append(Paragraph(stage_name, styles['stage_title']))
    story.append(Paragraph(stage_range, styles['stage_range']))
    story.append(Paragraph(stage_desc_text, styles['stage_desc']))
    story.append(Spacer(1, 8))

    for lvl_num, lvl_amount, lvl_desc, lvl_victory in stage_levels:
        # Level card
        row = [Paragraph(f'<b>Level {lvl_num}</b>', styles['level_num']),
               Paragraph(lvl_amount, styles['level_amount']),
               Paragraph(lvl_desc, styles['level_desc'])]
        if lvl_victory:
            row.append(Paragraph(lvl_victory, styles['level_victory']))

        lvl_table = Table([row], colWidths=[55, 70, 310, 100] if lvl_victory else [55, 70, 410])
        lvl_table.setStyle(TableStyle([
            ('BACKGROUND', (0, 0), (-1, -1), card_bg),
            ('VALIGN', (0, 0), (-1, -1), 'MIDDLE'),
            ('TOPPADDING', (0, 0), (-1, -1), 8),
            ('BOTTOMPADDING', (0, 0), (-1, -1), 8),
            ('LEFTPADDING', (0, 0), (-1, -1), 10),
            ('RIGHTPADDING', (0, 0), (-1, -1), 10),
            ('LINEBELOW', (0, 0), (-1, -1), 0.3, HexColor('#2a3a45')),
        ]))
        story.append(lvl_table)

    # Stage completion indicator
    completed = 0
    for l in stage_levels:
        if l[0] == 1: completed += 1  # only level 1 has any progress
    story.append(Spacer(1, 6))
    bar_color = stage_colors[stage_name[2:4]][0] if len(stage_name) >= 4 else green
    story.append(Paragraph(f'进度：{completed}/{len(stage_levels)} 关已完成', styles['play_text']))
    story.append(Spacer(1, 6))

# ─── FINAL PAGE ───
story.append(Spacer(1, 30))
story.append(Paragraph('🏆 荣耀榜', styles['cover_title']))
story.append(Spacer(1, 10))
total_table_data = []
for lvl in levels:
    tag = ''
    if '阶段性胜利' in lvl[3]:
        tag = ' 🏆'
    total_table_data.append([
        Paragraph(f'Level {lvl[0]}', styles['level_num']),
        Paragraph(lvl[1], styles['level_amount']),
        Paragraph(lvl[2] + tag, styles['level_desc']),
    ])
total_t = Table(total_table_data, colWidths=[60, 80, 340])
total_t.setStyle(TableStyle([
    ('BACKGROUND', (0, 0), (-1, 0), dark_bg),
    ('VALIGN', (0, 0), (-1, -1), 'MIDDLE'),
    ('TOPPADDING', (0, 0), (-1, -1), 6),
    ('BOTTOMPADDING', (0, 0), (-1, -1), 6),
    ('LINEBELOW', (0, 0), (-1, -1), 0.3, HexColor('#2a3a45')),
]))
story.append(total_t)

story.append(Spacer(1, 25))
story.append(Paragraph('「逆天改命，则是最精彩的人生。」', styles['cover_quote']))
story.append(Paragraph('—— 张廷帅', styles['cover_quote']))

dst = r'C:\Users\张廷帅\Desktop\人生赚钱闯关.pdf'
doc = SimpleDocTemplate(dst, pagesize=A4, leftMargin=18*mm, rightMargin=18*mm, topMargin=12*mm, bottomMargin=12*mm, title='人生赚钱闯关')
doc.build(story)
print('Done:', dst)
