'use strict';

// Indonesia 183-Day Tax Residency (UU PPh Art. 2(3)-(4) & PMK-18/PMK.03/2021),
// KITAS/KITAP & MERP windows (Permenkumham No. 22/2023 & PP No. 28/2019),
// and WPLN 20% PPh 26 vs WPDN UU HPP No. 7/2021 progressive PPh 21/OP estimator.

const TAX_RESIDENCY_LIMIT = 183;
const TAX_NEAR_THRESHOLD = 154;
const OVERSTAY_FINE_IDR_PER_DAY = 1000000;
const PPH26_RATE = 0.20;

const PTKP_MAP = Object.freeze({
  'TK/0': 54000000,
  'K/0': 58500000,
  'K/1': 63000000,
  'K/2': 67500000,
  'K/3': 72000000
});

const UU_HPP_BRACKETS = Object.freeze([
  [60000000, 0.05],
  [250000000, 0.15],
  [500000000, 0.25],
  [5000000000, 0.30],
  [Infinity, 0.35]
]);

const PERMIT_WINDOWS = Object.freeze({
  kitas: { openBefore: 30, urgentBefore: 14 },
  kitap: { openBefore: 90, urgentBefore: 30 }
});

function parseYmd(str) {
  if (typeof str !== 'string') return null;
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(str.trim());
  if (!m) return null;
  const y = Number(m[1]);
  const mo = Number(m[2]);
  const d = Number(m[3]);
  if (mo < 1 || mo > 12 || d < 1 || d > 31) return null;
  const ms = Date.UTC(y, mo - 1, d);
  const dt = new Date(ms);
  if (dt.getUTCFullYear() !== y || dt.getUTCMonth() + 1 !== mo || dt.getUTCDate() !== d) return null;
  return Math.floor(ms / 86400000);
}

