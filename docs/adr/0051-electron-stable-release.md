# ADR 0051: Graduate MeterUsage Electron to public stable release 0.3.0

- Status: Accepted
- Date: 2026-12-02
- Amends: [ADR 0034](0034-electron-beta-default.md) (beta-only default
  distribution) and [ADR 0024](0024-electron-primary-swift-retirement.md)
  (stable cutover status)

## Context

MeterUsage Electron has been the sole offered app and active development target
since [ADR 0034](0034-electron-beta-default.md), reaching `0.3.0-beta.29`
(build 100) across macOS, Windows, and Linux. GitHub `/releases/latest` still
pointed at legacy Swift `0.2.41` from 2026-10-05, while public documentation
and installer pins presented MeterUsage as a beta.

Two concrete constraints govern moving `/releases/latest` to Electron:

1. Legacy Swift `0.2.41` (`legacy/swift/Sources/MeterUsage/Services/UpdateChecker.swift`)
   polls `/releases/latest` for an unsuffixed `MeterUsage-<version>.zip` asset
   and runs `codesign --force --deep -s -` on the extracted replacement, which
   strips an Electron Developer ID signature. Isolated Swift-to-Electron
   auto-upgrade and rollback testing remains unverified.
2. Windows and Linux builds remain unsigned and verified on CI runners only
   ([ADR 0038](0038-windows-ci-test-machine.md),
   [ADR 0050](0050-linux-desktop-shell.md)).

## Decision

Graduate MeterUsage on macOS (Apple silicon, macOS 13+) out of beta with public
stable release **`0.3.0` (build `101`)**, published as a non-prerelease GitHub
Release (`--latest`).

- **Source version:** set `package.json` to `0.3.0` and keep `electron-builder.yml`
  at `buildVersion: "101"`. Electron startup continues to pass `app.getVersion()`
  for request headers, CLI client info, and diagnostics.
- **macOS release asset naming (`MeterUsage-0.3.0-mac-arm64.zip`):** keep the
  `-mac-arm64.zip` filename for stable macOS releases (`electron-builder.yml`
  uses `MeterUsage-${version}-mac-${arch}.zip`). Electron beta 12 through
  beta 29 and Electron stable `0.3.0+` both accept `MeterUsage-<v>-mac-arm64.zip`
  (`src/main/updater.ts`). Existing Electron beta 12+ users automatically
  receive `0.3.0`, and stable `0.3.0+` users poll `/releases/latest` for future
  stable updates. Legacy Swift `0.2.41` ignores `-mac-arm64.zip`, preventing an
  unverified ad-hoc re-signed auto-upgrade; any remaining Swift `0.2.41` user
  migrates manually by installing the signed Electron release.
- **Legacy Swift archive:** keep `legacy/swift/` frozen in place as recovery
  and reference material. Deleting `legacy/swift/` remains a separate future
  change.
- **Feature-level Beta badges:** keep feature-level `Beta` labels on Grok
  (Grok Bot Desktop) and API connections in the UI and docs until their live
  compatibility and billing verification is complete.
- **Windows and Linux honesty:** publish Windows (`-win-x64.exe`, `-win-x64.zip`)
  and Linux (`-linux-x64.AppImage`, `-linux-x64.tar.gz`) in the same `v0.3.0`
  release and `SHA256SUMS`, while explicitly labeling both as **unsigned** builds
  verified on GitHub Actions runners / Xvfb rather than physical Windows or
  Linux desktops. Linux still has no in-app updater or Desktop connections.
- **Known limits stay documented:** graduating to `0.3.0` accepts remaining
  open verification items (VoiceOver, multi-display notch transitions, live
  Anthropic API billing, live Grok burn rate, and real-PC/real-desktop Windows
  and Linux checks) as documented known limits rather than claiming they passed.

## Verification

- `pnpm typecheck`, `pnpm test`, `pnpm build`, `tests/scripts/make-app-tests.sh`,
  and `.githooks/test-pre-commit.py` on a Linux host plus full GitHub Actions
  CI (`ci`, `linux`, `windows`).
- Updater regression tests proving `0.3.0-beta.29` upgrades to stable `0.3.0`
  and `0.3.0` polls `/releases/latest` with `MeterUsage-<v>-mac-arm64.zip`.
- Fresh demo UI screenshots and [ADR 0004](0004-side-notch-anchor-invariant.md)
  two-height side-notch captures on an Apple silicon Mac.
- Signed, notarized, stapled, and Gatekeeper-verified macOS artifact, Windows
  release workflow smoke run, and Linux Xvfb + AppImage smoke checks for the
  exact `v0.3.0` release commit.
