'use strict';

const el = id => document.getElementById(id);
const storageKey = 'id-kitas-183.language';
const stateKey = 'id-kitas-183.state.v1';
const language = el('language');
const dialog = document.querySelector('dialog');
const toast = el('toast');
const toastText = el('toastText');
const undoBtn = el('undoBtn');

let state = loadState();
let lastUndoSnapshot = null;
let toastTimer = 0;

function showToast(message, options = {}) {
  if (!toast || !toastText) return;
  const durationMs = options.durationMs ?? 1800;
  clearTimeout(toastTimer);
  toastText.textContent = String(message ?? '');
  if (options.canUndo && undoBtn) {
    undoBtn.hidden = false;
    toast.classList.add('has-action');
  } else if (undoBtn) {
    undoBtn.hidden = true;
    toast.classList.remove('has-action');
  }
  if (typeof toast.showPopover === 'function') {
    try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
    try { toast.showPopover(); } catch {}
  }
  toast.classList.add('show');
  toastTimer = setTimeout(() => {
    toast.classList.remove('show', 'has-action');
    if (undoBtn) undoBtn.hidden = true;
    if (typeof toast.hidePopover === 'function') {
      try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
    }
  }, durationMs);
}

function loadState() {
  const baseToday = todayYmd();
  try {
    const raw = localStorage.getItem(stateKey);
    if (!raw) return defaultState(baseToday);
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return defaultState(baseToday);
    return normalizeState(parsed, baseToday);
  } catch {
    return defaultState(baseToday);
  }
}

function saveState() {
  try {
    localStorage.setItem(stateKey, JSON.stringify({ ...state, schemaVersion: 1 }));
  } catch {
    // Ignore storage quota or private mode restrictions cleanly.
  }
}

let choice = matchLanguage(new URLSearchParams(location.search).get('lang'));
try { choice ||= matchLanguage(localStorage.getItem(storageKey)); } catch {}
el('version').textContent = RELEASE;
language.add(new Option('', 'auto'));
for (const [code, text] of Object.entries(messages)) language.add(new Option(text.name, code));

function currentLang() {
  return choice || detectLanguage(navigator.languages, navigator.language);
}

function formatIdr(amount) {
  return 'Rp ' + Math.round(amount).toLocaleString('en-US');
}

function formatCompactIdr(amount) {
  const m = amount / 1000000;
  return 'Rp ' + m.toFixed(1) + (currentLang() === 'id' ? ' Jt' : 'M');
}

function translate() {
  const code = currentLang();
  const t = messages[code];
  document.documentElement.lang = code;
  document.documentElement.dir = 'ltr';
  document.title = t.appTitle;
  el('appTitle').textContent = t.appTitle;
  language.options[0].textContent = t.auto;
  language.value = choice || 'auto';
  for (const id of ['language', 'help', 'close']) {
    const node = el(id);
    if (node) node.setAttribute('aria-label', t[id]);
  }
  const moreApps = el('moreApps');
  if (moreApps) moreApps.setAttribute('aria-label', t.moreAppsAria);
  for (const node of document.querySelectorAll('[data-text]')) {
    const key = node.dataset.text;
    if (Object.hasOwn(t, key)) node.textContent = t[key];
  }
  const fb = el('feedback');
  if (fb) {
    const ver = typeof RELEASE === 'string' ? RELEASE : '';
    const params = new URLSearchParams({ app: 'id-kitas-183', v: ver, lang: code });
    fb.setAttribute('href', 'https://peterkuo.github.io/webApps/feedback/?' + params.toString());
  }
  render();
}

language.onchange = () => {
  choice = matchLanguage(language.value);
  try {
    if (choice) localStorage.setItem(storageKey, choice);
    else localStorage.removeItem(storageKey);
  } catch {}
  if (location.protocol !== 'file:') {
    const url = new URL(location.href);
    url.searchParams.delete('lang');
    history.replaceState(null, '', url);
  }
  translate();
};

window.addEventListener('languagechange', () => { if (!choice) translate(); });
el('help').onclick = () => dialog.showModal();