function formatYmd(dayIdx) {
  const dt = new Date(dayIdx * 86400000);
  const y = dt.getUTCFullYear();
  const m = String(dt.getUTCMonth() + 1).padStart(2, '0');
  const d = String(dt.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function addDays(ymd, delta) {
  const idx = parseYmd(ymd);
  if (idx === null) return null;
  return formatYmd(idx + Math.trunc(delta));
}

function todayYmd() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

// Rolling 12-month window ending on refYmd (inclusive):
// shifts refYmd back 1 calendar year and adds 1 day so e.g. 2026-12-31 -> 2026-01-01.
function rollingWindowStart(refYmd) {
  const idx = parseYmd(refYmd);
  if (idx === null) return null;
  const dt = new Date(idx * 86400000);
  const y = dt.getUTCFullYear() - 1;
  const mo = dt.getUTCMonth();
  const d = dt.getUTCDate();
  const prevYearLastDay = new Date(Date.UTC(y, mo + 1, 0)).getUTCDate();
  const clampedDay = Math.min(d, prevYearLastDay);
  const prevIdx = Math.floor(Date.UTC(y, mo, clampedDay) / 86400000);
  return formatYmd(prevIdx + 1);
}

function mergeIntervals(intervals) {
  if (!intervals.length) return [];
  const sorted = [...intervals].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const merged = [[sorted[0][0], sorted[0][1]]];
  for (let i = 1; i < sorted.length; i++) {
    const [s, e] = sorted[i];
    const last = merged[merged.length - 1];
    if (s <= last[1] + 1) {
      if (e > last[1]) last[1] = e;
    } else {
      merged.push([s, e]);
    }
  }
  return merged;
}

function computeResidency(stays, refYmd) {
  const refIdx = parseYmd(refYmd) ?? parseYmd(todayYmd());
  const cleanRef = formatYmd(refIdx);
  const winStartYmd = rollingWindowStart(cleanRef);
  const winStartIdx = parseYmd(winStartYmd);

  const clipped = [];
  const stayRows = [];
  for (const item of Array.isArray(stays) ? stays : []) {
    if (!item || typeof item !== 'object') continue;
    const sIdx = parseYmd(item.entry);
    const eIdx = item.exit ? parseYmd(item.exit) : refIdx;
    if (sIdx === null || eIdx === null || eIdx < sIdx) continue;
    const totalDays = eIdx - sIdx + 1;
    const cStart = Math.max(sIdx, winStartIdx);
    const cEnd = Math.min(eIdx, refIdx);
    const inWindow = cEnd >= cStart;
    if (inWindow) clipped.push([cStart, cEnd]);
    stayRows.push({
      id: String(item.id || ''),
      entry: formatYmd(sIdx),
      exit: item.exit ? formatYmd(eIdx) : '',
      totalDays,
      windowDays: inWindow ? (cEnd - cStart + 1) : 0
    });
  }

  const merged = mergeIntervals(clipped);
  let daysInWindow = 0;
  for (const [s, e] of merged) daysInWindow += (e - s + 1);

  const isWpdn = daysInWindow > TAX_RESIDENCY_LIMIT;
  const safeDaysRemaining = Math.max(0, TAX_RESIDENCY_LIMIT - daysInWindow);
  const overDays = Math.max(0, daysInWindow - TAX_RESIDENCY_LIMIT);
  const status = isWpdn ? 'wpdn' : daysInWindow >= TAX_NEAR_THRESHOLD ? 'near' : 'wpln';

  // Build 12 monthly buckets ending in cleanRef's month for visual breakdown
  const refDt = new Date(refIdx * 86400000);
  const refYear = refDt.getUTCFullYear();
  const refMonth = refDt.getUTCMonth();
  const monthlyBuckets = [];
  for (let offset = -11; offset <= 0; offset++) {
    const mDate = new Date(Date.UTC(refYear, refMonth + offset, 1));
    const y = mDate.getUTCFullYear();
    const m = mDate.getUTCMonth();
    const mStart = Math.max(winStartIdx, Math.floor(Date.UTC(y, m, 1) / 86400000));
    const mEnd = Math.min(refIdx, Math.floor(Date.UTC(y, m + 1, 0) / 86400000));
    let mDays = 0;
    if (mEnd >= mStart) {
      for (const [s, e] of merged) {
        const os = Math.max(s, mStart);
        const oe = Math.min(e, mEnd);
        if (oe >= os) mDays += (oe - os + 1);
      }
    }
    monthlyBuckets.push({
      year: y,
      month: m + 1,
      label: String(m + 1).padStart(2, '0'),
      days: mDays
    });
  }

  return {
    refDate: cleanRef,
    windowStart: winStartYmd,
    windowEnd: cleanRef,
    windowLength: refIdx - winStartIdx + 1,
    daysInWindow,
    limit: TAX_RESIDENCY_LIMIT,
    isWpdn,
    safeDaysRemaining,
    overDays,
    status,
    stayRows,
    monthlyBuckets
  };
}

function computePermitStatus({ permitType, permitExpiry, merpExpiry, refDate }) {
  const type = permitType === 'kitap' ? 'kitap' : 'kitas';
  const refIdx = parseYmd(refDate) ?? parseYmd(todayYmd());
  const win = PERMIT_WINDOWS[type];

  const pIdx = parseYmd(permitExpiry);
  const mIdx = parseYmd(merpExpiry);

  const permitDaysLeft = pIdx === null ? null : pIdx - refIdx;
  const merpDaysLeft = mIdx === null ? null : mIdx - refIdx;

  let permitStatus = 'unset';
  if (permitDaysLeft !== null) {
    if (permitDaysLeft < 0) permitStatus = 'expired';
    else if (permitDaysLeft <= win.urgentBefore) permitStatus = 'urgent';
    else if (permitDaysLeft <= win.openBefore) permitStatus = 'open';
    else permitStatus = 'active';
  }

  let merpStatus = 'unset';
  if (merpDaysLeft !== null) {
    if (merpDaysLeft < 0) merpStatus = 'expired';
    else if (merpDaysLeft <= 14) merpStatus = 'urgent';
    else if (merpDaysLeft <= 30) merpStatus = 'open';
    else merpStatus = 'active';
  }

  const merpEarlierDays = (pIdx !== null && mIdx !== null && mIdx < pIdx) ? (pIdx - mIdx) : 0;
  const overstayDays = permitDaysLeft !== null && permitDaysLeft < 0 ? Math.abs(permitDaysLeft) : 0;
  const overstayFineIdr = overstayDays * OVERSTAY_FINE_IDR_PER_DAY;
  const windowOpensOn = pIdx === null ? null : formatYmd(pIdx - win.openBefore);

  return {
    permitType: type,
    permitDaysLeft,
    permitStatus,
    windowOpenBefore: win.openBefore,
    windowUrgentBefore: win.urgentBefore,
    windowOpensOn,
    merpDaysLeft,
    merpStatus,
    merpEarlierDays,
    overstayDays,
    overstayFineIdr
  };
}

function calcProgressivePph(pkpIdr) {
  const pkp = Math.max(0, Number(pkpIdr) || 0);
  let remaining = pkp;
  let prevCap = 0;
  let tax = 0;
  for (const [cap, rate] of UU_HPP_BRACKETS) {
    if (remaining <= 0) break;
    const span = cap === Infinity ? remaining : Math.min(remaining, cap - prevCap);
    tax += span * rate;
    remaining -= span;
    prevCap = cap;
  }
  return Math.round(tax);
}

function computeTaxComparison({ annualIncomeIdr, ptkpCode }) {
  const gross = Math.max(0, Math.min(50000000000, Number(annualIncomeIdr) || 0));
  const code = Object.hasOwn(PTKP_MAP, ptkpCode) ? ptkpCode : 'TK/0';
  const ptkp = PTKP_MAP[code];
  const pkp = Math.max(0, Math.floor((gross - ptkp) / 1000) * 1000);

  const wplnTax = Math.round(gross * PPH26_RATE);
  const wpdnTax = calcProgressivePph(pkp);
  const wplnRate = gross > 0 ? (wplnTax / gross) * 100 : 20;
  const wpdnRate = gross > 0 ? (wpdnTax / gross) * 100 : 0;
  const diffIdr = wplnTax - wpdnTax;

  return {
    gross,
    ptkpCode: code,
    ptkp,
    pkp,
    wplnTax,
    wpdnTax,
    wplnRate,
    wpdnRate,
    diffIdr
  };
}

function defaultState(baseToday = todayYmd()) {
  const ref = parseYmd(baseToday) !== null ? baseToday : todayYmd();
  return {
    schemaVersion: 1,
    refDate: ref,
    stays: [
      { id: 'stay-1', entry: addDays(ref, -210), exit: addDays(ref, -155) },
      { id: 'stay-2', entry: addDays(ref, -90), exit: addDays(ref, -32) }
    ],
    permitType: 'kitas',
    permitExpiry: addDays(ref, 25),
    merpExpiry: addDays(ref, 25),
    annualIncomeIdr: 360000000,
    ptkpCode: 'TK/0'
  };
}

function normalizeState(raw, baseToday = todayYmd()) {
  const def = defaultState(baseToday);
  const input = raw && typeof raw === 'object' ? raw : {};
  const refDate = parseYmd(input.refDate) !== null ? input.refDate : def.refDate;
  const permitType = input.permitType === 'kitap' ? 'kitap' : 'kitas';
  const permitExpiry = parseYmd(input.permitExpiry) !== null ? input.permitExpiry : def.permitExpiry;
  const merpExpiry = parseYmd(input.merpExpiry) !== null ? input.merpExpiry : def.merpExpiry;
  const ptkpCode = Object.hasOwn(PTKP_MAP, input.ptkpCode) ? input.ptkpCode : def.ptkpCode;
  const rawIncome = Number(input.annualIncomeIdr);
  const annualIncomeIdr = Number.isFinite(rawIncome)
    ? Math.max(0, Math.min(20000000000, Math.round(rawIncome)))
    : def.annualIncomeIdr;

  let stays = def.stays;
  if (Array.isArray(input.stays)) {
    stays = [];
    for (let i = 0; i < input.stays.length && stays.length < 100; i++) {
      const s = input.stays[i];
      if (!s || typeof s !== 'object') continue;
      const eIdx = parseYmd(s.entry);
      if (eIdx === null) continue;
      const xIdx = s.exit ? parseYmd(s.exit) : null;
      if (s.exit && (xIdx === null || xIdx < eIdx)) continue;
      stays.push({
        id: typeof s.id === 'string' && s.id ? s.id.slice(0, 32) : `stay-${i + 1}`,
        entry: formatYmd(eIdx),
        exit: xIdx !== null ? formatYmd(xIdx) : ''
      });
    }
  }

  return {
    schemaVersion: 1,
    refDate,
    stays,
    permitType,
    permitExpiry,
    merpExpiry,
    annualIncomeIdr,
    ptkpCode
  };
}

if (typeof module !== 'undefined') {
  module.exports = {
    TAX_RESIDENCY_LIMIT,
    OVERSTAY_FINE_IDR_PER_DAY,
    PTKP_MAP,
    PPH26_RATE,
    parseYmd,
    formatYmd,
    addDays,
    todayYmd,
    rollingWindowStart,
    computeResidency,
    computePermitStatus,
    calcProgressivePph,
    computeTaxComparison,
    defaultState,
    normalizeState
  };
}
