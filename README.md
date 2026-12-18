<p align="center">
  <img src="docs/images/icon.png" alt="MeterUsage app icon" width="96">
</p>

# MeterUsage

MeterUsage monitors AI coding allowance and usage in a macOS menu bar and
floating side notch, with unsigned desktop builds for Windows and Linux.
MeterUsage **0.3.1 (build 102)** is the public stable release. Historical Swift
source and releases remain archived under [`legacy/swift/`](legacy/swift/README.md)
for recovery.

## Download

[Download MeterUsage 0.3.1, build 102](https://github.com/tilorahdotco/meterusage/releases/download/v0.3.1/MeterUsage-0.3.1-mac-arm64.zip)
for Apple silicon, macOS 13 or later. The macOS build is Developer ID signed,
Apple notarized, and stapled. See [release notes, verification, and known limits](docs/BETA.md).

Quit MeterUsage before replacing it and keep a recovery copy of the app and
its saved data. MeterUsage checks hourly for updates when **Check for updates**
is on and shows an update notice in Usage and Settings > General with
confirmation or dismissal. Enable **Install updates automatically** (off by
default) in Settings > General to install verified updates while MeterUsage is
not in use. To check right away, right-click the menu bar icon and choose
**Check for Updates…**.

- **Upgrading:** stable `0.3.0` and Electron `0.3.0-beta.12` through `beta.29`
  on macOS and Windows are offered `0.3.1` by the in-app updater: an update
  notice by default, or a background install when **Install updates
  automatically** is on. Linux has no updater yet; download the new AppImage or
  tarball manually. Earlier betas (`beta.1` through `beta.11`) need one manual
  install.
- **Upgrading from legacy Swift 0.2.41:** quit the legacy app and install
  `MeterUsage-0.3.1-mac-arm64.zip` manually. See [ADR 0051](docs/adr/0051-electron-stable-release.md).

### Windows (unsigned build)

[Download MeterUsage 0.3.1 for Windows](https://github.com/tilorahdotco/meterusage/releases/download/v0.3.1/MeterUsage-0.3.1-win-x64.exe)
(x64 per-user installer; a [portable zip and `SHA256SUMS`](https://github.com/tilorahdotco/meterusage/releases/tag/v0.3.1)
are on the release page). This build is **unsigned**: SmartScreen shows "Windows
protected your PC". Choose **More info → Run anyway** only after the file's
SHA-256 matches `SHA256SUMS`. There is no Windows test PC. A GitHub Actions
Windows runner tested this exact build; desktop account connections, real
accounts, real upgrades and many native behaviors remain unverified on a real
PC. See [Windows 0.3.1 notes](docs/BETA.md#windows-031) and
[ADR 0038](docs/adr/0038-windows-ci-test-machine.md).

### Linux (unsigned build)

[Download the AppImage](https://github.com/tilorahdotco/meterusage/releases/download/v0.3.1/MeterUsage-0.3.1-linux-x64.AppImage)
or the [tar.gz](https://github.com/tilorahdotco/meterusage/releases/download/v0.3.1/MeterUsage-0.3.1-linux-x64.tar.gz)
for x64 Linux, and check it against
[`SHA256SUMS`](https://github.com/tilorahdotco/meterusage/releases/download/v0.3.1/SHA256SUMS)
with `sha256sum -c --ignore-missing SHA256SUMS`. The Linux build is
**unsigned** and has no in-app updates: download new versions from the release
page. See [Linux 0.3.1 notes](docs/BETA.md#linux-031).

To build the same packages from a checkout with Node 24 and pnpm:

```sh
pnpm install --frozen-lockfile
pnpm package:linux
```

This writes `release/MeterUsage-<version>-linux-x64.AppImage` and `.tar.gz`.
Either way, the AppImage needs FUSE 2 (`libfuse2`, named `libfuse2t64` on Ubuntu 24.04 and
later); the tar.gz copy does not.
MeterUsage runs in the system tray; open it from the tray menu. CLI providers
and the Codex connection work. Claude Desktop, Grok Bot Desktop and
Antigravity Desktop connections and automatic updates are not available on
Linux yet. Settings are in `~/.config/MeterUsage`, or in
`$XDG_CONFIG_HOME/MeterUsage` when `XDG_CONFIG_HOME` is an absolute path inside
your home folder. For `meterusage json` without
a display (a server or SSH), add `--ozone-platform=headless`.

On Ubuntu 24.04 and later, Chromium's sandbox needs the tar.gz copy's
`chrome-sandbox` to be owned by root with mode 4755, or an AppArmor profile for
the AppImage. Do not use `--no-sandbox`. A CI job packages and smoke-tests
each code change on a virtual display (docs-only changes skip CI); tray, panel and desktop behavior is
unverified on a real Linux desktop. See
[ADR 0050](docs/adr/0050-linux-desktop-shell.md).

Historical Swift releases and source remain archived as
[recovery references](legacy/swift/README.md).
Do not run Electron and legacy Swift together against a normal profile.
See [versions and recovery](docs/VERSIONS.md).

## Interface

<p>
  <img src="docs/images/usage-claude.png" alt="MeterUsage Claude usage panel with service status and token heatmap" width="300">
  <img src="docs/images/notch-claude.png" alt="MeterUsage hover card and compact side-notch usage rail" width="256">
</p>

Native macOS demo captures of MeterUsage 0.3.0. Claude Desktop provides allowance,
not a chat-history heatmap. See the [full screenshot gallery and capture details](docs/SCREENSHOTS.md)
for Codex, Claude, side notch and Settings.

MeterUsage includes Codex browser sign-in/account history, optional Claude Desktop
allowance, CLI sources, compact provider tabs and hover cards, provider
reordering, readable token totals, Antigravity Desktop allowance, Grok Bot Desktop (Beta),
key-free OpenCode Go local setup and separate [API billing (Beta)](docs/API_USAGE_BETA.md)
under Settings → API connections. Reuse a saved Admin key or enter a
one-time key. On macOS, **Save key in macOS Keychain** starts selected, so a pasted key is saved for reuse
after a successful fetch. Clear it to use the key once. OpenRouter retains its existing balance
and activity integration. Desktop compatibility and billing coverage vary;
see [known limits](docs/BETA.md#known-limits).

### Styles

Settings → Appearance → **Style** reskins the usage panel, side notch and
Settings. Each option shows a live preview. Styles other than Classic collapse
quiet weeks in activity charts. Service status shows in every style during an
incident and stays hidden while every provider is healthy. See
[ADR 0042](docs/adr/0042-interface-styles.md).

<table>
  <tr>
    <td align="center" width="25%"><img src="docs/images/style-classic-panel.png" alt="Classic style usage panel with demo data" width="190"><br><b>Classic</b><br><sub>the default system look</sub></td>
    <td align="center" width="25%"><img src="docs/images/style-flight-deck-panel.png" alt="Flight Deck style usage panel with demo data" width="190"><br><b>Flight Deck</b><br><sub>amber LED tapes with a pace needle</sub></td>
    <td align="center" width="25%"><img src="docs/images/style-orbit-panel.png" alt="Orbit style usage panel with demo data" width="190"><br><b>Orbit</b><br><sub>rings that track time against quota</sub></td>
    <td align="center" width="25%"><img src="docs/images/style-ledger-panel.png" alt="Ledger style usage panel with demo data" width="190"><br><b>Ledger</b><br><sub>serif figures on newsprint or ink</sub></td>
  </tr>
  <tr>
    <td align="center" width="25%"><img src="docs/images/style-terminal-panel.png" alt="Terminal style usage panel with demo data" width="190"><br><b>Terminal</b><br><sub>green phosphor with ASCII bars</sub></td>
    <td align="center" width="25%"><img src="docs/images/style-blueprint-panel.png" alt="Blueprint style usage panel with demo data" width="190"><br><b>Blueprint</b><br><sub>quotas drawn as dimension lines</sub></td>
    <td align="center" width="25%"><img src="docs/images/style-departures-panel.png" alt="Departures style usage panel with demo data" width="190"><br><b>Departures</b><br><sub>split-flap board with reset times</sub></td>
    <td align="center" width="25%"><img src="docs/images/style-arcade-panel.png" alt="Arcade style usage panel with demo data" width="190"><br><b>Arcade</b><br><sub>quota left shown as hit points</sub></td>
  </tr>
</table>

The side notch keeps the same 36-pixel rail and 220-pixel card in every style:

<table>
  <tr>
    <td align="center" width="25%"><img src="docs/images/style-classic-notch.png" alt="Classic style side notch card and rail with demo data" width="160"><br><b>Classic</b></td>
    <td align="center" width="25%"><img src="docs/images/style-flight-deck-notch.png" alt="Flight Deck style side notch card and rail with demo data" width="160"><br><b>Flight Deck</b></td>
    <td align="center" width="25%"><img src="docs/images/style-orbit-notch.png" alt="Orbit style side notch card and rail with demo data" width="160"><br><b>Orbit</b></td>
    <td align="center" width="25%"><img src="docs/images/style-ledger-notch.png" alt="Ledger style side notch card and rail with demo data" width="160"><br><b>Ledger</b></td>
  </tr>
  <tr>
    <td align="center" width="25%"><img src="docs/images/style-terminal-notch.png" alt="Terminal style side notch card and rail with demo data" width="160"><br><b>Terminal</b></td>
    <td align="center" width="25%"><img src="docs/images/style-blueprint-notch.png" alt="Blueprint style side notch card and rail with demo data" width="160"><br><b>Blueprint</b></td>
    <td align="center" width="25%"><img src="docs/images/style-departures-notch.png" alt="Departures style side notch card and rail with demo data" width="160"><br><b>Departures</b></td>
    <td align="center" width="25%"><img src="docs/images/style-arcade-notch.png" alt="Arcade style side notch card and rail with demo data" width="160"><br><b>Arcade</b></td>
  </tr>
</table>

<p><img src="docs/images/style-settings.png" alt="Style picker in Settings, Appearance, with a live preview of each style" width="640"></p>

Browser captures of invented demo data, 2x density. Browser fonts differ from
macOS. See [capture details](docs/SCREENSHOTS.md#styles).

## Installation

No Node, pnpm, Swift, Xcode, Command Line Tools or Git is required to use the
prebuilt app. Quit MeterUsage, unzip the download, drag `MeterUsage.app` to
Applications, and open it. Keep your previous app and data backup for recovery.

From a Git checkout or source archive on macOS, run:

```sh
./Scripts/make-app.sh
```

This downloads the pinned MeterUsage 0.3.1 macOS ZIP, verifies its checksum and
signature, and prepares `dist/MeterUsage.app` with its published signature
unchanged. Drag that app to Applications to install it. Failed download,
copy or verification leaves existing generated output intact and never falls
back to compilation. The frozen legacy Swift app and its
[recovery build](legacy/swift/README.md#from-a-git-checkout-no-swift) live under
`legacy/swift/`.

## Setup and data coverage

All nine provider adapters ship in MeterUsage:
Codex, Claude Code, Antigravity, OpenRouter, Grok (Beta), OpenCode Go, Cursor, Copilot
CLI and Gemini CLI. Their inputs and available measurements differ. The
[Electron source choices](docs/electron/README.md#source-choices) describe CLI
collection plus optional Codex browser sign-in and Desktop connections.

Local activity covers this machine. Provider-reported account data has its own
coverage limits. Missing tokens remain unknown. Local token costs are estimates; optional API
billing cards label provider-reported amounts separately. Provider dashboards
remain the billing source of record. Read the [privacy contract](docs/PRIVACY.md)
before changing a data source or sharing screenshots.

## Identity and recovery

MeterUsage Electron and archived legacy Swift share the same app name, bundle ID
and default macOS preferences/data locations. Normal-profile side-by-side use is
unsafe. Use only [isolated QA profiles](docs/electron/README.md#isolated-qa) for
testing. Historical Swift source and releases remain retrievable; recovery
requires a saved app and data backup. See [ADR 0051](docs/adr/0051-electron-stable-release.md).

## Documentation

- [Release guide, verification and known limits](docs/BETA.md)
- [Screenshots](docs/SCREENSHOTS.md)
- [Historical Swift recovery reference](legacy/swift/README.md)
- [Electron guide and source choices](docs/electron/README.md)
- [Versions and recovery](docs/VERSIONS.md)
- [Contributing](CONTRIBUTING.md)
- [Project knowledge](docs/KB.md) and [decision index](docs/adr/README.md)
- [Desktop connections](docs/DESKTOP-CONNECTIONS.md), [demo mode](docs/DEMO.md)
  and [side notch](docs/SIDE-NOTCH.md)
- [Concept mockups](docs/mockups/README.md) and [changelog](CHANGELOG.md)

## Compatibility links

Older root README links continue below. Detailed legacy Swift descriptions remain in
the Swift guide; product screenshots show MeterUsage 0.3.0.

<a id="choose-an-edition"></a>
See [downloads](#download).

<a id="macos-electron-migration-candidate"></a>
See the [Electron guide](docs/electron/README.md).

<a id="second-accounts"></a>
See [additional local accounts](docs/electron/README.md#advanced-local-accounts)
and [legacy Swift additional local accounts](legacy/swift/README.md#second-accounts).

<a id="requirements"></a>
See [requirements and install steps](docs/BETA.md#install).

<a id="contributing"></a>
See [contributor setup](CONTRIBUTING.md).

<a id="agent-budget-cli"></a>
See [Electron commands](docs/electron/README.md#build-and-test) and the
[legacy Swift Agent Budget CLI](legacy/swift/README.md#agent-budget-cli).

<a id="showcase"></a><a id="-showcase"></a>
<a id="ambient-time-to-empty--side-notch-hud"></a>
<a id="menu-bar--popover-dashboard"></a>
<a id="settings-accounts--providers"></a>
See [screenshots](docs/SCREENSHOTS.md).

<a id="provider-matrix"></a><a id="-provider-matrix"></a>
See [source choices](docs/electron/README.md#source-choices) and the
[legacy Swift provider matrix](legacy/swift/README.md#provider-matrix).

<a id="key-features"></a><a id="-key-features"></a>
See [Electron interface](docs/electron/README.md#current-interface).

<a id="privacy--architecture"></a><a id="-privacy--architecture"></a>
See [privacy and data handling](docs/PRIVACY.md).

<a id="download-and-installation"></a>
<a id="install-the-prebuilt-app"></a><a id="from-a-git-checkout-no-swift"></a>
See [installation](#installation).

<a id="report-a-problem"></a>
See [diagnostics and bug reports](docs/BETA.md#known-limits) and the
[reporting guide](docs/REPORTING.md).

<a id="-tldr"></a><a id="tldr"></a>
See [downloads](#download).

<a id="license--disclaimer"></a><a id="-license--disclaimer"></a>
## License and disclaimer

[MIT](LICENSE). Independent project, not affiliated with or endorsed by OpenAI,
Anthropic, Google, xAI, Microsoft or other providers.