const shareBtn = el('share');
if (shareBtn) {
  shareBtn.onclick = async () => {
    const t = messages[currentLang()];
    const url = /^https?:$/.test(location.protocol) ? location.origin + location.pathname : '';
    const title = document.title;
    const summary = url ? `${title} — ${url}` : title;
    if (typeof navigator.share === 'function') {
      try {
        await navigator.share(url ? { title, text: title, url } : { title, text: title });
        return;
      } catch (err) {
        if (err && err.name === 'AbortError') return;
      }
    }
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      try {
        await navigator.clipboard.writeText(summary);
        showToast(t.shareCopied);
        return;
      } catch {}
    }
    try {
      const area = document.createElement('textarea');
      area.value = summary;
      area.setAttribute('readonly', '');
      area.style.position = 'fixed';
      area.style.opacity = '0';
      document.body.append(area);
      area.select();
      const ok = document.execCommand('copy');
      area.remove();
      showToast(ok ? t.shareCopied : t.shareFailed);
    } catch {
      showToast(t.shareFailed);
    }
  };
}

function svgEl(tag, attrs = {}, text = '') {
  const node = document.createElementNS('http://www.w3.org/2000/svg', tag);
  for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, String(v));
  if (text) node.textContent = text;
  return node;
}

function renderPresenceSvg(residency) {
  const svg = el('presenceSvg');
  if (!svg) return;
  const W = 640;
  const H = 164;
  const pad = { top: 26, right: 16, bottom: 26, left: 38 };
  const plotW = W - pad.left - pad.right;
  const plotH = H - pad.top - pad.bottom;

  const buckets = residency.monthlyBuckets;
  const maxBar = 31;
  const maxCum = 240;

  const nodes = [];

  // Title inside SVG top-left & threshold label top-right
  const t = messages[currentLang()];
  nodes.push(svgEl('text', {
    x: pad.left, y: 15, fill: '#5b665e', 'font-size': 11, 'font-weight': 600
  }, t.chartTitle));
  nodes.push(svgEl('text', {
    x: W - pad.right, y: 15, 'text-anchor': 'end', fill: '#a63429', 'font-size': 10.5, 'font-weight': 600
  }, t.chartThreshold));

  // Horizontal gridlines for cumulative axis (0, 90, 183)
  for (const val of [0, 90, 183]) {
    const y = pad.top + (1 - val / maxCum) * plotH;
    const isLimit = val === 183;
    nodes.push(svgEl('line', {
      x1: pad.left, y1: y, x2: W - pad.right, y2: y,
      stroke: isLimit ? '#a63429' : '#e2e0d5',
      'stroke-width': isLimit ? 1.5 : 1,
      'stroke-dasharray': isLimit ? '5 4' : 'none'
    }));
    nodes.push(svgEl('text', {
      x: pad.left - 6, y: y + 4, 'text-anchor': 'end',
      fill: isLimit ? '#a63429' : '#5b665e', 'font-size': 10.5,
      'font-weight': isLimit ? 700 : 400
    }, String(val)));
  }

  const slotW = plotW / buckets.length;
  const barW = Math.max(10, slotW * 0.56);
  let cum = 0;
  const polyPts = [];

  for (let i = 0; i < buckets.length; i++) {
    const b = buckets[i];
    cum += b.days;
    const cx = pad.left + (i + 0.5) * slotW;
    const barH = (Math.min(maxBar, b.days) / maxBar) * (plotH * 0.45);
    const barY = pad.top + plotH - barH;
    nodes.push(svgEl('rect', {
      x: cx - barW / 2, y: barY, width: barW, height: Math.max(2, barH), rx: 3,
      fill: b.days > 0 ? '#225443' : '#e2e0d5', 'fill-opacity': b.days > 0 ? 0.25 : 0.7
    }));
    nodes.push(svgEl('text', {
      x: cx, y: H - 8, 'text-anchor': 'middle', fill: '#5b665e', 'font-size': 10.5
    }, b.label));

    const py = pad.top + (1 - Math.min(maxCum, cum) / maxCum) * plotH;
    polyPts.push(`${cx.toFixed(1)},${py.toFixed(1)}`);
  }

  const lineColor = residency.status === 'wpdn' ? '#a63429' : residency.status === 'near' ? '#9a5b13' : '#225443';
  nodes.push(svgEl('polyline', {
    fill: 'none', stroke: lineColor, 'stroke-width': 2.4,
    'stroke-linejoin': 'round', points: polyPts.join(' ')
  }));

  if (polyPts.length) {
    const last = polyPts[polyPts.length - 1].split(',');
    nodes.push(svgEl('circle', {
      cx: last[0], cy: last[1], r: 4.5,
      fill: lineColor, stroke: '#fffef9', 'stroke-width': 2
    }));
  }

  svg.replaceChildren(...nodes);
}

