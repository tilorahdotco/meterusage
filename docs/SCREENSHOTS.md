# Screenshots

These captures show MeterUsage **0.3.0** (build 101) running natively on macOS
(Apple silicon) with invented demo data. They were captured from the Electron
app's rendered windows (`--demo --candidate-profile`), without exposing any
real account data.

## Usage

<p>
  <img src="images/usage-codex.png" alt="Codex usage panel showing service status, allowance, reset credits and recorded activity" width="320">
  <img src="images/usage-claude.png" alt="Claude usage panel showing allowance and token heatmap" width="320">
</p>

The demo includes local token activity. Claude Desktop supplies allowance only;
its sample heatmap does not imply Desktop chat-history access. Codex browser
sign-in supplies separate provider-reported account history when available.

## Side notch

<p>
  <img src="images/notch-codex.png" alt="Codex hover card and narrow provider usage rail" width="256">
  <img src="images/notch-claude.png" alt="Claude hover card with the same top-anchored provider rail" width="256">
</p>

Native macOS captures confirm [ADR 0004](adr/0004-side-notch-anchor-invariant.md):
across Codex (`256 × 832`), Claude (`256 × 558`), and OpenRouter (`256 × 538`),
the window top edge stays anchored at `screenY=30`, `screenX=1660`, width `256`,
and the provider rail stays fixed at `x=220, y=0, width=36, height=417`.
Details open on hover; the rail has one design and no pin.

## Settings

![Connections and optional onboarding](images/settings-connections.png)

![Appearance, styles and panel sizing](images/settings-appearance.png)

![Separate API connections](images/settings-api.png)

API access is disabled in the synthetic demo. The footer displays the running
app version (`MeterUsage 0.3.0`).

## Sharing

![MeterUsage social preview](images/social-preview.png)

GitHub Social Preview card (`1280 × 640`, 2:1) using invented demo data,
showing the menu bar, side-notch provider rail, hover card, and pace-needle
meters for MeterUsage 0.3.0.

Older beta and legacy product screenshots are preserved in Git history and
earlier release archives. App icons, provider marks and the explicitly labeled
historical concept mockups remain.

## Styles

The style captures in the [README](../README.md#styles) show the renderer at
source revision `10cfd1c` with invented demo data. They were captured in
headless Chromium at 2x pixel density from the browser demo build
(`vp build --mode demo`, `?surface=…&style=…`). PNGs are reduced to a
256-colour palette. The notch captures put a neutral grey behind the
transparent notch window. Fonts fall back to the browser's, so type differs
from macOS.
