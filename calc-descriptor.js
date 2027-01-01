'use strict';
// Auto-generated calculator-kit descriptor payload for classic script & CommonJS adapters.
(function (root) {
  const descriptor = Object.freeze({
  "schemaVersion": "1.0.0",
  "id": "id-kitas-183",
  "revision": "1.2.0",
  "mode": "production",
  "templates": [
    "A",
    "B",
    "D"
  ],
  "crossPeriodPolicy": "eventDate",
  "LAW_META": {
    "region": "ID",
    "jurisdiction": "Indonesia",
    "taxYear": 2026,
    "effectiveFrom": "2021-02-17",
    "effectiveTo": "2026-12-31",
    "reviewDue": "2027-01-01",
    "authority": "Direktorat Jenderal Pajak (DJP) & Kementerian Keuangan — UU PPh Pasal 2 (UU HPP No. 7/2021) & PMK No. 18/PMK.03/2021",
    "officialUrl": "https://www.pajak.go.id/id/subjek-pajak",
    "checkedAt": "2027-01-01",
    "timeZone": "Asia/Jakarta",
    "sources": [
      "Direktorat Jenderal Pajak (pajak.go.id) — Subjek Pajak Dalam Negeri (SPDN) & Subjek Pajak Luar Negeri (SPLN): Aturan 183 Hari dalam jangka waktu 12 bulan & niat bertempat tinggal (KITAS/KITAP) berdasarkan UU PPh Pasal 2 (UU HPP No. 7/2021).",
      "Kementerian Keuangan / JDIH BPK (peraturan.bpk.go.id) — PMK No. 18/PMK.03/2021: Persyaratan WNI yang berada di luar Indonesia lebih dari 183 hari untuk ditetapkan menjadi SPLN (tempat tinggal tetap, pusat kegiatan utama, subjek pajak luar negeri, dan Surat Keterangan SPLN dari DJP)."
    ],
    "exclusions": [
      "Does not model tax treaty (P3B / DTA) tie-breaker overrides, reduced treaty PPh 26 withholding rates below 20%, or the 4-year territorial exemption for qualified foreign experts under PMK 18/2021.",
      "Does not deduct occupational expenses (biaya jabatan 5% capped at Rp 6,000,000/yr) or BPJS contributions when comparing gross annual income against PTKP."
    ],
    "assumptions": [
      "Day counts are exact integers (0..366) representing physical presence in Indonesia within any rolling 12-month period; threshold is strictly > 183 days.",
      "All IDR monetary amounts are exact integer rupiah (moneyDigits = 0); PKP is floored to the nearest Rp 1,000 per UU PPh Pasal 17(4), PPh 21 uses UU HPP No. 7/2021 progressive brackets (5%/15%/25%/30%/35%), and PPh 26 uses the standard 20% flat withholding rate."
    ]
  },
  "privacy": {
    "storage": "optIn",
    "share": "none",
    "shareFields": [],
    "allowSensitiveShare": false
  },
  "ruleSets": [
    {
      "id": "id-pph-183-pmk18-2026",
      "from": "2021-02-17",
      "toExclusive": "2027-01-01",
      "paramsRef": "id2026"
    }
  ],
  "format": {
    "currency": "IDR",
    "moneyDigits": 0,
    "decimal": ".",
    "group": ",",
    "date": "YYYY-MM-DD",
    "rounding": "HALF_UP"
  },
  "inputs": [
    {
      "id": "isWni",
      "type": "enum",
      "options": [
        "false",
        "true"
      ],
      "default": "false",
      "privacy": "private",
      "required": true
    },
    {
      "id": "daysInIndonesia12m",
      "type": "integer",
      "min": "0",
      "max": "366",
      "default": "184",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "hasKitasOrIntent",
      "type": "enum",
      "options": [
        "false",
        "true"
      ],
      "default": "false",
      "privacy": "private",
      "required": true
    },
    {
      "id": "meetsPmk18AbroadCriteria",
      "type": "enum",
      "options": [
        "false",
        "true"
      ],
      "default": "false",
      "privacy": "private",
      "required": true
    },
    {
      "id": "annualIncomeIdr",
      "type": "money",
      "min": "0",
      "max": "50000000000",
      "default": "360000000",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "ptkpCode",
      "type": "enum",
      "options": [
        "TK/0",
        "K/0",
        "K/1",
        "K/2",
        "K/3"
      ],
      "default": "TK/0",
      "privacy": "private",
      "required": true
    }
  ],
  "params": {
    "id2026": {
      "zero": "0",
      "one": "1",
      "threshold183": "183",
      "thousand": "1000",
      "pph26Bps": "2000",
      "tenThousand": "10000",
      "validBoolTable": {
        "true": "1",
        "false": "1"
      },
      "boolFlagTable": {
        "true": "1",
        "false": "0"
      },
      "validPtkpTable": {
        "TK/0": "1",
        "K/0": "1",
        "K/1": "1",
        "K/2": "1",
        "K/3": "1"
      },
      "ptkpTable": {
        "TK/0": "54000000",
        "K/0": "58500000",
        "K/1": "63000000",
        "K/2": "67500000",
        "K/3": "72000000"
      },
      "pph21Brackets": [
        {
          "upTo": "60000000",
          "rateNum": "500"
        },
        {
          "upTo": "250000000",
          "rateNum": "1500"
        },
        {
          "upTo": "500000000",
          "rateNum": "2500"
        },
        {
          "upTo": "5000000000",
          "rateNum": "3000"
        },
        {
          "upTo": null,
          "rateNum": "3500"
        }
      ]
    }
  },
  "nodes": [
    {
      "id": "isWniValidRaw",
      "op": "lookup.exact",
      "args": [
        "$p.validBoolTable",
        "$in.isWni"
      ]
    },
    {
      "id": "guardIsWni",
      "op": "round.clamp",
      "args": [
        "$n.isWniValidRaw"
      ],
      "hardMin": "1",
      "hardMax": "1",
      "errorField": "isWni"
    },
    {
      "id": "guardDays",
      "op": "round.clamp",
      "args": [
        "$in.daysInIndonesia12m"
      ],
      "hardMin": "0",
      "hardMax": "366",
      "errorField": "daysInIndonesia12m"
    },
    {
      "id": "kitasValidRaw",
      "op": "lookup.exact",
      "args": [
        "$p.validBoolTable",
        "$in.hasKitasOrIntent"
      ]
    },
    {
      "id": "guardKitas",
      "op": "round.clamp",
      "args": [
        "$n.kitasValidRaw"
      ],
      "hardMin": "1",
      "hardMax": "1",
      "errorField": "hasKitasOrIntent"
    },
    {
      "id": "pmk18ValidRaw",
      "op": "lookup.exact",
      "args": [
        "$p.validBoolTable",
        "$in.meetsPmk18AbroadCriteria"
      ]
    },
    {
      "id": "guardPmk18",
      "op": "round.clamp",
      "args": [
        "$n.pmk18ValidRaw"
      ],
      "hardMin": "1",
      "hardMax": "1",
      "errorField": "meetsPmk18AbroadCriteria"
    },
    {
      "id": "guardIncome",
      "op": "round.clamp",
      "args": [
        "$in.annualIncomeIdr"
      ],
      "hardMin": "0",
      "hardMax": "50000000000",
      "errorField": "annualIncomeIdr"
    },
    {
      "id": "ptkpValidRaw",
      "op": "lookup.exact",
      "args": [
        "$p.validPtkpTable",
        "$in.ptkpCode"
      ]
    },
    {
      "id": "guardPtkp",
      "op": "round.clamp",
      "args": [
        "$n.ptkpValidRaw"
      ],
      "hardMin": "1",
      "hardMax": "1",
      "errorField": "ptkpCode"
    },
    {
      "id": "isWniFlag",
      "op": "lookup.exact",
      "args": [
        "$p.boolFlagTable",
        "$in.isWni"
      ],
      "requires": [
        "$n.guardIsWni"
      ]
    },
    {
      "id": "isWniBool",
      "op": "logic.eq",
      "args": [
        "$n.isWniFlag",
        "$p.one"
      ]
    },
    {
      "id": "hasKitasFlag",
      "op": "lookup.exact",
      "args": [
        "$p.boolFlagTable",
        "$in.hasKitasOrIntent"
      ],
      "requires": [
        "$n.guardKitas"
      ]
    },
    {
      "id": "hasKitasBool",
      "op": "logic.eq",
      "args": [
        "$n.hasKitasFlag",
        "$p.one"
      ]
    },
    {
      "id": "meetsPmk18Flag",
      "op": "lookup.exact",
      "args": [
        "$p.boolFlagTable",
        "$in.meetsPmk18AbroadCriteria"
      ],
      "requires": [
        "$n.guardPmk18"
      ]
    },
    {
      "id": "meetsPmk18Bool",
      "op": "logic.eq",
      "args": [
        "$n.meetsPmk18Flag",
        "$p.one"
      ]
    },
    {
      "id": "daysOver183",
      "op": "logic.gt",
      "args": [
        "$in.daysInIndonesia12m",
        "$p.threshold183"
      ],
      "requires": [
        "$n.guardDays"
      ]
    },
    {
      "id": "daysLte183",
      "op": "logic.lte",
      "args": [
        "$in.daysInIndonesia12m",
        "$p.threshold183"
      ],
      "requires": [
        "$n.guardDays"
      ]
    },
    {
      "id": "wnaIsSpdn",
      "op": "logic.or",
      "args": [
        "$n.daysOver183",
        "$n.hasKitasBool"
      ]
    },
    {
      "id": "wniIsSpln",
      "op": "logic.and",
      "args": [
        "$n.daysLte183",
        "$n.meetsPmk18Bool"
      ]
    },
    {
      "id": "wniIsSpdn",
      "op": "logic.not",
      "args": [
        "$n.wniIsSpln"
      ]
    },
    {
      "id": "isSpdn",
      "op": "logic.if",
      "args": [
        "$n.isWniBool",
        "$n.wniIsSpdn",
        "$n.wnaIsSpdn"
      ]
    },
    {
      "id": "isWorldwideTaxable",
      "op": "logic.if",
      "args": [
        "$n.isWniBool",
        "$n.wniIsSpdn",
        "$n.wnaIsSpdn"
      ]
    },
    {
      "id": "rawSafeDays",
      "op": "math.sub",
      "args": [
        "$p.threshold183",
        "$in.daysInIndonesia12m"
      ],
      "requires": [
        "$n.guardDays"
      ]
    },
    {
      "id": "safeDaysRemaining",
      "op": "agg.max",
      "args": [
        "$p.zero",
        "$n.rawSafeDays"
      ]
    },
    {
      "id": "rawOverDays",
      "op": "math.sub",
      "args": [
        "$in.daysInIndonesia12m",
        "$p.threshold183"
      ],
      "requires": [
        "$n.guardDays"
      ]
    },
    {
      "id": "overThresholdDays",
      "op": "agg.max",
      "args": [
        "$p.zero",
        "$n.rawOverDays"
      ]
    },
    {
      "id": "ptkpIdrRaw",
      "op": "lookup.exact",
      "args": [
        "$p.ptkpTable",
        "$in.ptkpCode"
      ],
      "requires": [
        "$n.guardPtkp"
      ]
    },
    {
      "id": "ptkpIdr",
      "op": "math.add",
      "args": [
        "$n.ptkpIdrRaw",
        "$p.zero"
      ]
    },
    {
      "id": "rawNetIncome",
      "op": "math.sub",
      "args": [
        "$in.annualIncomeIdr",
        "$n.ptkpIdr"
      ],
      "requires": [
        "$n.guardIncome"
      ]
    },
    {
      "id": "nonNegNetIncome",
      "op": "agg.max",
      "args": [
        "$p.zero",
        "$n.rawNetIncome"
      ]
    },
    {
      "id": "pkpThousands",
      "op": "math.divRound",
      "args": [
        "$n.nonNegNetIncome",
        "$p.thousand"
      ],
      "rounding": "FLOOR"
    },
    {
      "id": "pkpIdr",
      "op": "math.mul",
      "args": [
        "$n.pkpThousands",
        "$p.thousand"
      ]
    },
    {
      "id": "pph21TaxIdr",
      "op": "tier.progressive",
      "args": [
        "$n.pkpIdr",
        "$p.pph21Brackets"
      ],
      "rateDenominator": "10000",
      "rounding": "HALF_UP"
    },
    {
      "id": "pph26TaxIdr",
      "op": "math.mulDivRound",
      "args": [
        "$in.annualIncomeIdr",
        "$p.pph26Bps",
        "$p.tenThousand"
      ],
      "rounding": "HALF_UP",
      "requires": [
        "$n.guardIncome"
      ]
    },
    {
      "id": "applicableTaxIdr",
      "op": "logic.if",
      "args": [
        "$n.isSpdn",
        "$n.pph21TaxIdr",
        "$n.pph26TaxIdr"
      ]
    },
    {
      "id": "taxDiffIdr",
      "op": "math.sub",
      "args": [
        "$n.pph26TaxIdr",
        "$n.pph21TaxIdr"
      ]
    }
  ],
  "outputs": [
    {
      "id": "isSpdn",
      "ref": "$n.isSpdn",
      "type": "boolean",
      "primary": false
    },
    {
      "id": "isWorldwideTaxable",
      "ref": "$n.isWorldwideTaxable",
      "type": "boolean",
      "primary": false
    },
    {
      "id": "safeDaysRemaining",
      "ref": "$n.safeDaysRemaining",
      "type": "integer",
      "primary": false
    },
    {
      "id": "overThresholdDays",
      "ref": "$n.overThresholdDays",
      "type": "integer",
      "primary": false
    },
    {
      "id": "ptkpIdr",
      "ref": "$n.ptkpIdr",
      "type": "money",
      "primary": false
    },
    {
      "id": "pkpIdr",
      "ref": "$n.pkpIdr",
      "type": "money",
      "primary": false
    },
    {
      "id": "pph21TaxIdr",
      "ref": "$n.pph21TaxIdr",
      "type": "money",
      "primary": false
    },
    {
      "id": "pph26TaxIdr",
      "ref": "$n.pph26TaxIdr",
      "type": "money",
      "primary": false
    },
    {
      "id": "applicableTaxIdr",
      "ref": "$n.applicableTaxIdr",
      "type": "money",
      "primary": true
    },
    {
      "id": "taxDiffIdr",
      "ref": "$n.taxDiffIdr",
      "type": "money",
      "primary": false
    }
  ],
  "layout": {
    "blocks": [
      {
        "type": "header"
      },
      {
        "type": "quickInputs"
      },
      {
        "type": "advanced"
      },
      {
        "type": "kpi"
      },
      {
        "type": "breakdown"
      },
      {
        "type": "actions"
      },
      {
        "type": "sources"
      }
    ]
  },
  "oracles": {
    "file": "tools/oracles/index.json"
  },
  "acceptance": {
    "desktopMaxWidth": 1280,
    "mobileMinWidth": 360,
    "capabilities": [
      "amount",
      "boundary",
      "field"
    ]
  }
});
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = descriptor;
  } else {
    root.CalculatorDescriptor = descriptor;
  }
})(typeof globalThis !== 'undefined' ? globalThis : (typeof self !== 'undefined' ? self : this));
