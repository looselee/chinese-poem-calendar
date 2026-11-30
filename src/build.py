import json, os, sys, re, datetime

SRC = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(os.path.dirname(SRC), '中国诗词日历.html')

def load(name):
    with open(os.path.join(SRC, name), encoding='utf-8') as f:
        return json.load(f)

poems = {}
for m in range(1, 13):
    p = os.path.join(SRC, 'poems', f'{m:02d}.json')
    if os.path.exists(p):
        with open(p, encoding='utf-8') as f:
            poems.update(json.load(f))

holidays = load('holidays.json')
intro = load('intro.json')
months = load('months.json')

# 完整性校验
missing = []
d = datetime.date(2025, 1, 1)
while d.year == 2025:
    key = d.strftime('%m-%d')
    if key not in poems:
        missing.append(key)
    d += datetime.timedelta(days=1)
d = datetime.date(2028, 1, 1)
for _ in range(366):
    key = d.strftime('%m-%d')
    if key not in poems:
        missing.append(key)
    d += datetime.timedelta(days=1)
missing = sorted(set(missing))

if missing and '--force' not in sys.argv:
    print('MISSING', len(missing), 'e.g.', ','.join(missing[:20]))
    print('先补齐（或加 --force 生成占位版）')

tmpl = open(os.path.join(SRC, 'template.html'), encoding='utf-8').read()
appjs = open(os.path.join(SRC, 'app.js'), encoding='utf-8').read()

def js(obj):
    s = json.dumps(obj, ensure_ascii=False, separators=(',', ':'))
    return s.replace('</', '<\\/').replace('\u2028', '\\u2028').replace('\u2029', '\\u2029')

data_js = (
    'const POEMS=' + js(poems) + ';\n'
    'const HOLIDAYS=' + js(holidays) + ';\n'
    'const INTRO=' + js(intro) + ';\n'
    'const MONTH_LINES=' + js(months) + ';\n'
)

html = tmpl.replace('/*__APP_JS__*/', data_js + appjs)
with open(OUT, 'w', encoding='utf-8') as f:
    f.write(html)

print('poems', len(poems), 'missing', len(missing))
print('out', OUT, round(os.path.getsize(OUT) / 1024, 1), 'KB')
