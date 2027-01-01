/* Auto-generated single-engine calc.js by webapp-kit/tools/compile-calc.mjs (v1.2).
 * Source of truth: tools/calculator-kit/descriptor.json -> calc-descriptor.js + calc-kit.js.
 */
(function (root, factory) {
  const api = factory(root);
  if (typeof module === 'object' && module.exports) {
    module.exports = api;
  }
  root.idKitas183Calc = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, (root) => {
  'use strict';

  const CK = (typeof module === 'object' && module.exports)
    ? require('./calc-kit.js')
    : root.CalculatorKit;
  const DESC = (typeof module === 'object' && module.exports)
    ? require('./calc-descriptor.js')
    : root.CalculatorDescriptor;

  if (!CK || !DESC) {
    throw new Error('id-kitas-183: calc-kit.js and calc-descriptor.js must be loaded before calc.js');
  }

  const engine = CK.createCalculatorEngine(DESC);

  const LAW_META = Object.freeze({
    ruleSetId: "id-pph-183-pmk18-2026",
    region: "ID",
    taxYear: 2026,
    effectiveFrom: "2021-02-17",
    effectiveTo: "2026-12-31",
    reviewDue: "2027-01-01",
    authority: "Direktorat Jenderal Pajak (DJP) & Kementerian Keuangan — UU PPh Pasal 2 (UU HPP No. 7/2021) & PMK No. 18/PMK.03/2021",
    officialUrl: "https://www.pajak.go.id/id/subjek-pajak",
    currency: "IDR",
    timeZone: "Asia/Jakarta"
  });

  const STORAGE_KEYS = Object.freeze({
    stateV2: 'id-kitas-183-state-v2',
    mirrorV2: 'id-kitas-183-mirror-v2',
    optIn: 'id-kitas-183-optin-v2',
    optInGen: 'id-kitas-183-optingen-v2',
    lang: 'id-kitas-183-lang-v1'
  });

  const DEFAULTS = Object.freeze({
  "isWni": "false",
  "daysInIndonesia12m": "184",
  "hasKitasOrIntent": "false",
  "meetsPmk18AbroadCriteria": "false",
  "annualIncomeIdr": "360000000",
  "ptkpCode": "TK/0"
});

  const PRESETS = Object.freeze({
  "wna184Spdn": {
    "isWni": "false",
    "daysInIndonesia12m": "184",
    "hasKitasOrIntent": "false",
    "meetsPmk18AbroadCriteria": "false",
    "annualIncomeIdr": "360000000",
    "ptkpCode": "TK/0"
  },
  "wna183Spln": {
    "isWni": "false",
    "daysInIndonesia12m": "183",
    "hasKitasOrIntent": "false",
    "meetsPmk18AbroadCriteria": "false",
    "annualIncomeIdr": "360000000",
    "ptkpCode": "TK/0"
  },
  "wna90KitasSpdn": {
    "isWni": "false",
    "daysInIndonesia12m": "90",
    "hasKitasOrIntent": "true",
    "meetsPmk18AbroadCriteria": "false",
    "annualIncomeIdr": "360000000",
    "ptkpCode": "TK/0"
  },
  "wni100Pmk18Spln": {
    "isWni": "true",
    "daysInIndonesia12m": "100",
    "hasKitasOrIntent": "false",
    "meetsPmk18AbroadCriteria": "true",
    "annualIncomeIdr": "360000000",
    "ptkpCode": "TK/0"
  }
});

  const DEFAULT_EVAL_DATE = '2026-06-01';

  function createDefaultRuntimeState() {
    return { ...DEFAULTS };
  }

  function normalizeOutputVal(v) {
    if (typeof v === 'bigint') {
      const n = Number(v);
      return Number.isSafeInteger(n) ? n : v.toString();
    }
    return v;
  }

  function evaluate(input, options) {
    if (!input || typeof input !== 'object' || Array.isArray(input)) {
      return { ok: false, reason: 'invalid-input', errorField: null, errors: [] };
    }
    const evalDate = (options && Object.prototype.hasOwnProperty.call(options, 'evaluationDate') && options.evaluationDate !== undefined)
      ? options.evaluationDate
      : DEFAULT_EVAL_DATE;

    const res = engine.evaluate(input, { evaluationDate: evalDate });
    if (!res || !res.actionsAllowed) {
      const firstErr = Array.isArray(res?.errors) && res.errors.length ? res.errors[0] : null;
      return {
        ok: false,
        reason: res?.reason || firstErr?.code || 'validation-error',
        errorField: res?.errorField || firstErr?.field || (res?.reason === 'invalid-evaluation-date' ? 'evaluationDate' : null),
        errors: res?.errors || []
      };
    }

    const out = {
      ok: true,
      ruleSetId: res.snapshot.ruleSetId,
      evaluationDate: res.snapshot.evaluationDate
    };
    for (const [k, v] of Object.entries(res.snapshot.outputs || {})) {
      out[k] = normalizeOutputVal(v);
    }
    return out;
  }

  function evaluateRuntimeWithDrafts(state, drafts, options) {
    const merged = { ...(state || DEFAULTS), ...(drafts || {}) };
    return evaluate(merged, options);
  }

  function isValidStateV2(raw) {
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return false;
    for (const k of Object.keys(DEFAULTS)) {
      if (!Object.prototype.hasOwnProperty.call(raw, k)) return false;
      if (typeof raw[k] !== 'string' && typeof raw[k] !== 'number') return false;
    }
    return evaluate(raw).ok === true;
  }

  return Object.freeze({
    LAW_META,
    STORAGE_KEYS,
    DEFAULTS,
    PRESETS,
    DEFAULT_EVAL_DATE,
    createDefaultRuntimeState,
    isValidStateV2,
    compute: evaluate,
    computeIdKitas183: evaluate,
    evaluateRuntimeWithDrafts
  });
});
