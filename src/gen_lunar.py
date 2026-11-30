# -*- coding: utf-8 -*-
"""用 zhdate（1900-2100 农历表）生成 2025-2031 的农历月首表，供 app.js 内嵌。
输出格式：YYYYMMDD:月份:是否闰月 ，以 ; 分隔。
"""
import datetime
from zhdate import ZhDate

START = datetime.date(2024, 12, 20)
END = datetime.date(2032, 1, 31)

out = []
d = START
while d <= END:
    z = ZhDate.from_datetime(datetime.datetime(d.year, d.month, d.day))
    if z.lunar_day == 1:
        leap = 1 if getattr(z, 'leap_month', False) else 0
        out.append('%s:%d:%d' % (d.strftime('%Y%m%d'), z.lunar_month, leap))
    d += datetime.timedelta(days=1)

print(';'.join(out))
print('entries=%d' % len(out), file=__import__('sys').stderr)