function formatTemplate(tpl, vars) {
  let out = String(tpl || '');
  for (const [k, v] of Object.entries(vars)) out = out.replaceAll('{' + k + '}', String(v));
  return out;
}

function renderPermit(permit) {
  const t = messages[currentLang()];
  el('typeKitas').setAttribute('aria-pressed', String(permit.permitType === 'kitas'));
  el('typeKitap').setAttribute('aria-pressed', String(permit.permitType === 'kitap'));

  if (el('permitExpiry').value !== (state.permitExpiry || '')) {
    el('permitExpiry').value = state.permitExpiry || '';
  }
  if (el('merpExpiry').value !== (state.merpExpiry || '')) {
    el('merpExpiry').value = state.merpExpiry || '';
  }

  const pBadge = el('permitDaysBadge');
  const pPill = el('permitStatusPill');
  if (permit.permitDaysLeft === null) {
    pBadge.textContent = '—';
    pPill.textContent = t.permitUnset;
  } else if (permit.permitDaysLeft < 0) {
    pBadge.textContent = formatTemplate(t.daysExpired, { n: Math.abs(permit.permitDaysLeft) });
    pPill.textContent = formatTemplate(t.permitExpired, { fine: (permit.overstayFineIdr / 1000000).toFixed(0) + 'M' });
  } else {
    pBadge.textContent = formatTemplate(t.daysRemaining, { n: permit.permitDaysLeft });
    if (permit.permitStatus === 'urgent') pPill.textContent = t.permitUrgent;
    else if (permit.permitStatus === 'open') pPill.textContent = t.permitOpen;
    else pPill.textContent = formatTemplate(t.permitActive, { date: permit.windowOpensOn || '' });
  }
  pPill.dataset.status = permit.permitStatus;

  const mBadge = el('merpDaysBadge');
  const mPill = el('merpStatusPill');
  if (permit.merpDaysLeft === null) {
    mBadge.textContent = '—';
    mPill.textContent = t.permitUnset;
  } else if (permit.merpDaysLeft < 0) {
    mBadge.textContent = formatTemplate(t.daysExpired, { n: Math.abs(permit.merpDaysLeft) });
    mPill.textContent = t.merpExpired;
  } else {
    mBadge.textContent = formatTemplate(t.daysRemaining, { n: permit.merpDaysLeft });
    if (permit.merpStatus === 'urgent') mPill.textContent = t.merpUrgent;
    else if (permit.merpStatus === 'open') mPill.textContent = t.merpOpen;
    else mPill.textContent = t.merpActive;
  }
  mPill.dataset.status = permit.merpStatus;

  const warn = el('merpWarning');
  if (permit.merpEarlierDays > 0) {
    warn.hidden = false;
    warn.textContent = formatTemplate(t.merpMismatch, { n: permit.merpEarlierDays });
  } else {
    warn.hidden = true;
    warn.textContent = '';
  }
}

function renderStays(residency) {
  const t = messages[currentLang()];
  if (el('refDate').value !== state.refDate) el('refDate').value = state.refDate;

  const list = el('stayList');
  const empty = el('staysEmpty');
  list.replaceChildren();
  empty.hidden = residency.stayRows.length > 0;

  for (const row of residency.stayRows) {
    const li = document.createElement('li');
    li.className = 'stay-item';

    const dates = document.createElement('span');
    dates.className = 'stay-dates';
    dates.dir = 'ltr';
    dates.textContent = `${row.entry} → ${row.exit || residency.refDate}`;

    const meta = document.createElement('div');
    meta.className = 'stay-meta';

    const badge = document.createElement('span');
    badge.className = 'stay-days';
    badge.textContent = formatTemplate(t.stayDaysBadge, { total: row.totalDays, win: row.windowDays });

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'btn-remove';
    btn.textContent = t.removeStay;
    btn.onclick = () => removeStay(row.id);

    meta.append(badge, btn);
    li.append(dates, meta);
    list.append(li);
  }
}

