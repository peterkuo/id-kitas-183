# ID 183-Day Tax & KITAS (`id-kitas-183`)

**Live App**: https://peterkuo.github.io/id-kitas-183/ · **Public Directory**: https://peterkuo.github.io/webApps/

A 100% client-side, offline-capable tracker for expatriates, remote workers, and stay-permit holders in **Indonesia (`ID` region only)**. Computes rolling 12-month **183-day tax residency** status (**WPDN** vs **WPLN 20% PPh 26**), **KITAS / KITAP** extension filing windows, **MERP (IMK)** re-entry expiry warnings, and a side-by-side **PPh 26 vs UU HPP PPh 21** tax estimator.

> **Disclaimer**: For local estimation reference only — not official tax, immigration, or legal advice. Constants reflect 2025–2026 Indonesian regulations (UU PPh Art. 2(3)-(4), PMK-18/PMK.03/2021, UU HPP No. 7/2021, Permenkumham No. 22/2023, PP No. 28/2019).

## Features

- **183-Day Rolling 12-Month Tax Residency Radar**: Log entry/exit dates in Indonesia and inspect any check date (`Today` or future planned dates). Automatically merges overlapping stays, clips to the rolling 12-month window, and warns before crossing the **>183-day WPDN** threshold.
- **KITAS / KITAP & MERP (IMK) Tracker**: Switch between `KITAS (ITAS)` (30-day extension window) and `KITAP (ITAP)` (90–30 day window), track **MERP** expiry independently, catch early-expiring MERP mismatches (e.g., 2-year MERP on a 5-year KITAP), and estimate overstay fines (`Rp 1,000,000/day`).
- **WPLN (20% PPh 26) vs WPDN (PPh 21) Estimator**: Compare flat 20% PPh Pasal 26 withholding against progressive UU HPP PPh 21/OP brackets (5%–35%) across PTKP statuses (`TK/0` through `K/3`).
- **100% Local & Offline**: All stays, permit dates, and preferences remain in browser `localStorage` on your device. Zero runtime CDN dependencies.
- **Languages**: Supports Indonesian (`id`) and English (`en`) UI per `(A)`-class region-specific rules (`ID`).

## Page views

On the official site, [GoatCounter](https://www.goatcounter.com/help/privacy) counts online page visits under the fixed path `/id-kitas-183/`. The request uses a fixed title and a random cache buster. It excludes URL parameters, fragments, user input, and actions. Local previews, offline launches, and downloaded files skip counting.

## Updates and offline use

Browser tabs check for a new release each time you open or reload the page. An installed app keeps a separate copy. Use **? → Check for updates and install** in the installed app to upgrade it.

With the page focused, use `Ctrl+S`, `⌘S`, or **? → Download offline HTML** to save a standalone single-file copy (`offline.html`) that works offline without a server.

For iPhone and iPad, use Safari's Share menu and **Add to Home Screen**. For Android phones and tablets, open Chrome's menu and choose **Install** or **Add to Home screen**.

## Development

Use Node.js 22.15+ or 24+ and Git. Run from the project root:

```sh
node tools/icons.mjs
node tools/prepare-preview.mjs
node --test tools/verify.mjs
node tools/preview.mjs
```

## Author and license

I write under the pen name TaiOne, which sounds like Taiwan. If these little tools make your day a bit easier, I hope they'll bring Taiwan a little closer to your heart.

[MIT License](LICENSE) · [Handoff](docs/HANDOFF.md)
