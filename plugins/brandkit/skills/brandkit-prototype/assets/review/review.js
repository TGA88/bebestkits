// Review page that scripts/new_review.py writes. The page data is the JSON in #rv-data.
// Answers autosave in localStorage; "Send" downloads feedback-<name>.json (format: references/review.md).
document.addEventListener('DOMContentLoaded', () => {
  const D = JSON.parse(document.getElementById('rv-data').textContent);
  const TH = {
    title: 'ทบทวน prototype', round: 'รอบที่', lead: 'ดูทีละหน้า บอกว่าถูกแล้วหรือต้องแก้ ตอบข้อที่ต้องยืนยัน แล้วกด "ส่งความเห็น" ความเห็นบันทึกในเบราว์เซอร์นี้อัตโนมัติ ปิดแล้วกลับมาทำต่อได้',
    who: 'ชื่อผู้ทบทวน', whoHint: 'ชื่อหรือตำแหน่ง เช่น สมศรี ฝ่ายจัดซื้อ', tabPages: 'หน้าจอ', tabItems: 'ข้อที่ต้องยืนยัน', tabGeneral: 'ความเห็นทั่วไป',
    pageQ: 'หน้านี้ถูกต้องไหม', ok: 'ถูกแล้ว', change: 'ต้องแก้', pageNote: 'ต้องแก้ตรงไหน หรือควรเป็นแบบไหน (เว้นว่างได้ถ้าถูกแล้ว)',
    yes: 'ใช่', no: 'ไม่ใช่', unsure: 'ไม่แน่ใจ', itemNote: 'ถ้าไม่ใช่ ที่ถูกเป็นอย่างไร', seePage: 'ดูหน้า',
    general: 'เรื่องอื่นที่อยากบอก', generalHint: 'สิ่งที่ไม่ได้อยู่ในหน้าใดหน้าหนึ่ง เช่น ขั้นตอนที่ขาดไป หรือหน้าที่ควรมีเพิ่ม',
    newTab: 'เปิดแท็บใหม่', phone: 'มือถือ', progress: (a, b, c, d) => `ตอบแล้ว ${a}/${b} หน้า · ${c}/${d} ข้อ`,
    copy: 'คัดลอกเป็นข้อความ', send: 'ส่งความเห็น', copied: 'คัดลอกแล้ว วางในแชทหรืออีเมลได้เลย',
    needName: 'ใส่ชื่อผู้ทบทวนก่อนส่ง', nothing: 'ยังไม่ได้ตอบอะไรเลย ส่งเลยไหม', nothingOk: 'ส่ง', cancel: 'ยกเลิก',
    sentTitle: 'บันทึกไฟล์ความเห็นแล้ว', sent: f => `ไฟล์ ${f} อยู่ในโฟลเดอร์ดาวน์โหลด ส่งไฟล์นี้ให้ผู้ทำ prototype หรือกด "คัดลอกเป็นข้อความ" แล้ววางในแชทก็ได้`,
    prev: 'รอบที่แล้ว', noItems: 'รอบนี้ไม่มีข้อที่ต้องยืนยัน', none: '—', reviewer: 'ผู้ทบทวน', pages: 'หน้าจอ', items: 'ข้อที่ต้องยืนยัน',
  };
  const EN = {
    title: 'Prototype review', round: 'Round', lead: 'Go through each page, say whether it is right or needs a change, answer the questions to confirm, then press "Send feedback". Your answers are kept in this browser, so you can close it and come back.',
    who: 'Your name', whoHint: 'Name or role, e.g. Sam, Purchasing', tabPages: 'Screens', tabItems: 'To confirm', tabGeneral: 'Anything else',
    pageQ: 'Is this page right?', ok: 'Right', change: 'Needs a change', pageNote: 'What should change, or how should it be (leave empty if it is right)',
    yes: 'Yes', no: 'No', unsure: 'Not sure', itemNote: 'If not, what is right?', seePage: 'See page',
    general: 'Anything else', generalHint: 'Things that are not about one page, such as a missing step or a page that should be added',
    newTab: 'Open in new tab', phone: 'Phone', progress: (a, b, c, d) => `Answered ${a}/${b} pages · ${c}/${d} questions`,
    copy: 'Copy as text', send: 'Send feedback', copied: 'Copied. Paste it into a chat or an e-mail.',
    needName: 'Enter your name before sending', nothing: 'Nothing is answered yet. Send anyway?', nothingOk: 'Send', cancel: 'Cancel',
    sentTitle: 'Feedback file saved', sent: f => `${f} is in your Downloads folder. Send it to whoever made the prototype, or press "Copy as text" and paste it into a chat.`,
    prev: 'Last round', noItems: 'Nothing to confirm in this round', none: '—', reviewer: 'Reviewer', pages: 'Screens', items: 'To confirm',
  };
  const T = D.lang === 'en' ? EN : TH;
  const KEY = D.key;
  const $ = (sel, root = document) => root.querySelector(sel);
  const h = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
  const icon = (name) => { const i = h('i'); i.setAttribute('data-ds-icon', name); return i; };

  // ---------- state ----------
  const S = Object.assign({ reviewer: '', pages: {}, items: {}, general: '', current: 0 }, JSON.parse(localStorage.getItem(KEY) || '{}'));
  const save = () => { localStorage.setItem(KEY, JSON.stringify(S)); progress(); };
  const allItems = D.groups.flatMap(g => g.items.map(it => Object.assign({ group: g.name }, it)));

  // ---------- header ----------
  document.title = T.title + ' · ' + D.title;
  $('#rv-title').textContent = T.title + ': ' + D.title;
  $('#rv-lead').textContent = T.round + ' ' + D.round + ' · ' + T.lead;
  $('#rv-who-label').textContent = T.who;
  const who = $('#rv-who');
  who.placeholder = T.whoHint; who.value = S.reviewer;
  who.addEventListener('input', () => { S.reviewer = who.value; save(); });
  $('#rv-copy').append(icon('copy'), document.createTextNode(T.copy));
  $('#rv-send').append(icon('download'), document.createTextNode(T.send));

  // ---------- helpers ----------
  function seg(options, value, onPick) {
    const g = h('div', 'ds-segmented rv-seg'); g.setAttribute('role', 'group');
    options.forEach(([v, label]) => {
      const b = h('button', null, label); b.type = 'button'; b.dataset.v = v;
      b.setAttribute('aria-pressed', String(value === v));
      b.addEventListener('click', () => {
        const on = b.getAttribute('aria-pressed') !== 'true';
        g.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', String(on && x === b)));
        onPick(on ? v : null);
      });
      g.appendChild(b);
    });
    return g;
  }
  function note(value, placeholder, rows, onInput) {
    const t = h('textarea', 'ds-textarea rv-note'); t.rows = rows; t.placeholder = placeholder; t.value = value || '';
    t.addEventListener('input', () => onInput(t.value));
    return t;
  }
  const label = v => ({ ok: T.ok, change: T.change, yes: T.yes, no: T.no, unsure: T.unsure })[v] || T.none;
  function prevBox(list, field) {
    if (!list || !list.length) return null;
    const box = h('div', 'rv-prev');
    box.appendChild(h('div', null, T.prev + ' (' + T.round + ' ' + D.prevRound + ')'));
    list.forEach(p => {
      const row = h('p');
      row.append(h('b', null, (p.reviewer || T.reviewer) + ': '), document.createTextNode(label(p[field]) + (p.comment ? ' — ' + p.comment : '')));
      box.appendChild(row);
    });
    return box;
  }

  // ---------- pages ----------
  const list = $('#rv-page-list'), frameBox = $('#rv-frame');
  const pageButtons = D.pages.map((p, i) => {
    const b = h('button', 'rv-page-btn'); b.type = 'button';
    const name = h('span', 'rv-page-name'); name.append(document.createTextNode(p.title || p.path), h('span', 'rv-page-path', p.path));
    b.append(name, h('span', 'ds-badge'));
    b.addEventListener('click', () => showPage(i));
    list.appendChild(b);
    return b;
  });
  function badge(i) {
    const st = (S.pages[D.pages[i].path] || {}).status, el = pageButtons[i].querySelector('.ds-badge');
    el.className = 'ds-badge' + (st === 'ok' ? ' ds-badge-success' : st === 'change' ? ' ds-badge-warning' : '');
    el.textContent = st ? label(st) : '·';
  }
  function showPage(i) {
    i = Math.max(0, Math.min(D.pages.length - 1, i));
    S.current = i; save();
    pageButtons.forEach((b, j) => b.setAttribute('aria-current', String(i === j)));
    const p = D.pages[i], a = S.pages[p.path] = S.pages[p.path] || {};
    frameBox.replaceChildren();
    const card = h('div', 'rv-frame');
    const bar = h('div', 'rv-frame-bar');
    bar.appendChild(h('span', 'rv-frame-title', (p.title || p.path) + '  ·  ' + p.path));
    const phone = h('button', 'ds-btn ds-btn-sm ds-btn-ghost'); phone.type = 'button'; phone.setAttribute('aria-pressed', 'false');
    phone.append(icon('rows'), document.createTextNode(T.phone));
    phone.addEventListener('click', () => { const on = !card.classList.contains('is-phone'); card.classList.toggle('is-phone', on); phone.setAttribute('aria-pressed', String(on)); });
    const open = h('a', 'ds-btn ds-btn-sm ds-btn-ghost'); open.href = p.src; open.target = '_blank'; open.rel = 'noopener';
    open.append(icon('link'), document.createTextNode(T.newTab));
    bar.append(phone, open);
    const fr = h('iframe'); fr.src = p.src; fr.title = p.title || p.path;
    const ans = h('div', 'rv-answer');
    const row = h('div', 'rv-answer-row');
    row.append(h('span', 'rv-q', T.pageQ), seg([['ok', T.ok], ['change', T.change]], a.status, v => { a.status = v; save(); badge(i); }));
    ans.appendChild(row);
    const prev = prevBox(D.prevPages[p.path], 'status'); if (prev) ans.appendChild(prev);
    ans.appendChild(note(a.comment, T.pageNote, 2, v => { a.comment = v; save(); }));
    card.append(bar, ans, fr);
    frameBox.appendChild(card);
    ds.renderIcons(card);
  }
  D.pages.forEach((p, i) => badge(i));

  // ---------- items to confirm ----------
  const groupsBox = $('#rv-groups');
  if (!allItems.length) groupsBox.appendChild(h('div', 'ds-card rv-empty', T.noItems));
  let n = 0;
  D.groups.forEach(g => {
    if (!g.items.length) return;
    const card = h('section', 'ds-card');
    const head = h('div', 'ds-card-header'); head.appendChild(h('h2', 'ds-card-title', g.name)); card.appendChild(head);
    const ol = h('ol', 'rv-items');
    g.items.forEach(it => {
      n += 1;
      const a = S.items[it.id] = S.items[it.id] || {};
      const li = h('li', 'rv-item' + (a.answer ? ' is-answered' : ''));
      const top = h('div', 'rv-item-head');
      top.append(h('span', 'rv-num', String(n)), h('div', 'rv-item-text', it.text));
      const body = h('div', 'rv-item-body');
      const row = h('div', 'rv-answer-row');
      row.appendChild(seg([['yes', T.yes], ['no', T.no], ['unsure', T.unsure]], a.answer, v => { a.answer = v; li.classList.toggle('is-answered', !!v); save(); }));
      const pi = it.page ? D.pages.findIndex(p => p.path === it.page.split('#')[0]) : -1;
      if (pi >= 0) {
        const see = h('button', 'ds-btn ds-btn-sm ds-btn-ghost'); see.type = 'button';
        see.append(icon('eye'), document.createTextNode(T.seePage + ' ' + it.page));
        see.addEventListener('click', () => { $('#rv-tab-pages').click(); showPage(pi); window.scrollTo({ top: 0, behavior: 'smooth' }); });
        row.appendChild(see);
      }
      body.appendChild(row);
      const prev = prevBox(it.prev, 'answer'); if (prev) body.appendChild(prev);
      body.appendChild(note(a.comment, T.itemNote, 2, v => { a.comment = v; save(); }));
      li.append(top, body);
      ol.appendChild(li);
    });
    card.appendChild(ol);
    groupsBox.appendChild(card);
  });

  // ---------- general ----------
  $('#rv-general-label').textContent = T.general;
  $('#rv-general-hint').textContent = T.generalHint;
  const gen = $('#rv-general');
  gen.value = S.general;
  gen.addEventListener('input', () => { S.general = gen.value; save(); });
  const gprev = (D.prevGeneral || []).filter(p => p.general);
  if (gprev.length) {
    const box = h('div', 'rv-prev'); box.appendChild(h('div', null, T.prev + ' (' + T.round + ' ' + D.prevRound + ')'));
    gprev.forEach(p => { const r = h('p'); r.append(h('b', null, (p.reviewer || T.reviewer) + ': '), document.createTextNode(p.general)); box.appendChild(r); });
    gen.parentElement.after(box);
  }

  // ---------- tabs, progress ----------
  $('#rv-tab-pages').textContent = T.tabPages + ' (' + D.pages.length + ')';
  $('#rv-tab-items').textContent = T.tabItems + ' (' + allItems.length + ')';
  $('#rv-tab-general').textContent = T.tabGeneral;
  function progress() {
    const a = D.pages.filter(p => (S.pages[p.path] || {}).status).length;
    const c = allItems.filter(it => (S.items[it.id] || {}).answer).length;
    $('#rv-progress').textContent = T.progress(a, D.pages.length, c, allItems.length);
  }

  // ---------- output ----------
  function feedback() {
    return {
      kind: 'brandkit-review', version: 1, lang: D.lang, project: D.project, title: D.title, round: D.round,
      reviewer: S.reviewer.trim(), submitted_at: new Date().toISOString(),
      pages: D.pages.map(p => { const a = S.pages[p.path] || {}; return { page: p.path, title: p.title, status: a.status || null, comment: (a.comment || '').trim() }; }),
      items: allItems.map(it => { const a = S.items[it.id] || {}; return { id: it.id, group: it.group, text: it.text, page: it.page || null, answer: a.answer || null, comment: (a.comment || '').trim() }; }),
      general: S.general.trim(),
    };
  }
  function asText(f) {
    const lines = [T.title + ': ' + f.title + ' · ' + T.round + ' ' + f.round, T.reviewer + ': ' + (f.reviewer || T.none), '', '## ' + T.pages];
    f.pages.forEach(p => lines.push('- ' + (p.title || p.page) + ' (' + p.page + '): ' + label(p.status) + (p.comment ? ' — ' + p.comment : '')));
    if (f.items.length) {
      lines.push('', '## ' + T.items);
      f.items.forEach((it, i) => lines.push((i + 1) + '. ' + it.text + '\n   → ' + label(it.answer) + (it.comment ? ' — ' + it.comment : '')));
    }
    if (f.general) lines.push('', '## ' + T.general, f.general);
    return lines.join('\n');
  }
  $('#rv-copy').addEventListener('click', async () => {
    const text = asText(feedback());
    try { await navigator.clipboard.writeText(text); }
    catch (e) {
      const t = h('textarea'); t.value = text; document.body.appendChild(t); t.select(); document.execCommand('copy'); t.remove();
    }
    ds.toast(T.copied, { type: 'success' });
  });
  $('#rv-send').addEventListener('click', async () => {
    const f = feedback();
    if (!f.reviewer) { ds.toast(T.needName, { type: 'warning' }); who.focus(); return; }
    const answered = f.pages.some(p => p.status || p.comment) || f.items.some(it => it.answer || it.comment) || f.general;
    if (!answered && !(await ds.confirm({ title: T.nothing, ok: T.nothingOk, cancel: T.cancel }))) return;
    const name = 'feedback-' + f.reviewer.replace(/[\\/:*?"<>|\s]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 40) + '.json';
    const url = URL.createObjectURL(new Blob([JSON.stringify(f, null, 2)], { type: 'application/json' }));
    const link = Object.assign(document.createElement('a'), { href: url, download: name });
    document.body.appendChild(link); link.click(); link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    ds.result({ type: 'success', title: T.sentTitle, message: T.sent(name) });
  });

  progress();
  if (D.pages.length) showPage(S.current || 0);
  ds.renderIcons(document.body);
});