function renderTax(tax, residency) {
  const t = messages[currentLang()];
  const incM = Math.round(state.annualIncomeIdr / 1000000);
  if (document.activeElement !== el('incomeMillion')) el('incomeMillion').value = String(incM);
  el('incomeRange').value = String(Math.min(2500, Math.max(60, incM)));
  el('ptkpSelect').value = state.ptkpCode;

  el('wplnTaxVal').textContent = formatIdr(tax.wplnTax);
  el('wplnRateVal').textContent = tax.wplnRate.toFixed(1) + '%';
  el('wpdnTaxVal').textContent = formatIdr(tax.wpdnTax);
  el('wpdnRateVal').textContent = tax.wpdnRate.toFixed(1) + '%';

  el('wplnBox').dataset.active = String(!residency.isWpdn);
  el('wpdnBox').dataset.active = String(residency.isWpdn);

  const diffNode = el('taxDiffNote');
  if (tax.diffIdr >= 0) {
    diffNode.textContent = formatTemplate(t.taxDiffLower, { amt: formatCompactIdr(tax.diffIdr) });
  } else {
    diffNode.textContent = formatTemplate(t.taxDiffHigher, { amt: formatCompactIdr(Math.abs(tax.diffIdr)) });
  }
}

function render() {
  const t = messages[currentLang()];
  const residency = computeResidency(state.stays, state.refDate);
  const permit = computePermitStatus(state);
  const tax = computeTaxComparison(state);

  el('daysCountValue').textContent = `${residency.daysInWindow} ${t.daysUnit}`;
  el('daysSubMetric').textContent = residency.isWpdn
    ? `${formatTemplate(t.ofLimit, { limit: residency.limit })} · ${formatTemplate(t.wpdnOver, { n: residency.overDays })}`
    : `${formatTemplate(t.ofLimit, { limit: residency.limit })} · ${formatTemplate(t.safeLeft, { n: residency.safeDaysRemaining })}`;

  const pill = el('taxStatusPill');
  pill.dataset.status = residency.status;
  pill.textContent = residency.status === 'wpdn' ? t.statusWpdn : residency.status === 'near' ? t.statusNear : t.statusWpln;

  // Map 0..244 days onto 0..100% bar so 183 sits at 75% mark
  const pct = Math.min(100, Math.max(0, (residency.daysInWindow / 244) * 100));
  const bar = el('presenceBar');
  bar.style.width = pct.toFixed(1) + '%';
  bar.dataset.status = residency.status;

  el('windowRange').textContent = `${residency.windowStart} → ${residency.windowEnd}`;

  renderPresenceSvg(residency);
  renderPermit(permit);
  renderStays(residency);
  renderTax(tax, residency);
  saveState();
}

function removeStay(id) {
  const t = messages[currentLang()];
  lastUndoSnapshot = JSON.parse(JSON.stringify(state));
  state = { ...state, stays: state.stays.filter(s => s.id !== id) };
  render();
  showToast(t.stayRemoved, { canUndo: true, durationMs: 4200 });
}

el('typeKitas').onclick = () => { state.permitType = 'kitas'; render(); };
el('typeKitap').onclick = () => { state.permitType = 'kitap'; render(); };

el('permitExpiry').onchange = () => {
  const val = el('permitExpiry').value;
  if (parseYmd(val) !== null) {
    state.permitExpiry = val;
    render();
  }
};

el('merpExpiry').onchange = () => {
  const val = el('merpExpiry').value;
  if (parseYmd(val) !== null) {
    state.merpExpiry = val;
    render();
  }
};

el('refDate').onchange = () => {
  const val = el('refDate').value;
  if (parseYmd(val) !== null) {
    state.refDate = val;
    render();
  }
};

el('todayBtn').onclick = () => {
  state.refDate = todayYmd();
  render();
};

