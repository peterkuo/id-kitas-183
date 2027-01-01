# id-kitas-183 接手紀錄

## 專案定位與地區標記
- **產品名稱**：印尼 183 天稅務居民與 KITAS（ID 183-Day Tax & KITAS）
- **Slug / Repo**：`id-kitas-183` / `peterkuo/id-kitas-183`
- **地區分類**：**(A) 類硬地區限定 App**，ISO 3166-1 alpha-2 地區代碼：**`ID`**（公開清單 `webApps` 標記 `data-region="ID"`）。
- **語系政策**：依 `webapp-kit/languages.md` 豁免條款，產品內文 UI 提供 `id` + `en`（其餘首選語系自動回退 `en`）；`tools/directory-names.json` 已填齊全 18 語系簡短名稱並附印尼地區標示。
- **目前版本**：`v001 · Beta`（`version.js` 為 `v001`，頁首顯示 `v001 · Beta by TaiOne`）。

## 預覽編號與離線單檔
- 執行 `node tools/icons.mjs` 產生圖示、`node tools/prepare-preview.mjs` 確認 `v001` 並建置 `offline.html`。
- `offline.html` 為單檔零 CDN 離線包，僅保留 `#moreApps` 與 `#feedback` 外部白名單連結，含完整 MIT License。

## 本機預覽、測試與發布指令
```sh
node tools/icons.mjs
node tools/prepare-preview.mjs
node --test tools/verify.mjs
node tools/preview.mjs
```
共用庫品質閘門：
```sh
node C:\projects\webApp\webapp-kit\tools\stability-lint.mjs id-kitas-183 --strict
node C:\projects\webApp\webapp-kit\tools\stability-smoke.mjs id-kitas-183
```

## GitHub 儲存庫、Pages 與公開目錄狀態
- **目前發布狀態**：本機已初始化獨立 Git 倉（`main` 分支）並完成驗收與乾淨提交；**待 GH 發布員統一建倉、推送、啟用 Pages 與投遞 `directory-queue`**（嚴守單線解耦流程，未自行執行 `gh repo create` 或 `git push`）。
- **預計目標網址**：`https://github.com/peterkuo/id-kitas-183`、`https://peterkuo.github.io/id-kitas-183/`（Public，`main` `/` 根目錄部署）。
- **公開清單投遞規格**：`data-region="ID"`、類別 **(A) 類硬地區限定**、`Beta` 標籤。
- **Local 測試清單**：已透過 `catalog.mjs --add id-kitas-183 "ID 183-Day Tax & KITAS"` 登記。

## 已測項目與結果
- `node tools/icons.mjs`：PASS（產出 180/192/512 PNG 圖示）
- `node tools/prepare-preview.mjs`：PASS（`v001`，建置 `offline.html`）
- `node --test tools/verify.mjs`：全數 PASS（核心 183 天／KITAS／KITAP／MERP／PPh 26 vs 21 數學驗證、語系回退、18 語 `directory-names.json`、離線白名單與 SW 一致性）
- `node C:\projects\webApp\webapp-kit\tools\stability-lint.mjs id-kitas-183 --strict`：PASS（0 error, 0 warn）
- `node C:\projects\webApp\webapp-kit\tools\stability-smoke.mjs id-kitas-183`：PASS（5/5 gates）

## 免責與法規常數依據
- 主畫面結果區與「？」說明頁均明示「僅供本機試算參考，非正式法律／稅務／財務意見」。
- 法規常數（2025–2026）：
  - 稅務居民 183 天門檻（滾動 12 個月期間 >183 天為 WPDN）：UU PPh Pasal 2(3)-(4) & PMK-18/PMK.03/2021（含特定外籍專業人士 4 年屬地豁免提醒與 P3B 租稅協定備註）。
  - WPLN PPh 26（毛額 20% 扣繳）vs WPDN PPh 21/OP 累進稅率（5%–35%，PTKP TK/0 Rp 54,000,000）：UU HPP No. 7/2021。
  - KITAS（到期前 30 天展延窗口）、KITAP（90–30 天窗口、2 年期 MERP 提醒）與逾期罰鍰 Rp 1,000,000／日：Permenkumham No. 22/2023 & PP No. 28/2019。

## 已知限制與下一步
- **待 GH 發布員統一建倉、推送、啟用 Pages 與投遞 `directory-queue`**。
- 轉正（移除 `Beta`）前可補齊 5 角色黑盒假人驗貨（Persona QA）與實機 Safari / Chrome 安裝測試。

## GitHub 發布紀錄（GH 發布員）
- **發布時間**：2026-12-27T01:27:38.882Z
- **GitHub 儲存庫**：https://github.com/peterkuo/id-kitas-183（Public，分支 `main`）
- **Pages 來源**：`main` 根目錄（`/`）
- **正式網址**：https://peterkuo.github.io/id-kitas-183/
- **發布版號**：v001
- **公關佇列**：已透過 `publish-app.mjs id-kitas-183 --sync --queue` 投遞至 `webApps` 待合批收錄。

- 2026-12-27 (v002): 依 R105/R154 補齊 `[hidden] { display: none !important; }` / `#toast:not(:popover-open):not(.show)` 防護，`stability-lint` 0 錯誤與 `stability-smoke` 8/8 通過。

## v003 本機候選

phase6 ID-KITAS-183-P1-001 incomeMillion 與 incomeRange 以合法欄位值對齊，維持原步距 10，原例 3500 往左一步及反向、上下界與恢復。 未改公式。未提交、發布或獨立驗收。

## 本機交接

phase9 T4 v003 本機靜態增量。0 錯誤、9 警告 → 0 錯誤、2 警告。LAW_META、複核期限缺完整適用起訖、原始複核日及官方依據，兩項保留待查。 Chrome 桌機與手機尺寸、網頁與離線證據見 _codex-review/lifecycle-20261229/phase9/T4/id-kitas-183.json。未提交、發布或獨立驗收。

## v003 T3-LOW 法規修繕與 calculator-kit v1.2 升級（2027-01-01）
- **架構升級**：升級至鎖定版 `calculator-kit v1.2`（`v1.1.0-shell`），由單一真實來源 `tools/calculator-kit/descriptor.json` 編譯產出 `calc.js` 與 `calc-descriptor.js`，並補齊三語（`id` / `en` / `zh-TW`）UI、`tools/test-profile.json`（`v003` confirmed）與 34 筆獨立手算 Oracle（`tools/oracles/compact.json` → `index.json` + `tools/r230-probes.json`）。
- **法規修繕（`docs/LAW-SPEC.md` → `R0-VERIFIED`）**：
  - 修正外籍人士（WNA）持有 KITAS/KITAP 或具居留意圖時，即使停留 `≤ 183` 天亦應判定為 **SPDN**（全球所得課稅）之規則（UU PPh Pasal 2）。
  - 補齊印尼公民（WNI）海外居留預設為 **SPDN**、須同時符合在印尼 `≤ 183` 天及 **PMK 18/PMK.03/2021** 全數要件並取得 DJP *Surat Keterangan SPLN* 方為 **SPLN** 之規則。
  - 保留 UU HPP No. 7/2021 累進 PPh 21（PKP 無條件捨去至千盾）與 PPh 26（20%）對照試算。
