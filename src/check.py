# -*- coding: utf-8 -*-
"""校验 poems 数据：覆盖、重复、字段完整性"""
import json, os, calendar, sys, collections

HERE = os.path.dirname(os.path.abspath(__file__))
P = os.path.join(HERE, 'poems')

missing_keys, bad_fields, dup = [], [], []
seen = collections.defaultdict(list)
total = 0

for m in range(1, 13):
    f = os.path.join(P, '%02d.json' % m)
    if not os.path.exists(f):
        print('缺少文件 %s' % f)
        continue
    data = json.load(open(f, encoding='utf-8'))
    days = 29 if m == 2 else calendar.monthrange(2026, m)[1]  # 2026 非闰年，2月28天
    days = calendar.monthrange(2026, m)[1]
    expect = ['%02d-%02d' % (m, d) for d in range(1, days + 1)]
    code = data.keys()
    for k in expect:
        if k not in code:
            missing_keys.append(k)
    for k, v in data.items():
        total += 1
        if total == 1 or True:
            pass
        for fld in ('a', 'k', 't', 'b', 'n'):
            if fld not in v or not v[fld]:
                bad_fields.append((k, fld))
        if not isinstance(v.get('b'), list):
            bad_fields.append((k, 'b-type'))
        seen[(v.get('a', '') + '《' + v.get('t', '') + '》')].append(k)
    # 多余键（02-29 为闰年备用，允许保留）
    for k in data:
        if k not in expect and k != '02-29':
            bad_fields.append((k, 'extra-key'))

print('总条数:', total)
print('缺日期:', len(missing_keys), sorted(missing_keys)[:20])
print('字段问题:', len(bad_fields), bad_fields[:10])

dups = {k: v for k, v in seen.items() if len(v) > 1}
print('重复篇目:', len(dups))
for k, v in dups.items():
    print('  ', k, '->', v)

# 12 个月各有多少
for m in range(1, 13):
    f = os.path.join(P, '%02d.json' % m)
    if os.path.exists(f):
        d = json.load(open(f, encoding='utf-8'))
        print('%02d月: %d 条' % (m, len(d)))
