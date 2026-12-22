/* Brandkit forms: combobox, character counter, upload, wizard, result dialog.

   <select data-ds-combobox>                    searchable single select (data-ds-search="false" to hide search)
                                                the select's id moves to the visible button (so <label for> works);
                                                the select itself becomes id="<id>-native": find it by name, not id
   <select data-ds-combobox multiple>           multi select with tags, select all / clear
                                                changed it from code? select.dispatchEvent(new Event('ds-sync'))
   <textarea maxlength="200" data-ds-count>     "12/200" counter under the field
   <div data-ds-upload data-accept=".pdf,.xlsx" data-max-files="5" data-max-size="25">   (MB; upload is simulated)
                                                a rejected file shows its reason until the next files are added
   <div data-ds-wizard>                         .ds-steps + [data-ds-step] panels + data-ds-next / data-ds-prev / data-ds-finish
   <input type="radio" required data-err-required="เลือกประเภทบัญชี">   on any one radio of a group: when the group is
                                                checked (wizard Next, form submit, checkValidity()) with nothing
                                                chosen, the kit writes this text in the group's .ds-error (from
                                                aria-describedby of the radiogroup / fieldset or a radio, else the
                                                .ds-error next to the group, else a new one) and marks the group
                                                aria-invalid; choosing a radio or form.reset() clears it
   ds.result({type: 'success'|'error'|'warning', title, message, ok}) -> Promise
*/
(function () {
  'use strict';
  const ds = window.ds;
  const esc = ds._esc;
  const th = () => (document.documentElement.lang || 'th').startsWith('th');
  const T = (thai, eng) => (th() ? thai : eng);
  let uid = 0;
  const nextId = p => p + '-' + (++uid);

  // ======================= combobox =======================
  function enhanceCombobox(select) {
    if (select.dataset.dsDone) return;
    select.dataset.dsDone = '1';
    const multi = select.multiple;
    const searchable = select.dataset.dsSearch !== 'false';
    const emptyOpt = [...select.options].find(o => o.value === '');
    const placeholder = select.dataset.placeholder || (emptyOpt ? emptyOpt.text : T('เลือก…', 'Select…'));

    const box = document.createElement('div');
    box.className = 'ds-combobox';
    const trigger = document.createElement('button');
    trigger.type = 'button';
    trigger.className = 'ds-combobox-trigger';
    trigger.setAttribute('aria-haspopup', 'listbox');
    trigger.setAttribute('aria-expanded', 'false');
    if (select.id) { trigger.id = select.id; select.id = select.id + '-native'; }
    const panel = document.createElement('div');
    panel.className = 'ds-panel ds-combobox-panel';
    panel.hidden = true;
    const listId = nextId('ds-list');
    panel.innerHTML = (searchable ? '<div class="ds-combobox-search"><div class="ds-input-group"><span class="ds-input-icon">' + ds.icon('search') +
      '</span><input class="ds-input" type="text" autocomplete="off" placeholder="' + esc(T('พิมพ์เพื่อค้นหา', 'Type to search')) + '"></div></div>' : '') +
      '<ul class="ds-combobox-list" role="listbox" id="' + listId + '"' + (multi ? ' aria-multiselectable="true"' : '') + '></ul>' +
      (multi ? '<div class="ds-combobox-footer"><span></span><span class="ds-row"><button type="button" class="ds-btn ds-btn-ghost ds-btn-sm" data-act="all">' +
        T('เลือกทั้งหมด', 'Select all') + '</button><button type="button" class="ds-btn ds-btn-ghost ds-btn-sm" data-act="clear">' + T('ล้าง', 'Clear') + '</button></span></div>' : '');
    trigger.setAttribute('aria-controls', listId);
    select.style.display = 'none';
    select.parentNode.insertBefore(box, select);
    box.append(trigger, panel, select);
    const search = panel.querySelector('input');
    const list = panel.querySelector('ul');
    let active = -1, items = [];

    function options() { return [...select.options].filter(o => o.value !== '' || !multi).filter(o => !(o.value === '' && o === emptyOpt)); }

    function renderTrigger() {
      trigger.disabled = select.disabled;
      trigger.classList.toggle('is-invalid', select.getAttribute('aria-invalid') === 'true' || select.classList.contains('is-invalid'));
      const sel = options().filter(o => o.selected);
      if (!sel.length) { trigger.innerHTML = '<span class="ds-combobox-placeholder ds-combobox-value">' + esc(placeholder) + '</span>'; return; }
      if (!multi) { trigger.innerHTML = '<span class="ds-combobox-value">' + esc(sel[0].text) + '</span>'; return; }
      const max = +(select.dataset.maxTags || 3);
      trigger.innerHTML = sel.slice(0, max).map(o => '<span class="ds-combobox-tag"><span>' + esc(o.text) + '</span><button type="button" tabindex="-1" aria-label="' +
        esc(T('เอาออก ', 'Remove ') + o.text) + '" data-value="' + esc(o.value) + '">' + ds.icon('x') + '</button></span>').join('') +
        (sel.length > max ? '<span class="ds-combobox-more">+' + (sel.length - max) + '</span>' : '');
    }

    // a page marks the select invalid or disabled after a check: show it on the trigger right away
    new MutationObserver(() => {
      trigger.disabled = select.disabled;
      trigger.classList.toggle('is-invalid', select.getAttribute('aria-invalid') === 'true' || select.classList.contains('is-invalid'));
    }).observe(select, { attributes: true, attributeFilter: ['aria-invalid', 'class', 'disabled'] });

    function highlight(text, qry) {
      if (!qry) return esc(text);
      const i = text.toLowerCase().indexOf(qry.toLowerCase());
      if (i < 0) return esc(text);
      return esc(text.slice(0, i)) + '<mark>' + esc(text.slice(i, i + qry.length)) + '</mark>' + esc(text.slice(i + qry.length));
    }

    function renderList() {
      const qry = search ? search.value.trim() : '';
      let html = '', group = null;
      items = [];
      options().forEach(o => {
        if (qry && !o.text.toLowerCase().includes(qry.toLowerCase())) return;
        const g = o.parentElement.tagName === 'OPTGROUP' ? o.parentElement.label : null;
        if (g !== group && g) html += '<li class="ds-combobox-group" role="presentation">' + esc(g) + '</li>';
        group = g;
        const id = nextId('ds-opt');
        items.push({ o, id });
        html += '<li class="ds-option" role="option" id="' + id + '" aria-selected="' + o.selected + '"' + (o.disabled ? ' aria-disabled="true"' : '') + '>' +
          (multi ? '<span class="ds-option-box">' + (o.selected ? ds.icon('check') : '') + '</span>' : '') +
          '<span style="flex:1">' + highlight(o.text, qry) + '</span>' + (multi ? '' : ds.icon('check', 'ds-option-check')) + '</li>';
      });
      list.innerHTML = html || '<li class="ds-combobox-empty">' + T('ไม่พบรายการ', 'No results') + '</li>';
      if (multi) {
        const n = options().filter(o => o.selected).length;
        panel.querySelector('.ds-combobox-footer > span').textContent = T('เลือก ' + n + ' รายการ', n + ' selected');
      }
      setActive(Math.min(Math.max(active, 0), items.length - 1));
    }

    function setActive(i) {
      active = i;
      items.forEach((it, k) => document.getElementById(it.id).classList.toggle('is-active', k === i));
      const cur = items[i];
      if (cur) {
        (search || trigger).setAttribute('aria-activedescendant', cur.id);
        document.getElementById(cur.id).scrollIntoView({ block: 'nearest' });
      }
    }

    function choose(i) {
      const it = items[i];
      if (!it || it.o.disabled) return;
      if (multi) it.o.selected = !it.o.selected;
      else { options().forEach(o => (o.selected = false)); it.o.selected = true; }
      select.dispatchEvent(new Event('change', { bubbles: true }));
      renderTrigger();
      if (multi) { renderList(); setActive(i); } else close(true);
    }

    function open() {
      if (select.disabled || !panel.hidden) return;
      panel.hidden = false;
      box.classList.add('is-open');
      trigger.setAttribute('aria-expanded', 'true');
      if (search) search.value = '';
      active = Math.max(0, items.findIndex(it => it.o.selected));
      renderList();
      const sel = items.findIndex(it => it.o.selected);
      setActive(sel >= 0 ? sel : 0);
      ds._openFloat(panel, trigger, { align: 'stretch', onClose: () => { panel.hidden = true; box.classList.remove('is-open'); trigger.setAttribute('aria-expanded', 'false'); } });
      (search || trigger).focus();
    }
    function close(focus) {
      ds._closeFloat(panel);
      if (focus) trigger.focus();
    }

    trigger.addEventListener('click', e => {
      const rm = e.target.closest('.ds-combobox-tag button');
      if (rm) {
        e.stopPropagation();
        const o = options().find(x => x.value === rm.dataset.value);
        if (o) { o.selected = false; select.dispatchEvent(new Event('change', { bubbles: true })); renderTrigger(); if (!panel.hidden) renderList(); }
        return;
      }
      if (panel.hidden) open(); else close(true);
    });
    list.addEventListener('mousedown', e => e.preventDefault());
    list.addEventListener('click', e => {
      const li = e.target.closest('.ds-option');
      if (li) choose(items.findIndex(it => it.id === li.id));
    });
    list.addEventListener('mousemove', e => {
      const li = e.target.closest('.ds-option');
      if (li) { const i = items.findIndex(it => it.id === li.id); if (i !== active) setActive(i); }
    });
    panel.addEventListener('click', e => {
      const b = e.target.closest('[data-act]');
      if (!b) return;
      const qry = search ? search.value.trim().toLowerCase() : '';
      options().forEach(o => { if (!o.disabled && (!qry || o.text.toLowerCase().includes(qry))) o.selected = b.dataset.act === 'all'; });
      select.dispatchEvent(new Event('change', { bubbles: true }));
      renderTrigger(); renderList();
    });
    function keys(e) {
      if (panel.hidden) {
        if (['ArrowDown', 'ArrowUp', 'Enter', ' '].includes(e.key)) { e.preventDefault(); open(); }
        else if (e.key.length === 1 && search) { open(); search.value = e.key; renderList(); e.preventDefault(); }
        return;
      }
      if (e.key === 'ArrowDown') { e.preventDefault(); setActive(Math.min(active + 1, items.length - 1)); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); setActive(Math.max(active - 1, 0)); }
      else if (e.key === 'Enter') { e.preventDefault(); choose(active); }
      else if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); close(true); }
      else if (e.key === 'Tab') close(false);
    }
    trigger.addEventListener('keydown', keys);
    if (search) {
      search.addEventListener('keydown', keys);
      search.addEventListener('input', () => { active = 0; renderList(); ds._place(panel, trigger, 'stretch'); });
    }
    document.addEventListener('mousedown', e => { if (!panel.hidden && !box.contains(e.target)) close(false); });
    select.addEventListener('change', renderTrigger);
    // after changing the <select> from code: select.dispatchEvent(new Event('ds-sync'))
    select.addEventListener('ds-sync', () => { renderTrigger(); if (!panel.hidden) renderList(); });
    renderTrigger();
  }

  // ======================= character counter =======================
  function enhanceCounter(el) {
    if (el.dataset.dsDone) return;
    el.dataset.dsDone = '1';
    const max = +el.getAttribute('maxlength') || 0;
    const footer = document.createElement('div');
    footer.className = 'ds-field-footer';
    const next = el.closest('.ds-input-group') ? el.closest('.ds-input-group').nextElementSibling : el.nextElementSibling;
    (el.closest('.ds-input-group') || el).after(footer);
    if (next && next.matches('.ds-hint, .ds-error')) footer.appendChild(next);
    const c = document.createElement('span');
    c.className = 'ds-counter';
    c.setAttribute('aria-live', 'polite');
    footer.appendChild(c);
    const upd = () => {
      const n = el.value.length;
      c.textContent = max ? n.toLocaleString() + '/' + max.toLocaleString() : n.toLocaleString();
      c.classList.toggle('is-full', max && n >= max);
    };
    el.addEventListener('input', upd);
    upd();
  }

  // ======================= upload (simulated) =======================
  const fmtSize = b => b < 1024 ? b + ' B' : b < 1048576 ? (b / 1024).toFixed(0) + ' KB' : (b / 1048576).toFixed(1) + ' MB';
  function enhanceUpload(root) {
    if (root.dataset.dsDone) return;
    root.dataset.dsDone = '1';
    root.classList.add('ds-upload');
    const accept = (root.dataset.accept || '').split(',').map(s => s.trim().toLowerCase()).filter(Boolean);
    const maxFiles = +(root.dataset.maxFiles || 10), maxMB = +(root.dataset.maxSize || 25);
    const files = [];
    try { JSON.parse(root.dataset.files || '[]').forEach(f => files.push({ name: f.name, size: f.size || 0, url: f.url, done: true })); } catch (e) { console.warn('[ds] data-files is not JSON'); }
    root.innerHTML = '<div class="ds-dropzone" role="button" tabindex="0">' + ds.icon('upload') +
      '<strong>' + T('ลากไฟล์มาวาง หรือ <u>เลือกไฟล์</u>', 'Drop files here or <u>browse</u>') + '</strong>' +
      '<span class="ds-caption">' + esc((accept.length ? accept.join(', ') + ' · ' : '') + T('ไม่เกิน ' + maxMB + ' MB ต่อไฟล์ · สูงสุด ' + maxFiles + ' ไฟล์', 'up to ' + maxMB + ' MB each · max ' + maxFiles + ' files')) + '</span>' +
      '</div><input type="file" hidden multiple' + (accept.length ? ' accept="' + esc(accept.join(',')) + '"' : '') + '><ul class="ds-file-list"></ul>';
    const zone = root.querySelector('.ds-dropzone'), input = root.querySelector('input'), list = root.querySelector('ul');
    const full = () => files.filter(f => !f.error).length >= maxFiles;

    function render() {
      list.innerHTML = files.map((f, i) => {
        const ext = (f.name.split('.').pop() || '').slice(0, 4);
        const meta = f.error ? f.error : f.done ? fmtSize(f.size) + ' · ' + T('อัปโหลดแล้ว', 'Uploaded') : T('กำลังอัปโหลด… ', 'Uploading… ') + Math.round(f.progress) + '%';
        return '<li class="ds-file' + (f.error ? ' is-error' : '') + '"><span class="ds-file-icon">' + esc(ext) + '</span><div class="ds-file-body">' +
          (f.url ? '<a class="ds-file-name" href="' + esc(f.url) + '" target="_blank" rel="noopener">' + esc(f.name) + '</a>' : '<span class="ds-file-name" title="' + esc(f.name) + '">' + esc(f.name) + '</span>') +
          '<span class="ds-file-meta">' + esc(meta) + '</span>' + (!f.done && !f.error ? '<div class="ds-progress"><span style="width:' + f.progress + '%"></span></div>' : '') +
          '</div><button type="button" class="ds-btn ds-btn-ghost ds-btn-icon ds-btn-sm" data-i="' + i + '" aria-label="' + esc(T('ลบ ', 'Remove ') + f.name) + '">' + ds.icon(f.done || f.error ? 'trash' : 'x') + '</button></li>';
      }).join('');
      zone.classList.toggle('is-disabled', full());
      zone.setAttribute('aria-disabled', String(full()));
      root.dispatchEvent(new CustomEvent('ds-upload-change', { bubbles: true, detail: { files: files.filter(f => f.done).map(f => ({ name: f.name, size: f.size })) } }));
    }
    function add(fileList) {
      // a rejected file from an earlier try leaves the list: errors are about the files just added
      for (let i = files.length; i--;) if (files[i].error) files.splice(i, 1);
      [...fileList].forEach(file => {
        const ext = '.' + (file.name.split('.').pop() || '').toLowerCase();
        const f = { name: file.name, size: file.size, progress: 0, done: false };
        if (full()) f.error = T('ครบจำนวนไฟล์สูงสุดแล้ว', 'File limit reached');
        else if (accept.length && !accept.includes(ext)) f.error = T('ไม่รองรับไฟล์ประเภทนี้ (' + accept.join(', ') + ')', 'File type not allowed (' + accept.join(', ') + ')');
        else if (file.size > maxMB * 1048576) f.error = T('ไฟล์ใหญ่เกิน ' + maxMB + ' MB', 'Larger than ' + maxMB + ' MB');
        files.push(f);
        if (!f.error) {
          const tick = setInterval(() => {
            f.progress = Math.min(100, f.progress + 18 + Math.random() * 20);
            if (f.progress >= 100) { f.done = true; clearInterval(tick); }
            render();
          }, 180);
        }
      });
      render();
    }
    zone.addEventListener('click', () => { if (!full()) input.click(); });
    zone.addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && !full()) { e.preventDefault(); input.click(); } });
    input.addEventListener('change', () => { add(input.files); input.value = ''; });
    zone.addEventListener('dragover', e => { e.preventDefault(); if (!full()) zone.classList.add('is-over'); });
    zone.addEventListener('dragleave', () => zone.classList.remove('is-over'));
    zone.addEventListener('drop', e => { e.preventDefault(); zone.classList.remove('is-over'); if (!full()) add(e.dataTransfer.files); });
    list.addEventListener('click', e => {
      const b = e.target.closest('button[data-i]');
      if (b) { files.splice(+b.dataset.i, 1); render(); }
    });
    render();
  }

  // ======================= wizard =======================
  function enhanceWizard(root) {
    if (root.dataset.dsDone) return;
    root.dataset.dsDone = '1';
    root.classList.add('ds-wizard');
    const steps = [...root.querySelectorAll('.ds-steps > .ds-step')];
    const panels = [...root.querySelectorAll('[data-ds-step]')];
    const progress = root.querySelector('.ds-wizard-progress');
    let cur = Math.max(0, steps.findIndex(s => s.classList.contains('is-current')));
    function show(i) {
      cur = Math.max(0, Math.min(i, panels.length - 1));
      panels.forEach((p, k) => (p.hidden = k !== cur));
      steps.forEach((s, k) => {
        s.classList.toggle('is-done', k < cur);
        s.classList.toggle('is-current', k === cur);
        s.setAttribute('aria-current', k === cur ? 'step' : 'false');
        s.style.cursor = k < cur ? 'pointer' : '';
      });
      root.querySelectorAll('[data-ds-prev]').forEach(b => (b.hidden = cur === 0));
      root.querySelectorAll('[data-ds-next]').forEach(b => (b.hidden = cur === panels.length - 1));
      root.querySelectorAll('[data-ds-finish]').forEach(b => (b.hidden = cur !== panels.length - 1));
      if (progress) progress.textContent = T('ขั้นที่ ' + (cur + 1) + ' จาก ' + panels.length, 'Step ' + (cur + 1) + ' of ' + panels.length);
      root.dispatchEvent(new CustomEvent('ds-step', { bubbles: true, detail: { index: cur } }));
    }
    function valid() {
      let ok = true, first = null;
      panels[cur].querySelectorAll('input, select, textarea').forEach(f => {
        if (f.type === 'hidden' || f.closest('[hidden]')) return;
        const bad = !f.checkValidity();
        f.setAttribute('aria-invalid', String(bad));
        const trig = f.closest('.ds-combobox') && f.closest('.ds-combobox').querySelector('.ds-combobox-trigger');
        if (trig) trig.classList.toggle('is-invalid', bad);
        if (bad && !first) first = trig || f;
        ok = ok && !bad;
      });
      if (first) first.focus();
      return ok;
    }
    root.addEventListener('click', e => {
      if (e.target.closest('[data-ds-next]')) { if (valid()) show(cur + 1); }
      else if (e.target.closest('[data-ds-prev]')) show(cur - 1);
      else {
        const s = e.target.closest('.ds-steps > .ds-step');
        if (s && steps.indexOf(s) < cur) show(steps.indexOf(s));
      }
    });
    show(cur);
  }

  // ======================= radio group error =======================
  // One message for the whole group, from data-err-required on any of its radios. The invalid event
  // fires on every radio of the group, after the page's own click handlers, so this text is the last word.
  function radiosOf(r) {
    const all = r.form ? [...r.form.elements] : [...document.querySelectorAll('input[type="radio"]')].filter(x => !x.form);
    return all.filter(x => x.type === 'radio' && x.name === r.name);
  }
  function groupBox(radios) {
    return radios[0].closest('[role="radiogroup"], fieldset');
  }
  function groupError(radios, make) {
    const box = groupBox(radios);
    const ids = [box, ...radios].filter(Boolean).map(el => el.getAttribute('aria-describedby') || '').join(' ').split(/\s+/).filter(Boolean);
    for (const id of ids) { const el = document.getElementById(id); if (el && el.classList.contains('ds-error')) return el; }
    if (box) {
      const near = box.querySelector(':scope > .ds-error') || (box.parentElement && box.parentElement.querySelector(':scope > .ds-error'));
      if (near) return near;
    }
    if (!make) return null;
    const err = document.createElement('span');
    err.className = 'ds-error';
    err.id = nextId('ds-radio-err');
    const owners = box ? [box] : radios;
    owners.forEach(el => el.setAttribute('aria-describedby', ((el.getAttribute('aria-describedby') || '') + ' ' + err.id).trim()));
    const after = box || radios[radios.length - 1].closest('label') || radios[radios.length - 1];
    after.after(err);
    return err;
  }
  function markGroup(radios, msg) {
    const box = groupBox(radios);
    radios.forEach(x => x.setAttribute('aria-invalid', String(!!msg)));
    if (box && box.getAttribute('role') === 'radiogroup') box.setAttribute('aria-invalid', String(!!msg));
    const err = groupError(radios, !!msg);
    if (!err) return;
    if (msg) { err.textContent = msg; err.hidden = false; err.dataset.dsGroupErr = '1'; }
    else if (err.dataset.dsGroupErr) { err.textContent = ''; err.hidden = true; delete err.dataset.dsGroupErr; }
  }
  document.addEventListener('invalid', e => {
    const r = e.target;
    if (r.type !== 'radio' || !r.name || !r.validity.valueMissing) return;
    const radios = radiosOf(r);
    const msg = radios.map(x => x.dataset.errRequired).find(Boolean);
    if (msg) markGroup(radios, msg);
  }, true);
  document.addEventListener('change', e => {
    const r = e.target;
    if (r.type !== 'radio' || !r.name) return;
    const radios = radiosOf(r);
    if (radios.some(x => x.dataset.errRequired)) markGroup(radios, '');
  });
  document.addEventListener('reset', e => {
    if (e.defaultPrevented) return;
    const names = new Set([...e.target.elements].filter(x => x.type === 'radio' && x.name && x.dataset.errRequired).map(x => x.name));
    names.forEach(n => markGroup([...e.target.elements].filter(x => x.type === 'radio' && x.name === n), ''));
  });

  // ======================= result dialog =======================
  const RESULT_ICON = { success: 'check', error: 'x', warning: 'alert' };
  let resultSeq = 0;
  function result(opts) {
    const o = Object.assign({ type: 'success', title: '', message: '', ok: T('ตกลง', 'OK') }, opts || {});
    const d = document.createElement('dialog'), id = 'ds-result-' + (++resultSeq);
    d.className = 'ds-dialog ds-dialog-sm';
    d.setAttribute('aria-labelledby', id + '-title');
    if (o.message) d.setAttribute('aria-describedby', id + '-msg');
    d.innerHTML = '<div class="ds-result ds-result-' + esc(o.type) + '"><div class="ds-result-icon">' + ds.icon(RESULT_ICON[o.type] || 'info') + '</div>' +
      '<h2 class="ds-result-title" id="' + id + '-title">' + esc(o.title) + '</h2>' + (o.message ? '<p class="ds-result-message" id="' + id + '-msg">' + esc(o.message) + '</p>' : '') +
      '</div><div class="ds-dialog-footer"><button class="ds-btn ' + (o.type === 'error' ? 'ds-btn-danger' : 'ds-btn-primary') + '" value="ok">' + esc(o.ok) + '</button></div>';
    document.body.appendChild(d);
    return new Promise(resolve => {
      d.addEventListener('click', e => { if (e.target.closest('button[value]')) d.close('ok'); });
      d.addEventListener('close', () => { resolve(); d.remove(); });
      d.showModal();
      d.querySelector('button').focus();
    });
  }

  ds._enhancers.push(root => {
    root.querySelectorAll('select[data-ds-combobox]').forEach(enhanceCombobox);
    root.querySelectorAll('[data-ds-count]').forEach(enhanceCounter);
    root.querySelectorAll('[data-ds-upload]').forEach(enhanceUpload);
    root.querySelectorAll('[data-ds-wizard]').forEach(enhanceWizard);
  });
  Object.assign(ds, { result });
})();
