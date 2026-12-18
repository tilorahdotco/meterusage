# MeterUsage 0.3.1 release guide and known limits

MeterUsage **0.3.1, build 102** is the public stable release (`--latest`) and
default download ([ADR 0051](adr/0051-electron-stable-release.md)). This file
keeps its `docs/BETA.md` path so existing links continue to work. The macOS ZIP
supports Apple silicon and macOS 13 or later and is Developer ID signed,
notarized and stapled. Unsigned x64 builds for Windows and Linux ship alongside
it. Historical Swift source and releases remain archived under `legacy/swift/`
for recovery.

## Install

1. Download [the macOS ZIP](https://github.com/tilorahdotco/meterusage/releases/download/v0.3.1/MeterUsage-0.3.1-mac-arm64.zip)
   and [SHA256SUMS](https://github.com/tilorahdotco/meterusage/releases/download/v0.3.1/SHA256SUMS).
2. Quit MeterUsage and keep a copy of your existing app and its saved data for
   rollback. Electron shares the app identity and data locations with legacy Swift.
3. Unzip the download, move `MeterUsage.app` to Applications, and open it.
4. In Settings, choose an existing CLI source or an optional account connection.
   Selecting a method alone does not connect it. Use its connection button.

No Node, pnpm, Swift or Xcode installation is needed to use this prebuilt release.
Do not run Electron and a historical Swift app together against a normal profile.
On macOS and Windows, stable `0.3.0` and Electron `0.3.0-beta.12` through
`beta.29` are offered `0.3.1` by the in-app updater. Linux has no updater yet
(ADR 0050), so Linux users install the new AppImage or tarball manually. Earlier betas (`beta.1` through `beta.11`) and
legacy Swift `0.2.41` require a one-time manual install. Stable releases check
GitHub `/releases/latest` hourly while **Check for updates** is on, shows an
update notice in Usage and Settings > General, and supports opt-in
**Install updates automatically** (off by default) while MeterUsage is not in
use. Right-click the menu bar or notification-area icon and choose
**Check for Updates…** to check immediately. `Scripts/make-app.sh` prepares the
pinned `0.3.1` macOS release with checksum/signature verification, destination
staging and no compiler fallback, preserving the published signature. Preparing
output does not install it.

To check the ZIP in its download directory (`SHA256SUMS` also lists the
Windows and Linux files, so check only the macOS line):

```sh
grep -F 'MeterUsage-0.3.1-mac-arm64.zip' SHA256SUMS | shasum -a 256 -c -
```

Expected ZIP SHA-256:

```text
209c25b64838558a0daad917d0d5495fd957ca2d5fa80f16bc3b0af18b566206
```

The macOS ZIP was replaced on 2026-12-18 because the first upload
(`99364d60…bc54eba4`) had `__MACOSX/` entries that the in-app updater rejects.
Both ZIPs hold the same notarized app. If you downloaded the first one, it
installs by hand, but use the current ZIP and `SHA256SUMS`.

## Provider coverage

- Codex browser sign-in reads allowance and provider-reported daily account
  tokens when supplied. Missing days remain unavailable. Its account history
  is separate from this Mac's CLI sessions; universal product/device coverage
  is not established.
- Codex CLI reads existing authenticated quota and local rollout activity.
- Claude Desktop uses explicit consent and a macOS Keychain access prompt to
  read current allowance through a compatibility endpoint. Some accounts,
  including free accounts, may have no allowance token. This does not sign the
  user out of Claude Desktop. Desktop chat/token history is not collected.
- Every provider card with a quota reading shows a **Quota activity** heatmap:
  the daily rise in that provider's weekly (or longest) allowance, counting
  desktop, web and other-device use. Each provider keeps its own history.
  On first run, the current window's usage is spread over its elapsed days and
  marked estimated; earlier weeks are not backfilled. Days count only while
  MeterUsage refreshes; offline usage lands on the next reading's day. Values
  are percentage points, never inferred tokens. Tooltips add measured Claude
  Code or Codex tokens from this Mac when present.
- Claude Code CLI reads local transcript activity. Quota requires an optional
  companion file. Local activity does not cover other devices.
- Antigravity Desktop reads account allowance from one running, signed-in
  language server. The owner confirmed a live connection; broad compatibility
  and an automated desktop-versus-CLI comparison remain incomplete. Local CLI
  activity stays separate.
- Grok Bot Desktop (Beta) reads the active account's encrypted local credential
  after consent and requests allowance. Quota burn needs recent same-account
  observations and is measured in percentage points per hour, not tokens.
  Live burn-rate and broad endpoint compatibility remain unverified. Existing
  saved Cursor connections retain their original source. Consumer web sign-in
  is unavailable.
- OpenCode Go offers local session history without a key. Allowance separately
  requires an existing Go key saved by OpenCode. Only Go sessions count.
- OpenAI API and Anthropic API billing use separate owner-only snapshots.
  Settings → API connections can reuse a provider's fixed legacy Keychain
  Admin key or accept a masked one-time Admin key. Original saved keys are
  preserved. Since beta 26, a **Save key in macOS Keychain** option, selected
  by default, saves a pasted key after a successful fetch. OpenRouter keeps its existing
  balance and aggregate activity source. Read [API setup and limits](API_USAGE_BETA.md).

See [source choices](electron/README.md#source-choices),
[desktop connections](DESKTOP-CONNECTIONS.md) and [privacy](PRIVACY.md).

## Known limits

- Beta.7 starts a fresh quota activity series when a connection changes and
  preserves Muse history across collection Stop/Start. Previous beta.6 users
  should update to receive these fixes.
- Provider masks for OpenRouter, Cursor, Copilot and Gemini ship in the app.
  Muse Code uses the official Meta infinity mark from its site. Installed
  rendering of these repaired icons remains visually unchecked.

- Settings now shows the running bundle version. Source previews omit it when
  packaging metadata is absent.
- The tray renderer preloads after completed onboarding. Native first-click
  latency has not been measured, so no timing guarantee is made.
- OpenAI saved-key recovery through the installed signed helper succeeded.
  The live Settings button journey, Anthropic billing, invoice completeness
  and live Grok burn-rate acceptance remain unverified. Anthropic Priority
  Tier costs are excluded.
- Native keyboard/VoiceOver, complete setup/account/offline journeys,
  notifications/login items, sharing, update/relaunch/rollback and multi-display
  notch transitions have incomplete acceptance coverage. These are gaps in
  verification, not confirmed failures.
- Live Codex refresh was observed. Claude paid-account allowance was not
  live-tested. Optional support-report delivery and deployed relay limits
  were not verified end to end.
- The Windows build of this release is unsigned; see [Windows 0.3.1](#windows-031).
- The Linux build is unsigned and has no in-app updates or Desktop connections; see [Linux 0.3.1](#linux-031).
  Intel Mac binaries are not provided by this release.

Use Settings > Diagnostics for sanitized diagnostics and **Send report**.
The app limits report attempts to one every ten minutes, including relaunches.
Review the [report contents and privacy limits](REPORTING.md) before sending.
Never include tokens, passwords or raw account files in an issue.

## Build and screenshot identity

0.3.1 (build 102) is a stable update built from `git archive` of main
`333534f52e07ceef1d15bb699c6c1c277af454bf`. It cuts routine text and controls
from usage cards, the side notch and Settings (#153, #154) and sets the version
(#155). The macOS ZIP, the unsigned Windows installer and portable zip, and the
unsigned Linux AppImage and tar.gz come from that commit and share one
`SHA256SUMS`; each asset's GitHub digest matches it. Source passed typecheck,
1076 synthetic tests (10 skipped), production build and hosted CI. macOS was
compiled on the Mac mini, Developer ID signed, Apple notarized
(`cb6173cc-cfad-43f4-8691-7b3863fd9ccc`), stapled and Gatekeeper checked
(`Notarized Developer ID`). The Windows build passed the release workflow (run
`50372341952`). The Linux packages passed `Scripts/electron/linux-smoke.sh` on
Xvfb, and the AppImage produced a valid demo JSON report. Screenshots still show
0.3.0 and predate the 0.3.1 text cuts.

0.3.0 (build 101) is the first public stable Electron release (`--latest`),
built from `git archive` of main `f92151c143c4b9c4d8b6032657908791cc8d5149`
([ADR 0051](adr/0051-electron-stable-release.md)). It ships runtime
`app.getVersion()` reporting in headers, CLI client info, and diagnostics
(#146), refreshed native macOS demo screenshots and ADR 0004 two-height
side-notch verification (#147), and everything from the 0.3.0 beta series.
The macOS ZIP (`MeterUsage-0.3.0-mac-arm64.zip`), the unsigned Windows
installer and portable zip, and the unsigned Linux AppImage and tar.gz come
from that commit and share one `SHA256SUMS`. Source passed typecheck, 1069
synthetic tests (10 skipped), production build, installer script tests,
pre-commit hook tests, and all 12 hosted CI jobs. macOS was compiled,
Developer ID signed, Apple notarized (`90d65192-1f67-4b54-9c0c-70ba826003f2`),
stapled, Gatekeeper checked (`Notarized Developer ID`), `stageUpdate` verified,
and launched in a demo profile showing `MeterUsage 0.3.0` on an Apple silicon
Mac. The Windows build passed the release workflow (run `46822542162`). The
Linux packages were built on an x64 Linux host and passed
`Scripts/electron/linux-smoke.sh` on Xvfb with the Chromium sandbox on; the
AppImage also produced a valid schema-1 demo JSON report.

Beta.29 was built from `git archive` of main
`2853a375aeb5fbf081de7b0a92162f53d4543ad6`. Meter text fits in every interface
style and Orbit, Ledger, Departures and Arcade draw activity as a line graph
(#144). Packaging sets `0.3.0-beta.29`, build 100. The macOS app was compiled
and packaged unsigned on the Mac mini, then signed with the Developer ID key,
notarized and stapled on the fallback Mac. The macOS ZIP, the unsigned Windows
installer and portable zip, and the unsigned Linux AppImage and tar.gz come
from that commit and share one `SHA256SUMS`. Source passed typecheck, 1067
synthetic tests and production build, and hosted CI on the pull request,
including the Linux package and smoke job. Apple accepted notarization.
Stapling, Gatekeeper (`Notarized Developer ID`), bundle version and the
uploaded assets' SHA-256 were checked separately. The ZIP was installed and
launched on a Mac. The Windows build passed the release workflow (run
44992743859). The Linux packages were built on an x64 Linux host and passed
`Scripts/electron/linux-smoke.sh` on Xvfb with the Chromium sandbox on; the
AppImage also produced a demo JSON report.

Beta.28 was built from `git archive` of main
`5a0551a74d2e57a996331da9e3fb89413c306d40`. It hides the usage panel's
scrollbar (#142) and adds the first published Linux build (#136, ADR 0050).
Packaging sets `0.3.0-beta.28`, build 99. The macOS ZIP, the unsigned Windows
installer and portable zip, and the unsigned Linux AppImage and tar.gz come
from that commit and share one `SHA256SUMS`. Source passed typecheck, 1065
synthetic tests and production build, and hosted CI on main, including the
Linux package and smoke job. Apple accepted notarization. Stapling, Gatekeeper
(`Notarized Developer ID`), bundle version and the uploaded assets' SHA-256
were checked separately. The ZIP was installed and launched on a Mac, and a
demo profile of the packaged app hid the panel scrollbar while content
overflowed. The Windows build passed the release workflow (run 44972303767).
The Linux packages were built on an x64 Linux host and passed
`Scripts/electron/linux-smoke.sh` on Xvfb with the Chromium sandbox on; the
AppImage also produced a demo JSON report.

Beta.27 was built from `git archive` of main
`6c96d04ef1708e07fd9fd72fff4b8222495db9d4`. It narrows the usage panel to 360
points at Medium (324 at Small, 414 at Large) (#140) and carries everything in
beta.26. Packaging sets `0.3.0-beta.27`, build 98. The macOS ZIP and the
unsigned Windows installer and portable zip come from that commit and share
one `SHA256SUMS`. Source passed typecheck, 1064 synthetic tests and production
build, and hosted CI on main. Apple accepted notarization. Stapling,
Gatekeeper (`Notarized Developer ID`), bundle version and the uploaded assets'
SHA-256 were checked separately. The ZIP was installed and launched on a Mac,
and a demo profile of the packaged app opened the usage panel at 360 points.
The Windows build passed the release workflow (run 44969605397).

Beta.26 was built from `git archive` of main
`7e6f0bbb0454258c68f5236e1ce40f68e3215084`. It shows usage on each provider
tab, says "Runs out" only for a forecast before the reset, and simplifies
Service status and Settings → Connections (#137). It also carries API credit
totals and monthly expiry (#128–#130), Keychain saving for API Admin keys
(#126, #127), the native Antigravity CLI reader (#131, #133), the expired
Claude Desktop session message (#132) and model-only free reset labels (#123).
Packaging sets `0.3.0-beta.26`, build 97. The macOS ZIP and the unsigned
Windows installer and portable zip come from that commit and share one
`SHA256SUMS`. Source passed typecheck, 1064 synthetic tests and production
build, and hosted CI on main. Apple accepted notarization. Stapling,
Gatekeeper (`Notarized Developer ID`), bundle version and the uploaded assets'
SHA-256 were checked separately, and the ZIP was installed and launched on a
Mac. The Windows build passed the release workflow (run 44965492395).
Versions 0.3.0-beta.21 to beta.25 (builds 91–96) were built only for local
testing and never published.

Beta.20 was built from `git archive` of main
`f25f7c8649478e962fc001d6bb76554c9d9469a9`. It names the reset day and makes
reset times easier to read in every interface style (#121), adds **Check for
Updates…** to the tray right-click menu (#117), and trusts only `tilorahdotco`
release downloads in the updater (#115). Packaging sets `0.3.0-beta.20`, build
90. The macOS ZIP and the unsigned Windows installer and portable zip come from
that commit and share one `SHA256SUMS`. Source passed typecheck, 1013 synthetic
tests and production build, and hosted CI on the pull request. Apple accepted
notarization. Stapling, Gatekeeper (`Notarized Developer ID`), bundle version
and the uploaded assets' SHA-256 were checked separately. The Windows build
passed the release workflow (run 42341011274).

Beta.19 was built from `git archive` of main
`5cf9afc1a95e0addc2ed30f85ae59d319a390a67`. It shows Claude per-model weekly
plan limits, such as Fable on Max (#114), and points the Sponsor button at the
renamed account (#113). Packaging sets `0.3.0-beta.19`, build 89. The macOS
ZIP and the unsigned Windows installer and portable zip come from that commit
and share one `SHA256SUMS`. Source passed typecheck, 1009 synthetic tests and
production build, and hosted CI (`typescript`, `windows`) on the pull request.
Apple accepted notarization. Stapling, Gatekeeper (`Notarized Developer ID`),
bundle version and the uploaded assets' SHA-256 were checked separately. The
Windows build passed the release workflow (run 41768216629).

Beta.18 was built from `git archive` of main
`68ff0c80ed087389366ae75d8715e88663c68cf3`. It adds Claude free resets (#107)
and clear reasons when the Claude Code CLI or Antigravity CLI source cannot
supply allowance (#109, #111). Packaging sets `0.3.0-beta.18`, build 88. The
macOS ZIP and the unsigned Windows installer and portable zip come from that
commit and share one `SHA256SUMS`. Source passed typecheck, 1008 synthetic
tests and production build, and hosted CI (`typescript`, `windows`) on the
pull request. Apple accepted notarization. Stapling, Gatekeeper (`Notarized
Developer ID`), bundle version and the uploaded assets' SHA-256 were checked
separately. The Windows build passed the release workflow (run 41742128516).

Beta.17 was built from `git archive` of main
`206384b5aeded82f95c6ba4b18ed5a4c2684e06a`, which makes Settings wider instead
of taller (#105, ADR 0043). Packaging sets `0.3.0-beta.17`, build 87. The macOS
ZIP and the unsigned Windows installer and portable zip come from that commit
and share one `SHA256SUMS`. Source passed typecheck, 994 synthetic tests and
production build, and hosted CI (`typescript`, macOS `test`, `windows`) on the
pull request. Apple accepted notarization. Stapling, Gatekeeper (`Notarized
Developer ID`), bundle version and the uploaded assets' SHA-256 were checked
separately, and the installed app was launched on a Mac. The Windows build
passed the release workflow (run 41577638081).

Beta.16 was built from `git archive` of main
`73ce30bca997ffa733145327797d3c3bc28efc0f`. It adds selectable interface styles
(#102) and their fixes after beta.15 (#103). Packaging sets `0.3.0-beta.16`,
build 86. Source passed typecheck, 992 synthetic tests and production build,
and hosted CI (`typescript`, macOS `test`, `windows`) on that commit. Apple
accepted notarization. Stapling, Gatekeeper (`Notarized Developer ID`), bundle
version and the uploaded ZIP's SHA-256 were checked separately, and the
installed app was launched on a Mac. Beta.15 (build 85) shipped the styles
first. Beta.14 (build 84) was not published. Native side-notch captures for
the styles (ADR 0004/0042) remain pending.

Beta.12 was built from `git archive` of main
`44bf89d4802f52e1165fd0c1293406e8801a655d`, which adds the update-owner bridge
(#93) to beta.11 ahead of moving the repository to the tilorahdotco
organization. Source manifests retain `0.2.41`; packaging sets
`0.3.0-beta.12`, build 82. Screenshots are from build 61 and do not show later
controls, including the automatic-update setting.

Beta.12 source passed typecheck, 909 synthetic tests and production build, and
hosted CI (`typescript` and macOS `swift build`/`swift test`) on that commit.
Apple accepted notarization; stapling, Gatekeeper (`Notarized Developer ID`),
bundle version and the uploaded ZIP's SHA-256 were verified separately.
The paragraph below describes beta.11's validation.

Source validation passed typecheck, 902 synthetic tests and production build.
Hosted CI for the automatic-update feature (#91) passed the Electron checks,
`swift build` and `swift test`. The temporary-path fix passed the local checks
above.
Apple accepted notarization; the final ZIP passed native updater staging,
extracted signature, stapled-ticket and Gatekeeper checks. The extracted
executable returned schema-1 synthetic demo JSON without stderr, and ran as
an isolated demo process. No normal-profile installation was performed.
On 2026-11-01, an installed beta 11 with **Install updates automatically** on
replaced itself with beta 12 (build 82) and relaunched; the installed app
passed Gatekeeper as notarized Developer ID and left no staging copy in
Applications. The new artifact does not close the native acceptance gaps above.

The [screenshot gallery](SCREENSHOTS.md) uses invented demo data and the actual
release renderer. It replaces old product captures without exposing real accounts.

## Linux 0.3.1

[MeterUsage 0.3.1, build 102](https://github.com/tilorahdotco/meterusage/releases/tag/v0.3.1)
is an **unsigned** x64 Linux build from `333534f`. The first Linux build was
0.3.0-beta.28.

| Asset | SHA-256 |
| --- | --- |
| `MeterUsage-0.3.1-linux-x64.AppImage` | `7f63e6b7119ecf03bf461521e14c743be1c784900a594d9462f1d95f380c0f9d` |
| `MeterUsage-0.3.1-linux-x64.tar.gz` | `b346c8ff993354725b3a05e37fc913f46f90a718d36ca94430c8669649c9f508` |

1. Download one file and `SHA256SUMS`, then run
   `sha256sum -c --ignore-missing SHA256SUMS`.
2. AppImage: `chmod +x` it and run it. It needs FUSE 2 (`libfuse2`, or
   `libfuse2t64` on Ubuntu 24.04 and later). tar.gz: extract it and run
   `meterusage`.
3. On Ubuntu 24.04 and later, Chromium's sandbox needs the tar.gz copy's
   `chrome-sandbox` owned by root with mode 4755, or an AppArmor profile that
   allows user namespaces for the AppImage. Do not use `--no-sandbox`.

MeterUsage runs in the system tray with a fixed menu. Settings are in
`~/.config/MeterUsage`. CLI providers and the Codex connection work. Claude
Desktop, Grok Bot Desktop and Antigravity Desktop connections and in-app
updates are not available on Linux yet; download new versions from the release
page. The build was tested on virtual displays only (a GitHub `ubuntu-latest`
runner and an Xvfb smoke run), not on a real Linux desktop or tray host
([ADR 0050](adr/0050-linux-desktop-shell.md)).

## Windows 0.3.1

[MeterUsage 0.3.1, build 102](https://github.com/tilorahdotco/meterusage/releases/tag/v0.3.1) carries the
**unsigned** Windows build for x64 Windows 10/11 alongside the macOS ZIP. Both
were built from `333534f`, with one `SHA256SUMS` for all five files. Each
updater selects only its own platform's asset. The first Windows build,
[0.3.0-beta.13, build 83](https://github.com/tilorahdotco/meterusage/releases/tag/v0.3.0-beta.13), was Windows-only.

| Asset | SHA-256 |
| --- | --- |
| `MeterUsage-0.3.1-win-x64.exe` (per-user installer) | `1e2aed23b0fe20ab85d645c568e8bb065163102bd5c3ee8263c7051b53bd0132` |
| `MeterUsage-0.3.1-win-x64.zip` (portable; cannot update itself) | `2d178a27959aeffb205f922ff83b638225f7aee7dbbe77b16b6f8b03237a41a3` |

1. Download the installer and `SHA256SUMS` from the release.
2. In PowerShell, run `Get-FileHash -Algorithm SHA256 .\MeterUsage-0.3.1-win-x64.exe`
   and compare it with `SHA256SUMS`.
3. Run the installer. SmartScreen warns because there is no code-signing
   certificate; choose **More info → Run anyway** only if the hash matches.
   It installs to `%LOCALAPPDATA%\Programs\MeterUsage` without admin rights.
4. MeterUsage runs in the notification area. Windows 11 may put a new icon in
   the overflow (^); drag it to the taskbar to keep it visible.

Data and settings are in `%APPDATA%\MeterUsage`. Uninstall from **Settings →
Apps**; app data is kept. Later Windows releases install through the
in-app updater (digest-verified, unsigned; [ADR 0039](adr/0039-windows-updater.md)).

0.3.1's Windows assets were built from `333534f` by the **Windows release
build** workflow
([run 50372341952](https://github.com/tilorahdotco/meterusage/actions/runs/50372341952))
on a GitHub `windows-latest` runner, which ran Windows tests, packaging,
packaged-app smoke tests, and the silent install, update handoff and uninstall
check.

0.3.0's Windows assets were built from `f92151c` by the **Windows release
build** workflow
([run 46822542162](https://github.com/tilorahdotco/meterusage/actions/runs/46822542162)).
On a GitHub `windows-latest` runner, it passed typecheck, Windows tests,
packaging, packaged-app smoke tests, and the silent install, update handoff and
uninstall check.

Beta.29's Windows assets were built from `2853a37` by the **Windows release
build** workflow
([run 44992743859](https://github.com/tilorahdotco/meterusage/actions/runs/44992743859)).
On a GitHub `windows-latest` runner, it passed typecheck, 714 Windows tests
(11 skipped), packaging, packaged-app smoke tests, and the silent install,
update handoff and uninstall check.

Beta.28's Windows assets were built from `5a0551a` by the **Windows release
build** workflow
([run 44972303767](https://github.com/tilorahdotco/meterusage/actions/runs/44972303767)).
On a GitHub `windows-latest` runner, it passed typecheck, 712 Windows tests
(11 skipped), packaging, packaged-app smoke tests, and the silent install,
update handoff and uninstall check.

Beta.27's Windows assets were built from `6c96d04` by the **Windows release
build** workflow
([run 44969605397](https://github.com/tilorahdotco/meterusage/actions/runs/44969605397)).
On a GitHub `windows-latest` runner, it passed typecheck, 711 Windows tests
(11 skipped), packaging, packaged-app smoke tests, and the silent install,
update handoff and uninstall check.

Beta.26's Windows assets were built from `7e6f0bb` by the **Windows release
build** workflow
([run 44965492395](https://github.com/tilorahdotco/meterusage/actions/runs/44965492395)).
On a GitHub `windows-latest` runner, it passed typecheck, 711 Windows tests
(11 skipped), packaging, packaged-app smoke tests, and the silent install,
update handoff and uninstall check.

Beta.20's Windows assets were built from `f25f7c8` by the **Windows release
build** workflow
([run 42341011274](https://github.com/tilorahdotco/meterusage/actions/runs/42341011274)).
On a GitHub `windows-latest` runner, it passed typecheck, 675 Windows tests
(4 skipped), packaging, packaged-app smoke tests, and the silent install,
update handoff and uninstall check.

Beta.19's Windows assets were built from `5cf9afc` by the **Windows release
build** workflow
([run 41768216629](https://github.com/tilorahdotco/meterusage/actions/runs/41768216629)).
On a GitHub `windows-latest` runner, it passed typecheck, 674 Windows tests
(4 skipped), packaging, packaged-app smoke tests, and the silent install,
update handoff and uninstall check.

Beta.18's Windows assets were built from `68ff0c8` by the **Windows release
build** workflow
([run 41742128516](https://github.com/tilorahdotco/meterusage/actions/runs/41742128516)).
On a GitHub `windows-latest` runner, it passed typecheck, 674 Windows tests
(4 skipped), packaging, packaged-app smoke tests, and the silent install,
update handoff and uninstall check.

Beta.17's Windows assets were built from `206384b` by the **Windows release
build** workflow
([run 41577638081](https://github.com/tilorahdotco/meterusage/actions/runs/41577638081)).
On a GitHub `windows-latest` runner, it passed typecheck, 663 Windows tests
(4 skipped), packaging, packaged-app smoke tests, and the silent install,
update handoff and uninstall check.

Beta.13, the first Windows build, was built from `176b409` by the same
workflow
([run 41380556038](https://github.com/tilorahdotco/meterusage/actions/runs/41380556038)).
For that build, a GitHub Windows Server 2025 runner checked:

- 650 Windows tests, including a real DPAPI round trip, npm and `cmd.exe` shim
  handling and a synthetic Claude Desktop connection;
- packaged headless JSON and a demo GUI launch and relaunch;
- packaged `node:sqlite`;
- silent install, the updater's `/S --updated --force-run` relaunch, and
  silent uninstall.

Unverified on a real PC:

- desktop connections against real Claude Desktop, Grok Bot Desktop and
  Antigravity installs ([ADR 0040](adr/0040-windows-desktop-connections.md));
- Codex sign-in through Credential Manager;
- real provider CLIs and accounts;
- SmartScreen and antivirus behavior;
- an in-app upgrade between two versions;
- taskbar positions, multiple monitors and high DPI;
- notifications, launch at login, sleep and resume, accessibility;
- Windows 10, ARM64 and managed PCs.

**Use saved key** and saved Grok-via-Cursor connections are macOS-only.

