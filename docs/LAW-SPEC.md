# LAW-SPEC: Indonesia 183-Day Tax Residency & KITAS/PMK 18/2021 (`id-kitas-183`)

## 1. Metadata & Effective Window
- **App Slug**: `id-kitas-183`
- **Jurisdiction**: Indonesia (ID)
- **Statute / Scheme**: UU PPh Pasal 2 (as amended by UU HPP No. 7/2021) & PMK No. 18/PMK.03/2021 — 183-Day Tax Residency Rule (SPDN vs. SPLN, Foreigner KITAS Intent, & WNI Abroad Criteria)
- **Active Law Window**: `2021-02-17` to `2026-12-31`
- **Review Due (`reviewDue`)**: `2027-01-01`
- **Currency & Rounding**: Integer day counts (12-month rolling window).
- **R0 Status**: `R0-VERIFIED`

## 2. Official Primary Sources
| ID | Authority | Document / Page | Official URL |
|---|---|---|---|
| S1 | Direktorat Jenderal Pajak (DJP) | Subjek Pajak Dalam Negeri (SPDN) & Luar Negeri (SPLN) — Aturan 183 Hari UU PPh Pasal 2 | https://www.pajak.go.id/id/subjek-pajak |
| S2 | Kementerian Keuangan / JDIH BPK | PMK No. 18/PMK.03/2021 (Persyaratan WNI Berada di Luar Indonesia > 183 Hari Menjadi SPLN) | https://peraturan.bpk.go.id/Details/163376/pmk-no-18pmk032021 |

## 3. Statutory Parameters, Rules & Exact Formula

### 3.1 Input Fields & Cross-Field Guards
| Field | Type | Range / Enum | Default | Guard / Validation Rule |
|---|---|---|---|---|
| `isWni` | boolean | `true` \| `false` | `false` | `false` = Foreign national (WNA); `true` = Indonesian citizen (WNI). |
| `daysInIndonesia12m` | integer | `0..366` | `184` | Physical days present in Indonesia within any 12-month period. |
| `hasKitasOrIntent` | boolean | `true` \| `false` | `false` | For WNA: holds KITAS/KITAP or demonstrates intent to reside in Indonesia. |
| `meetsPmk18AbroadCriteria` | boolean | `true` \| `false` | `false` | For WNI staying abroad >183 days: fulfills PMK 18/2021 permanent home, center of vital interests, foreign tax residency, and DJP Surat Keterangan SPLN. |

### 3.2 Core Statutory Constants (UU PPh Pasal 2 & PMK 18/2021)
1. **Foreign Nationals (WNA, S1)**:
   - Present **`> 183` days** in any 12-month period, OR residing with intent/KITAS/KITAP → **SPDN** (worldwide income taxable; progressive PPh 21).
   - Present **`<= 183` days** without intent/KITAS → **SPLN** (Indonesian-source income only; PPh 26 20% or DTA rate).
2. **Indonesian Citizens (WNI, S2)**:
   - Presumed **SPDN** even if abroad >183 days, **unless** all PMK 18/2021 criteria are met and DJP issues a formal *Surat Keterangan WNI Memenuhi Persyaratan Menjadi SPLN*.

### 3.3 Exact Calculation Algorithm
```text
if not isWni:
  status = (daysInIndonesia12m > 183 or hasKitasOrIntent) ? 'SPDN' : 'SPLN'
else:
  status = (daysInIndonesia12m <= 183 and meetsPmk18AbroadCriteria) ? 'SPLN' : 'SPDN'
taxScope = (status == 'SPDN') ? 'worldwide' : 'indonesia_source_only'
```

## 4. Independent Ground-Truth Spot Checks (5 Cases)
1. **Case 1 (WNA 183 days exact, no KITAS -> SPLN)**: `isWni=false, daysInIndonesia12m=183, hasKitasOrIntent=false, status=SPLN, taxScope=indonesia_source_only` (S1).
2. **Case 2 (WNA 184 days, no KITAS -> SPDN)**: `isWni=false, daysInIndonesia12m=184, hasKitasOrIntent=false, status=SPDN, taxScope=worldwide` (S1).
3. **Case 3 (WNA 90 days with KITAS -> SPDN)**: `isWni=false, daysInIndonesia12m=90, hasKitasOrIntent=true, status=SPDN, taxScope=worldwide` (S1).
4. **Case 4 (WNI 100 days in ID without PMK 18/2021 cert -> SPDN)**: `isWni=true, daysInIndonesia12m=100, meetsPmk18AbroadCriteria=false, status=SPDN, taxScope=worldwide` (S2).
5. **Case 5 (WNI 100 days in ID with PMK 18/2021 criteria + SKT -> SPLN)**: `isWni=true, daysInIndonesia12m=100, meetsPmk18AbroadCriteria=true, status=SPLN, taxScope=indonesia_source_only` (S2).

## 5. Uncertainties & Open Questions
- None.

## 6. Change Verification Gate Log
| Date | Verified By | Status | Summary | Sources Checked |
|---|---|---|---|---|
| 2026-12-31 | codex-law-backfill | `verified-enacted-in-force` | Verified UU PPh Art. 2 183-day residency threshold, WNA KITAS intent rule, and PMK 18/2021 WNI SPLN requirements across 5 independent spot checks before runtime audit. | S1, S2 |
| 2026-12-31 | r0-auditor-p2t1b3 | `implementation-bug` | Read-only audit vs `calc.js`: classifies residency strictly by `>183` days, ignoring KITAS/KITAP intent and WNI PMK 18/2021 SPLN requirements (`MISMATCH`). | S1, S2 |
| 2027-01-01 | t3-low-remediation | `verified-enacted-in-force` | Upgraded `id-kitas-183` (`v003`) to `calculator-kit v1.2` (`v1.1.0-shell`) with single-source-of-truth `descriptor.json` implementing WNA `>183` days OR KITAS/KITAP intent -> SPDN, WNI `<=183` days AND PMK 18/2021 criteria + SKT -> SPLN (else SPDN), plus UU HPP PPh 21 vs PPh 26 comparison; verified against 34 independent hand-calculated Oracles. | S1, S2 |