el('addStayBtn').onclick = () => {
  const t = messages[currentLang()];
  const entry = el('newEntry').value;
  const exit = el('newExit').value || state.refDate;
  const eIdx = parseYmd(entry);
  const xIdx = parseYmd(exit);
  if (eIdx === null || xIdx === null || xIdx < eIdx) {
    showToast(t.stayInvalid, { durationMs: 2200 });
    return;
  }
  const id = 'stay-' + Date.now().toString(36);
  state.stays = [...state.stays, { id, entry, exit }];
  render();
};

function updateIncomeMillion(m) {
  const clamped = Math.max(0, Math.min(20000, Math.round(Number(m) || 0)));
  state.annualIncomeIdr = clamped * 1000000;
  render();
}

el('incomeDown').onclick = () => updateIncomeMillion(Math.round(state.annualIncomeIdr / 1000000) - 30);
el('incomeUp').onclick = () => updateIncomeMillion(Math.round(state.annualIncomeIdr / 1000000) + 30);
el('incomeMillion').oninput = () => updateIncomeMillion(el('incomeMillion').value);
el('incomeRange').oninput = () => updateIncomeMillion(el('incomeRange').value);
el('ptkpSelect').onchange = () => {
  state.ptkpCode = el('ptkpSelect').value;
  render();
};

el('copySummary').onclick = async () => {
  const t = messages[currentLang()];
  const residency = computeResidency(state.stays, state.refDate);
  const permit = computePermitStatus(state);
  const tax = computeTaxComparison(state);
  const statusLabel = residency.status === 'wpdn' ? t.statusWpdn : residency.status === 'near' ? t.statusNear : t.statusWpln;
  const permitNote = permit.permitDaysLeft === null ? '—' : permit.permitDaysLeft < 0
    ? formatTemplate(t.daysExpired, { n: Math.abs(permit.permitDaysLeft) })
    : formatTemplate(t.daysRemaining, { n: permit.permitDaysLeft });
  const merpNote = permit.merpDaysLeft === null ? '—' : permit.merpDaysLeft < 0
    ? formatTemplate(t.daysExpired, { n: Math.abs(permit.merpDaysLeft) })
    : formatTemplate(t.daysRemaining, { n: permit.merpDaysLeft });
  const text = formatTemplate(t.summaryTemplate, {
    date: residency.refDate,
    days: residency.daysInWindow,
    status: statusLabel,
    permitType: state.permitType.toUpperCase(),
    permitExpiry: state.permitExpiry || '—',
    permitNote,
    merpExpiry: state.merpExpiry || '—',
    merpNote,
    income: Math.round(tax.gross / 1000000),
    wpln: formatIdr(tax.wplnTax),
    wpdn: formatIdr(tax.wpdnTax)
  });

  if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
    try {
      await navigator.clipboard.writeText(text);
      showToast(t.copied);
      return;
    } catch {}
  }
  try {
    const area = document.createElement('textarea');
    area.value = text;
    area.setAttribute('readonly', '');
    area.style.position = 'fixed';
    area.style.opacity = '0';
    document.body.append(area);
    area.select();
    const ok = document.execCommand('copy');
    area.remove();
    showToast(ok ? t.copied : t.copyFallback);
  } catch {
    showToast(t.copyFallback);
  }
};

el('resetBtn').onclick = () => {
  const t = messages[currentLang()];
  lastUndoSnapshot = JSON.parse(JSON.stringify(state));
  state = defaultState(todayYmd());
  el('newEntry').value = addDays(state.refDate, -14);
  el('newExit').value = state.refDate;
  render();
  showToast(t.resetDone, { canUndo: true, durationMs: 4200 });
};

if (undoBtn) {
  undoBtn.onclick = () => {
    if (!lastUndoSnapshot) return;
    state = normalizeState(lastUndoSnapshot, todayYmd());
    lastUndoSnapshot = null;
    clearTimeout(toastTimer);
    toast.classList.remove('show', 'has-action');
    undoBtn.hidden = true;
    if (typeof toast.hidePopover === 'function') {
      try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
    }
    render();
  };
}

// Seed default entry/exit helper dates for 1-click adding
el('newEntry').value = addDays(state.refDate, -14);
el('newExit').value = state.refDate;

translate();
