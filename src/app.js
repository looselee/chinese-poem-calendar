(function () {
  'use strict';

  /* ================= 基础：节气 / 农历 / 节日 / 假期 ================= */
  const TERMS = ['小寒','大寒','立春','雨水','惊蛰','春分','清明','谷雨','立夏','小满','芒种','夏至',
                 '小暑','大暑','立秋','处暑','白露','秋分','寒露','霜降','立冬','小雪','大雪','冬至'];
  const TERM_MIN = [0,21208,42467,63836,85337,107014,128867,150921,173149,195551,218072,240693,
                    263343,285989,308563,331033,353350,375494,397447,419210,440795,462224,483532,504758];
  const TERM_CACHE = {};
  function termTable(y) {
    if (TERM_CACHE[y]) return TERM_CACHE[y];
    const t = [];
    for (let i = 0; i < 24; i++) {
      const d = new Date(Date.UTC(1900, 0, 6, 2, 5) + 31556925974.7 * (y - 1900) + TERM_MIN[i] * 60000);
      t.push({ name: TERMS[i], m: Math.floor(i / 2) + 1, d: d.getUTCDate(), idx: i });
    }
    TERM_CACHE[y] = t;
    return t;
  }
  function termOf(y, m, d) { return termTable(y).find(x => x.m === m && x.d === d) || null; }

  /* 农历：内置月首表（zhdate 数据），规避浏览器 ICU 在 2027、2030 年正月初一上的 1 天偏差 */
  const LUNAR_FMT = new Intl.DateTimeFormat('zh-CN-u-ca-chinese', { month: 'long', day: 'numeric' });
  const LUNAR_CACHE = new Map();
  const LUNAR_TABLE = '20241231:12:0;20250129:1:0;20250228:2:0;20250329:3:0;20250428:4:0;20250527:5:0;20250625:6:0;20250725:6:1;20250823:7:0;20250922:8:0;20251021:9:0;20251120:10:0;20251220:11:0;20260119:12:0;20260217:1:0;20260319:2:0;20260417:3:0;20260517:4:0;20260615:5:0;20260714:6:0;20260813:7:0;20260911:8:0;20261010:9:0;20261109:10:0;20261209:11:0;20270108:12:0;20270206:1:0;20270308:2:0;20270407:3:0;20270506:4:0;20270605:5:0;20270704:6:0;20270802:7:0;20270901:8:0;20270930:9:0;20271029:10:0;20271128:11:0;20271228:12:0;20280126:1:0;20280225:2:0;20280326:3:0;20280425:4:0;20280524:5:0;20280623:5:1;20280722:6:0;20280820:7:0;20280919:8:0;20281018:9:0;20281116:10:0;20281216:11:0;20290115:12:0;20290213:1:0;20290315:2:0;20290414:3:0;20290513:4:0;20290612:5:0;20290711:6:0;20290810:7:0;20290908:8:0;20291008:9:0;20291106:10:0;20291205:11:0;20300104:12:0;20300203:1:0;20300304:2:0;20300403:3:0;20300502:4:0;20300601:5:0;20300701:6:0;20300730:7:0;20300829:8:0;20300927:9:0;20301027:10:0;20301125:11:0;20301225:12:0;20310123:1:0;20310221:2:0;20310323:3:0;20310422:3:1;20310521:4:0;20310620:5:0;20310719:6:0;20310818:7:0;20310917:8:0;20311016:9:0;20311115:10:0;20311214:11:0;20320113:12:0'.split(';').map(function (s) {
    const p = s.split(':'), ds = p[0];
    return { t: new Date(+ds.slice(0, 4), +ds.slice(4, 6) - 1, +ds.slice(6, 8)).getTime(), mn: +p[1], leap: p[2] === '1' };
  });
  function mName(mn, leap) {
    const nm = mn === 11 ? '冬月' : mn === 12 ? '腊月'
      : ['', '正月', '二月', '三月', '四月', '五月', '六月', '七月', '八月', '九月', '十月'][mn] || (mn + '月');
    return (leap ? '闰' : '') + nm;
  }
  function cnDay(n) {
    const s = ['', '一', '二', '三', '四', '五', '六', '七', '八', '九', '十'];
    if (n <= 10) return '初' + s[n];
    if (n < 20) return '十' + s[n - 10];
    if (n === 20) return '二十';
    if (n < 30) return '廿' + s[n - 20];
    return '三十';
  }
  function monthNum(name) {
    const map = { '正': 1, '一': 1, '二': 2, '三': 3, '四': 4, '五': 5, '六': 6, '七': 7, '八': 8, '九': 9, '十': 10, '十一': 11, '冬': 11, '十二': 12, '腊': 12 };
    if (/^\d+$/.test(name)) return +name;
    const n = name.replace('月', '');
    return map[n] || map[n[0]] || 0;
  }
  function lunarOf(date) {
    const key = date.getFullYear() * 10000 + (date.getMonth() + 1) * 100 + date.getDate();
    if (LUNAR_CACHE.has(key)) return LUNAR_CACHE.get(key);
    const t = new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();
    let lo = 0, hi = LUNAR_TABLE.length - 1, idx = -1;
    while (lo <= hi) {
      const mid = (lo + hi) >> 1;
      if (LUNAR_TABLE[mid].t <= t) { idx = mid; lo = mid + 1; } else hi = mid - 1;
    }
    let r;
    if (idx >= 0) {
      const e = LUNAR_TABLE[idx];
      const dn = Math.round((t - e.t) / 86400000) + 1;
      r = { m: mName(e.mn, e.leap), d: cnDay(dn), mn: e.mn, dn: dn, leap: e.leap, raw: '' };
    } else {
      let s = '';
      try { s = LUNAR_FMT.format(date); } catch (e2) { s = ''; }
      const m = /^(闰)?([^月]+)月(\d+)日/.exec(s);
      r = { m: '—', d: '', mn: 0, dn: 0, leap: false, raw: s };
      if (m) {
        r.leap = !!m[1];
        r.mn = monthNum(m[2]);
        r.dn = +m[3];
        r.m = mName(r.mn, r.leap);
        r.d = cnDay(r.dn);
      }
    }
    LUNAR_CACHE.set(key, r);
    return r;
  }

  const FESTS = [
    { name: '元旦', type: 'solar', m: 1, d: 1, legal: true },
    { name: '劳动节', type: 'solar', m: 5, d: 1, legal: true },
    { name: '国庆节', type: 'solar', m: 10, d: 1, legal: true },
    { name: '春节', type: 'lunar', mn: 1, dn: 1, legal: true },
    { name: '元宵节', type: 'lunar', mn: 1, dn: 15 },
    { name: '清明节', type: 'term', legal: true },
    { name: '端午节', type: 'lunar', mn: 5, dn: 5, legal: true },
    { name: '七夕', type: 'lunar', mn: 7, dn: 7 },
    { name: '中秋节', type: 'lunar', mn: 8, dn: 15, legal: true },
    { name: '重阳节', type: 'lunar', mn: 9, dn: 9 },
    { name: '腊八节', type: 'lunar', mn: 12, dn: 8 },
    { name: '除夕', type: 'eve', legal: true }
  ];

  function festsOf(date, lunar, term) {
    const out = [];
    const mm = date.getMonth() + 1, dd = date.getDate();
    FESTS.forEach(f => {
      if (f.type === 'solar' && f.m === mm && f.d === dd) out.push(f);
      else if (f.type === 'lunar' && lunar.mn === f.mn && lunar.dn === f.dn && !lunar.leap) out.push(f);
      else if (f.type === 'term' && term && term.name === '清明') out.push(f);
      else if (f.type === 'eve') {
        const nx = new Date(date.getTime() + 86400000);
        const nl = lunarOf(nx);
        if (nl.mn === 1 && nl.dn === 1) out.push(f);
      }
    });
    return out;
  }

  function pad2(n) { return n < 10 ? '0' + n : '' + n; }
  function mmdd(date) { return pad2(date.getMonth() + 1) + '-' + pad2(date.getDate()); }

  function holidayState(y, md) {
    const h = HOLIDAYS[y];
    if (!h) return null;
    if (h.work && h.work.indexOf(md) >= 0) return { state: 'work', label: '调休上班' };
    if (h.off) {
      for (let i = 0; i < h.off.length; i++) {
        const a = h.off[i][0], b = h.off[i][1];
        if (md >= a && md <= b) return { state: 'off', label: h.off[i][2] || '法定假期', pending: !!h.pending };
      }
    }
    return null;
  }

  function dayInfo(date) {
    const y = date.getFullYear(), m = date.getMonth() + 1, d = date.getDate();
    const lunar = lunarOf(date);
    const term = termOf(y, m, d);
    const fests = festsOf(date, lunar, term);
    const hol = holidayState(y, mmdd(date));
    return { y, m, d, lunar, term, fests, hol, weekday: date.getDay() };
  }

  /* ================= 状态 ================= */
  const YEARS = [2025, 2026, 2027, 2028, 2029, 2030];
  const TODAY = new Date();
  const initial = YEARS.indexOf(TODAY.getFullYear()) >= 0 ? TODAY.getFullYear() : 2026;
  const state = { year: initial, view: 'year', month: TODAY.getMonth() + 1, day: TODAY.getDate() };
  if (state.year !== TODAY.getFullYear()) { state.month = 1; state.day = 1; }

  // 支持深链：?y=2026&m=1&d=5&v=day
  try {
    const qs = new URLSearchParams(location.search);
    const qy = +qs.get('y'), qm = +qs.get('m'), qd = +qs.get('d'), qv = qs.get('v');
    if (qy && YEARS.indexOf(qy) >= 0) { state.year = qy; state.month = 1; state.day = 1; }
    if (qm >= 1 && qm <= 12) state.month = qm;
    if (qd >= 1 && qd <= 31) state.day = qd;
    if (qv === 'month' || qv === 'day' || qv === 'year') state.view = qv;
  } catch (e) {}

  const $ = id => document.getElementById(id);
  const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
  const WEEK = ['日', '一', '二', '三', '四', '五', '六'];
  const MONTH_CN = ['一', '二', '三', '四', '五', '六', '七', '八', '九', '十', '十一', '十二'];

  function poemOf(md) { return POEMS[md] || null; }

  /* ================= 顶栏 ================= */
  function renderHeader() {
    $('yrLabel').textContent = state.year;
    const c = $('crumbs');
    c.innerHTML = '';
    const a1 = el('a', null, '年视图');
    a1.onclick = () => { state.view = 'year'; renderAll(); };
    c.appendChild(a1);
    if (state.view !== 'year') {
      c.appendChild(el('span', null, '/'));
      const a2 = el('a', null, state.month + ' 月');
      a2.onclick = () => { state.view = 'month'; renderAll(); };
      c.appendChild(a2);
    }
    if (state.view === 'day') {
      c.appendChild(el('span', null, '/'));
      c.appendChild(el('span', null, state.month + ' 月 ' + state.day + ' 日'));
    }
    $('yrPrev').disabled = state.year <= YEARS[0];
    $('yrNext').disabled = state.year >= YEARS[YEARS.length - 1];
  }

  /* ================= 左栏 ================= */
  function tagHtml(di) {
    let s = '';
    if (di.term) s += '<span class="r-tag term">' + di.term.name + '</span>';
    di.fests.forEach(f => { s += '<span class="r-tag fest">' + f.name + '</span>'; });
    if (di.hol) s += '<span class="r-tag ' + (di.hol.state === 'off' ? 'off' : 'work') + '">' + (di.hol.state === 'off' ? '休' : '班') + '</span>';
    return s;
  }

  function renderRail() {
    const rail = $('rail');
    rail.innerHTML = '';
    const head = el('div', 'rail-head');
    if (state.view === 'year') head.textContent = '岁 时 · 十二月';
    else if (state.view === 'month') head.textContent = state.year + ' 年 ' + state.month + ' 月';
    else head.textContent = '日期纵轴 · ' + state.month + ' 月';
    rail.appendChild(head);

    if (state.view === 'year') {
      for (let m = 1; m <= 12; m++) {
        const terms = termTable(state.year).filter(t => t.m === m).map(t => t.name).join(' · ');
        const item = el('div', 'r-item' + (m === state.month ? ' on' : ''));
        item.innerHTML = '<div class="r-num">' + m + '</div><div class="r-main"><div class="r-line"><b>' + MONTH_CN[m - 1] + ' 月</b></div>' +
          '<div class="r-sub">' + (terms || '&nbsp;') + '</div></div>';
        item.onclick = () => { state.month = m; state.view = 'month'; renderAll(); };
        rail.appendChild(item);
      }
      return;
    }

    let list = [];
    if (state.view === 'month') {
      const days = new Date(state.year, state.month, 0).getDate();
      for (let d = 1; d <= days; d++) list.push(d);
    } else {
      const base = new Date(state.year, state.month - 1, state.day);
      for (let k = -10; k <= 10; k++) list.push(new Date(base.getTime() + k * 86400000));
    }

    list.forEach(item => {
      let date, num, sub;
      if (typeof item === 'number') {
        date = new Date(state.year, state.month - 1, item);
        num = item;
        sub = '';
      } else { date = item; num = date.getDate(); sub = (date.getMonth() + 1) + '月'; }

      const di = dayInfo(date);
      const on = state.view === 'day' && date.getFullYear() === state.year && (date.getMonth() + 1) === state.month && date.getDate() === state.day;
      const row = el('div', 'r-item' + (on ? ' on' : '') + (di.fests.length ? ' fest' : ''));
      const p = poemOf(mmdd(date));
      row.innerHTML = '<div class="r-num' + (di.fests.length ? ' r-day' : '') + '">' + num + '</div>' +
        '<div class="r-main"><div class="r-line"><b>' + (sub ? sub + ' ' : '') + '周' + WEEK[di.weekday] + '</b>' + tagHtml(di) + '</div>' +
        '<div class="r-sub">' + di.lunar.m + di.lunar.d + (p ? ' · ' + p.t : '') + '</div></div>';
      row.onclick = () => gotoDate(date);
      rail.appendChild(row);
    });

    const onRow = rail.querySelector('.r-item.on');
    if (onRow) rail.scrollTop = Math.max(0, onRow.offsetTop - rail.clientHeight / 2);
  }

  /* ================= 中栏 ================= */
  function renderStage() {
    const stage = $('stage');
    stage.innerHTML = '';
    stage.scrollTop = 0;
    if (state.view === 'year') renderYear(stage);
    else if (state.view === 'month') renderMonth(stage);
    else renderDay(stage);
  }

  function monthLine(m) {
    const L = MONTH_LINES[m];
    return L ? L.line : '';
  }

  function renderYear(stage) {
    const grid = el('div', 'yr-grid');
    for (let m = 1; m <= 12; m++) {
      const terms = termTable(state.year).filter(t => t.m === m);
      const days = new Date(state.year, m, 0).getDate();
      let cnt = 0;
      for (let d = 1; d <= days; d++) { if (poemOf(pad2(m) + '-' + pad2(d))) cnt++; }
      const card = el('div', 'mcard' + (m === state.month ? ' cur' : ''));
      card.innerHTML = '<div class="cnt">' + cnt + ' 首</div>' +
        '<h3>' + MONTH_CN[m - 1] + ' 月<span>' + (MONTH_LINES[m] ? MONTH_LINES[m].alias : '') + '</span></h3>' +
        '<div class="terms">' + terms.map(t => t.name + ' ' + t.m + '/' + t.d).join(' · ') + '</div>' +
        '<div class="line"><em>' + monthLine(m) + '</em></div>';
      card.onclick = () => { state.month = m; state.view = 'month'; renderAll(); };
      grid.appendChild(card);
    }
    stage.appendChild(grid);
  }

  function renderMonth(stage) {
    const first = new Date(state.year, state.month - 1, 1);
    const days = new Date(state.year, state.month, 0).getDate();
    const start = first.getDay(); // 0=周日，按周一起始转换
    const head = el('div', 'mhead');
    const t = termTable(state.year).filter(x => x.m === state.month).map(x => x.name + '（' + x.m + '/' + x.d + '）').join('、');
    head.innerHTML = '<h2>' + state.year + ' 年 ' + MONTH_CN[state.month - 1] + ' 月</h2><span class="sub">' + (t || '') + ' · ' + monthLine(state.month) + '</span>';
    stage.appendChild(head);

    const cal = el('div', 'mcal');
    const wk = el('div', 'week');
    ['一', '二', '三', '四', '五', '六', '日'].forEach(w => wk.appendChild(el('div', null, '周' + w)));
    cal.appendChild(wk);

    const cells = el('div', 'cells');
    const lead = (start + 6) % 7; // 周一起始的空格数
    for (let i = 0; i < lead; i++) cells.appendChild(el('div', 'cell empty'));
    for (let d = 1; d <= days; d++) {
      const date = new Date(state.year, state.month - 1, d);
      const di = dayInfo(date);
      const p = poemOf(pad2(state.month) + '-' + pad2(d));
      const cell = el('div', 'cell' + (di.weekday === 0 || di.weekday === 6 ? ' weekend' : '') +
        (d === state.day ? ' on' : ''));
      let tags = '';
      if (di.term) tags += '<span class="r-tag term">' + di.term.name + '</span>';
      di.fests.forEach(f => { tags += '<span class="r-tag fest">' + f.name + '</span>'; });
      if (di.hol) tags += '<span class="r-tag ' + (di.hol.state === 'off' ? 'off' : 'work') + '">' + (di.hol.state === 'off' ? '休' : '班') + '</span>';
      cell.innerHTML = '<div class="d">' + d + '</div><div class="l">' + di.lunar.m + di.lunar.d + '</div>' +
        (tags ? '<div class="tags">' + tags + '</div>' : '') +
        (p ? '<div class="pt">' + p.t + '</div>' : '');
      cell.onclick = () => gotoDate(date);
      cells.appendChild(cell);
    }
    const total = lead + days;
    for (let i = total; i % 7 !== 0; i++) cells.appendChild(el('div', 'cell empty'));
    cal.appendChild(cells);
    stage.appendChild(cal);
  }

  function renderDay(stage) {
    const date = new Date(state.year, state.month - 1, state.day);
    const di = dayInfo(date);
    const p = poemOf(mmdd(date));
    const wrap = el('div', 'daywrap');
    const top = el('div', 'daytop');

    let badges = '';
    if (di.term) badges += '<span class="badge term">' + di.term.name + '</span>';
    di.fests.forEach(f => { badges += '<span class="badge fest">' + f.name + '</span>'; });
    if (di.hol) badges += '<span class="badge ' + (di.hol.state === 'off' ? 'off' : 'work') + '">' + di.hol.label + (di.hol.state === 'off' ? ' · 休' : ' · 班') + '</span>';

    top.innerHTML = '<div class="big">' + state.day + '</div><div class="meta"><strong>' + state.year + ' 年 ' + state.month + ' 月 · 周' + WEEK[di.weekday] + '</strong><br>' +
      '农历 ' + di.lunar.m + di.lunar.d + (di.lunar.leap ? '（闰月）' : '') + (di.hol && di.hol.pending ? '<br><span style="color:#9a7b4f">' + state.year + ' 年放假安排尚未公布，仅标节日</span>' : '') +
      '</div><div class="grow" style="flex:1"></div><div class="badges">' + badges + '</div>';
    wrap.appendChild(top);

    const poem = el('div', 'poem');
    if (p) {
      poem.innerHTML = '<h2 class="ptitle">' + p.t + '</h2>' +
        '<div class="pwho">' + (p.k || '') + ' · ' + p.a + '</div>' +
        '<div class="pbody' + (p.k === '宋词' ? ' ci' : '') + '">' + p.b.join('\n') + '</div>' +
        '<div class="toolrow">' +
        '<button class="speak" data-speak="poem"><span class="wave"><i></i><i></i><i></i></span>朗读全诗</button>' +
        '</div>';
    } else {
      poem.innerHTML = '<h2 class="ptitle">此日待补</h2><div class="pwho">诗库尚缺这一天的选诗</div>';
    }
    wrap.appendChild(poem);

    const nav = el('div', 'navrow');
    const prev = new Date(date.getTime() - 86400000), next = new Date(date.getTime() + 86400000);
    nav.innerHTML = '<button id="prevDay">← ' + (prev.getMonth() + 1) + ' 月 ' + prev.getDate() + ' 日</button>' +
      '<button id="nextDay">' + (next.getMonth() + 1) + ' 月 ' + next.getDate() + ' 日 →</button>';
    wrap.appendChild(nav);
    stage.appendChild(wrap);

    nav.querySelector('#prevDay').onclick = () => gotoDate(prev);
    nav.querySelector('#nextDay').onclick = () => gotoDate(next);
    poem.querySelectorAll('[data-speak]').forEach(btn => {
      btn.onclick = () => {
        if (!p) return;
        const txt = p.t + '。' + (p.k || '') + '，' + p.a + '。' + p.b.join('');
        speakToggle('poem', txt, btn);
      };
    });
  }

  /* ================= 右栏 ================= */
  function renderPanel() {
    const panel = $('panel');
    panel.innerHTML = '';
    if (state.view === 'year') return renderPanelYear(panel);
    if (state.view === 'month') return renderPanelMonth(panel);
    renderPanelDay(panel);
  }

  function renderPanelYear(panel) {
    panel.appendChild(el('div', 'p-h', '年度一览'));
    panel.appendChild(el('div', 'p-date', state.year + ' 年'));
    panel.appendChild(el('div', 'p-lunar', '二十四节气 · 法定节假日 · 岁时月令'));
    const blk = el('div', 'blk term');
    blk.innerHTML = '<h4><span class="dot"></span>二十四节气</h4>';
    const rows = termTable(state.year).map(t => (t.m < 10 ? '0' : '') + t.m + '/' + (t.d < 10 ? '0' : '') + t.d + ' ' + t.name);
    const half = 12;
    let html = '<p style="line-height:2.2">' + rows.slice(0, half).join('　') + '<br>' + rows.slice(half).join('　') + '</p>';
    blk.innerHTML += html;
    panel.appendChild(blk);

    const blk2 = el('div', 'blk fest');
    const h = HOLIDAYS[state.year];
    let txt = '按国务院办公厅公布安排标注放假与调休。';
    if (h && h.pending) txt = '本年放假安排尚未公布，仅在节日当天标注，调休待官方发布。';
    blk2.innerHTML = '<h4><span class="dot"></span>假期口径</h4><p>' + txt + '</p><div class="hint">点击中间月份卡片进入月历，再点某日查看当日诗词。</div>';
    panel.appendChild(blk2);

    const blk3 = el('div', 'blk');
    blk3.innerHTML = '<h4><span class="dot"></span>用法</h4><p>左栏为日期纵轴，中栏从年到月到日逐层深入，右栏随日期给出节气、节日介绍与诗词释义。诗词与释义各有一个朗读按钮，调用本机语音引擎。</p>';
    panel.appendChild(blk3);
  }

  function renderPanelMonth(panel) {
    const m = state.month;
    panel.appendChild(el('div', 'p-h', '本月岁时'));
    panel.appendChild(el('div', 'p-date', MONTH_CN[m - 1] + ' 月'));
    panel.appendChild(el('div', 'p-lunar', state.year + ' 年 · ' + (MONTH_LINES[m] ? MONTH_LINES[m].alias : '')));

    const terms = termTable(state.year).filter(t => t.m === m);
    if (terms.length) {
      const b = el('div', 'blk term');
      b.innerHTML = '<h4><span class="dot"></span>' + terms.map(t => t.name).join(' · ') + '</h4><p>' +
        terms.map(t => '<b style="color:#a98a52">' + t.name + '</b>　' + (INTRO.terms[t.name] || '')).join('<br>') + '</p>';
      panel.appendChild(b);
    }

    const days = new Date(state.year, m, 0).getDate();
    const fests = [];
    for (let d = 1; d <= days; d++) {
      const di = dayInfo(new Date(state.year, m - 1, d));
      di.fests.forEach(f => fests.push({ d, f, di }));
    }
    if (fests.length) {
      const b = el('div', 'blk fest');
      b.innerHTML = '<h4><span class="dot"></span>本月节日</h4><p>' +
        fests.map(x => MONTH_CN[m - 1] + '月' + x.d + '日 · ' + x.f.name + (x.di.hol && x.di.hol.state === 'off' ? '（放假）' : '')).join('<br>') + '</p>';
      panel.appendChild(b);
    }

    const b2 = el('div', 'blk');
    b2.innerHTML = '<h4><span class="dot"></span>本月月令</h4><p>' + monthLine(m) + '</p><div class="hint">' + (MONTH_LINES[m] ? MONTH_LINES[m].text : '') + '</div>';
    panel.appendChild(b2);

    const b3 = el('div', 'blk poemblk');
    b3.innerHTML = '<h4><span class="dot"></span>本月诗单</h4><div id="mlist" style="font-size:12.5px;line-height:2;color:#4a443a"></div>';
    panel.appendChild(b3);
    const list = b3.querySelector('#mlist');
    for (let d = 1; d <= days; d++) {
      const p = poemOf(pad2(m) + '-' + pad2(d));
      const row = el('div', null, '<span style="color:#9a9082">' + pad2(d) + '</span>　' + (p ? p.t + '　<span style="color:#9a9082">' + p.a + '</span>' : '—'));
      row.style.cursor = 'pointer';
      row.onclick = () => gotoDate(new Date(state.year, m - 1, d));
      list.appendChild(row);
    }
  }

  function renderPanelDay(panel) {
    const date = new Date(state.year, state.month - 1, state.day);
    const di = dayInfo(date);
    const p = poemOf(mmdd(date));

    panel.appendChild(el('div', 'p-h', '当日介绍'));
    panel.appendChild(el('div', 'p-date', state.month + ' 月 ' + state.day + ' 日 · 周' + WEEK[di.weekday]));
    panel.appendChild(el('div', 'p-lunar', '农历 ' + di.lunar.m + di.lunar.d + (di.lunar.leap ? '（闰月）' : '') +
      (di.hol ? ' · ' + di.hol.label : '')));

    if (di.term) {
      const b = el('div', 'blk term');
      b.innerHTML = '<h4><span class="dot"></span>' + di.term.name + '　<span style="font-weight:400;font-size:11.5px;color:#9a9082">二十四节气</span></h4>' +
        '<p>' + (INTRO.terms[di.term.name] || '') + '</p>';
      panel.appendChild(b);
    }

    di.fests.forEach(f => {
      const b = el('div', 'blk fest');
      let extra = '';
      if (f.legal) {
        if (di.hol && di.hol.state === 'off') extra = '<div class="hint">今日放假（' + di.hol.label + '）。</div>';
        else if (di.hol && di.hol.state === 'work') extra = '<div class="hint">今日为调休上班日。</div>';
        else if (di.hol && di.hol.pending) extra = '<div class="hint">' + state.year + ' 年放假安排尚未公布。</div>';
        else extra = '<div class="hint">法定节假日。</div>';
      } else {
        extra = '<div class="hint">传统节日，不属法定假日。</div>';
      }
      b.innerHTML = '<h4><span class="dot"></span>' + f.name + '　<span style="font-weight:400;font-size:11.5px;color:#9a9082">' +
        (f.legal ? '法定节假日' : '传统节日') + '</span></h4><p>' + (INTRO.fests[f.name] || '') + '</p>' + extra;
      panel.appendChild(b);
    });

    const mb = el('div', 'blk');
    mb.innerHTML = '<h4><span class="dot"></span>月令</h4><p>' + monthLine(state.month) + '</p><div class="hint">' + (MONTH_LINES[state.month] ? MONTH_LINES[state.month].text : '') + '</div>';
    panel.appendChild(mb);

    if (p) {
      const nb = el('div', 'blk poemblk');
      let com = '';
      if (p.c) com = '<div class="com">' + p.c + '</div>';
      nb.innerHTML = '<h4><span class="dot"></span>诗词释义</h4>' +
        '<div style="font-size:13px;color:#9a9082;margin-bottom:6px">' + (p.k || '') + ' · ' + p.a + '《' + p.t + '》</div>' +
        '<div class="note" style="border-top:none;padding-top:0;margin-top:0"><div class="ntext" id="poemNote">' + p.n + '</div>' + com + '</div>' +
        '<div class="ptool"><button class="speak" data-speak="note"><span class="wave"><i></i><i></i><i></i></span>朗读释义</button>' +
        '<button class="speak" data-speak="poem2"><span class="wave"><i></i><i></i><i></i></span>朗读诗词</button></div>';
      panel.appendChild(nb);
      nb.querySelectorAll('[data-speak]').forEach(btn => {
        btn.onclick = () => {
          if (btn.dataset.speak === 'note') {
            const txt = '诗词释义。' + p.n + (p.c ? '。' + p.c.replace(/<[^>]+>/g, '') : '');
            speakToggle('note', txt, btn);
          } else {
            speakToggle('poem', p.t + '。' + (p.k || '') + '，' + p.a + '。' + p.b.join(''), btn);
          }
        };
      });
    }
  }

  /* ================= 朗读 ================= */
  const synth = window.speechSynthesis;
  let curUtter = null, curKey = null;

  function pickVoice() {
    if (!synth) return null;
    const all = synth.getVoices();
    const zh = all.filter(v => /zh|cmn|Chinese/i.test(v.lang + ' ' + v.name));
    const local = zh.filter(v => v.localService && !/online|natural|google/i.test(v.name));
    const prefer = local.find(v => /Huihui|Yaoyao|Kangkang|Yunxi|Xiaoxiao|Tingting|Chinese/i.test(v.name));
    return prefer || local[0] || zh[0] || null;
  }

  function clearSpeakState() {
    document.querySelectorAll('.speak.on').forEach(b => b.classList.remove('on'));
    curUtter = null; curKey = null;
  }

  function stopSpeak() {
    if (synth) synth.cancel();
    clearSpeakState();
  }

  function speakToggle(key, text, btn) {
    if (!synth) return;
    if (curKey === key && synth.speaking) { stopSpeak(); return; }
    stopSpeak();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = 'zh-CN';
    u.rate = 0.92;
    u.pitch = 1;
    const v = pickVoice();
    if (v) u.voice = v;
    u.onend = () => { if (curUtter === u) clearSpeakState(); };
    u.onerror = () => { if (curUtter === u) clearSpeakState(); };
    curUtter = u; curKey = key;
    if (btn) btn.classList.add('on');
    synth.speak(u);
  }

  if (synth) {
    synth.onvoiceschanged = () => { /* 预热音色列表 */ pickVoice(); };
  }

  /* ================= 顶栏：城市天气 · 年节倒计时 ================= */
  const CITIES = [
    { n: '荆门', q: 'Jingmen' }, { n: '武汉', q: 'Wuhan' }, { n: '北京', q: 'Beijing' },
    { n: '上海', q: 'Shanghai' }, { n: '广州', q: 'Guangzhou' }, { n: '深圳', q: 'Shenzhen' },
    { n: '杭州', q: 'Hangzhou' }, { n: '成都', q: 'Chengdu' }, { n: '西安', q: 'Xian' },
    { n: '昆明', q: 'Kunming' }, { n: '哈尔滨', q: 'Harbin' }, { n: '乌鲁木齐', q: 'Urumqi' }
  ];
  const WX_CODE = {
    113: ['晴', '☀'], 116: ['晴间多云', '⛅'], 119: ['多云', '⛅'], 122: ['阴', '☁'],
    143: ['薄雾', '🌫'], 248: ['雾', '🌫'], 260: ['冻雾', '🌫'], 149: ['霾', '🌫'],
    176: ['零星小雨', '🌦'], 263: ['零星毛毛雨', '🌦'], 266: ['毛毛雨', '🌦'],
    281: ['冻毛毛雨', '🌧'], 284: ['冻毛毛雨', '🌧'], 185: ['冻毛毛雨', '🌧'],
    293: ['零星小雨', '🌦'], 296: ['小雨', '🌦'], 353: ['阵雨', '🌦'],
    299: ['间歇中雨', '🌧'], 302: ['中雨', '🌧'], 356: ['中到大雨', '🌧'],
    305: ['间歇大雨', '🌧'], 308: ['大雨', '🌧'], 359: ['暴雨', '🌧'],
    311: ['冻雨', '🌧'], 314: ['冻雨', '🌧'],
    182: ['雨夹雪', '🌨'], 317: ['雨夹雪', '🌨'], 320: ['雨夹雪', '🌨'],
    362: ['阵性雨夹雪', '🌨'], 365: ['阵性雨夹雪', '🌨'],
    323: ['零星小雪', '🌨'], 326: ['小雪', '🌨'], 368: ['阵雪', '🌨'],
    329: ['零星中雪', '🌨'], 332: ['中雪', '🌨'], 371: ['中到大雪', '🌨'],
    335: ['零星大雪', '❄'], 338: ['大雪', '❄'], 227: ['风吹雪', '❄'], 230: ['暴风雪', '❄'],
    350: ['冰粒', '🌨'], 374: ['冰粒', '🌨'], 377: ['冰粒', '🌨'],
    200: ['雷阵雨', '⛈'], 386: ['雷阵雨', '⛈'], 389: ['强雷阵雨', '⛈'],
    392: ['雷阵雪', '⛈'], 395: ['强雷阵雪', '⛈']
  };
  function wxInfo(code) { return WX_CODE[code] || ['多云', '⛅']; }

  const WX_KEY = 'pc.wx.v1.';
  function lsGet(k, d) { try { const s = localStorage.getItem(k); return s == null ? d : JSON.parse(s); } catch (e) { return d; } }
  function lsSet(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function cityName(q) { const c = CITIES.find(x => x.q === q); return c ? c.n : q; }

  let wxCityQ = 'Jingmen', wxBusy = false;

  function paintWx(d) {
    const chip = $('wxChip'), tt = $('wxTemp'), dd = $('wxDesc'), ic = $('wxIcon');
    if (!chip) return;
    if (!d) { tt.textContent = '—'; dd.textContent = '读取中'; ic.textContent = '☁'; chip.classList.remove('stale'); chip.title = '天气读取中'; return; }
    tt.textContent = d.temp === '—' ? '—' : d.temp + '°';
    dd.textContent = d.desc;
    ic.textContent = d.icon || '⛅';
    chip.classList.toggle('stale', !!d.stale);
    const tm = d.ts ? new Date(d.ts) : null;
    chip.title = d.city + ' · ' + d.desc + (d.stale ? '（上次缓存）' : '') +
      (d.hum ? ' · 湿度 ' + d.hum + '%' : '') +
      (d.wind ? ' · 风速 ' + d.wind + ' km/h' : '') +
      (tm ? ' · 更新 ' + pad2(tm.getHours()) + ':' + pad2(tm.getMinutes()) : '');
  }

  function loadWx() {
    if (wxBusy) return;
    const q = wxCityQ, chip = $('wxChip');
    wxBusy = true;
    if (chip) chip.classList.add('busy');
    let ac = null, timer = null;
    if (window.AbortController) { ac = new AbortController(); timer = setTimeout(() => ac.abort(), 10000); }
    fetch('https://wttr.in/' + encodeURIComponent(q) + '?format=j1', ac ? { signal: ac.signal, cache: 'no-store' } : { cache: 'no-store' })
      .then(r => r.json())
      .then(j => {
        const cc = j && j.current_condition && j.current_condition[0];
        if (!cc) throw new Error('empty');
        const info = wxInfo(+cc.weatherCode);
        const d = { city: cityName(q), temp: Math.round(+cc.temp_C), desc: info[0], icon: info[1],
          code: +cc.weatherCode, hum: cc.humidity, wind: cc.windspeedKmph, ts: Date.now(), stale: false };
        lsSet(WX_KEY + q, d);
        paintWx(d);
      })
      .catch(() => {
        const c = lsGet(WX_KEY + q, null);
        paintWx(c ? Object.assign({}, c, { stale: true })
                  : { city: cityName(q), temp: '—', desc: '未联网', icon: '☁', stale: true });
      })
      .finally(() => {
        if (timer) clearTimeout(timer);
        wxBusy = false;
        if (chip) chip.classList.remove('busy');
      });
  }

  (function initWx() {
    const sel = $('wxCity');
    if (!sel) return;
    CITIES.forEach(c => { const o = document.createElement('option'); o.value = c.q; o.textContent = c.n; sel.appendChild(o); });
    const saved = lsGet('pc.wx.city', 'Jingmen');
    if (CITIES.some(c => c.q === saved)) wxCityQ = saved;
    sel.value = wxCityQ;
    sel.onchange = () => {
      wxCityQ = sel.value;
      lsSet('pc.wx.city', wxCityQ);
      paintWx(lsGet(WX_KEY + wxCityQ, null) || { city: cityName(wxCityQ), temp: '—', desc: '读取中', icon: '☁' });
      loadWx();
    };
    $('wxRefresh').onclick = e => { e.stopPropagation(); loadWx(); };
    paintWx(lsGet(WX_KEY + wxCityQ, null));
    loadWx();
    setInterval(loadWx, 30 * 60 * 1000);
  })();

  function dayOnly(d) { return new Date(d.getFullYear(), d.getMonth(), d.getDate()); }
  function daysBetween(a, b) { return Math.round((dayOnly(b).getTime() - dayOnly(a).getTime()) / 86400000); }

  function nextNewYear() {
    const y = TODAY.getFullYear(), jan1 = new Date(y, 0, 1), dd = daysBetween(TODAY, jan1);
    if (dd === 0) return jan1;
    return dd > 0 ? jan1 : new Date(y + 1, 0, 1);
  }

  function nextSpring() {
    const base = dayOnly(TODAY);
    for (let k = 0; k <= 420; k++) {
      const d = new Date(base.getTime() + k * 86400000);
      const l = lunarOf(d);
      if (!l.leap && l.mn === 1 && l.dn === 1) return d;
    }
    return null;
  }

  function renderCounts() {
    const c = $('counts');
    if (!c) return;
    c.innerHTML = '';
    [{ n: '元旦', d: nextNewYear() }, { n: '春节', d: nextSpring() }].forEach((it, i) => {
      if (i) { const sp = document.createElement('span'); sp.className = 'sep'; c.appendChild(sp); }
      const s = document.createElement('span');
      s.className = 'ct';
      if (!it.d) { s.textContent = '距' + it.n + ' —'; }
      else {
        const dd = daysBetween(TODAY, it.d);
        s.title = it.n + ' ' + it.d.getFullYear() + ' 年 ' + (it.d.getMonth() + 1) + ' 月 ' + it.d.getDate() + ' 日';
        s.innerHTML = dd === 0 ? ('今天 · ' + it.n) : ('距' + it.n + ' <b>' + dd + '</b> 天');
      }
      c.appendChild(s);
    });
  }

  /* ================= 导航 ================= */
  function gotoDate(date) {
    const y = date.getFullYear();
    if (YEARS.indexOf(y) >= 0 && y !== state.year) { state.year = y; }
    state.month = date.getMonth() + 1;
    state.day = date.getDate();
    state.view = 'day';
    renderAll();
  }

  function renderAll() {
    renderHeader();
    renderRail();
    renderStage();
    renderPanel();
  }

  $('yrPrev').onclick = () => { if (state.year > YEARS[0]) { state.year--; stopSpeak(); renderAll(); } };
  $('yrNext').onclick = () => { if (state.year < YEARS[YEARS.length - 1]) { state.year++; stopSpeak(); renderAll(); } };
  $('btnToday').onclick = () => {
    const y = TODAY.getFullYear();
    if (YEARS.indexOf(y) < 0) { state.year = YEARS[0]; }
    else state.year = y;
    state.month = TODAY.getMonth() + 1; state.day = TODAY.getDate(); state.view = 'day';
    renderAll();
  };

  document.addEventListener('keydown', e => {
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
      if (state.view !== 'day') return;
      const d = new Date(state.year, state.month - 1, state.day + (e.key === 'ArrowRight' ? 1 : -1));
      gotoDate(d);
    } else if (e.key === 'Escape' && state.view === 'day') {
      state.view = 'month'; renderAll();
    }
  });

  window.addEventListener('beforeunload', stopSpeak);
  renderCounts();
  renderAll();
})();
