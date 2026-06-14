# Releasing csv007

Stable releases are built on GitHub Actions and published to [GitHub Releases](https://github.com/kyen99/csv007/releases). Installed apps with auto-update enabled check `releases/latest/download` for updates.

## Prerequisites

- macOS arm64 CI runner (configured in `.github/workflows/release.yml`)
- Push access to `https://github.com/kyen99/csv007`
- Version numbers kept in sync in **both**:
  - `electrobun.config.ts` → `app.version`
  - `package.json` → `version`

`release.baseUrl` in `electrobun.config.ts` must stay:

```ts
release: {
  baseUrl: "https://github.com/kyen99/csv007/releases/latest/download",
},
```

## Release checklist

1. **Finish and merge** the changes you want in the release.
2. **Bump the version** in `electrobun.config.ts` and `package.json` (e.g. `1.0.0` → `1.0.1`).
3. **Commit** the version bump:
   ```bash
   git add electrobun.config.ts package.json
   git commit -m "chore: release v1.0.1"
   git push origin main
   ```
4. **Tag** the commit (tag must start with `v`):
   ```bash
   git tag v1.0.1
   git push origin v1.0.1
   ```
5. **Wait for CI** — the [Release workflow](.github/workflows/release.yml) runs on tag push, executes `bun run build:stable`, and uploads `artifacts/*` to the GitHub release.
6. **Verify** on https://github.com/kyen99/csv007/releases:
   - Release exists for the tag
   - Assets include at least:
     - `stable-macos-arm64-update.json`
     - `stable-macos-arm64-csv007.dmg`
     - `stable-macos-arm64-csv007.app.tar.zst`
   - From the **second** release onward, also expect:
     - `stable-macos-arm64-<hash>.patch` (delta update)

## What gets published

| Artifact | Purpose |
| --- | --- |
| `stable-macos-arm64-csv007.dmg` | First-time install (download and open) |
| `stable-macos-arm64-update.json` | Version metadata for the in-app updater |
| `stable-macos-arm64-csv007.app.tar.zst` | Full update bundle (fallback) |
| `stable-macos-arm64-<hash>.patch` | Small delta from the previous release |

Auto-update flow in the app:

1. On launch (if enabled in Settings), stable builds call `Updater.checkForUpdate()`.
2. If a newer version exists, the app downloads the patch or full bundle.
3. On quit (or via **Settings → Install**), the app applies the update and relaunches.

Dev builds (`bun run build`) do **not** participate in auto-update.

## Local test build (before tagging)

```bash
bun install
bun run build:stable
ls artifacts/
```

Install the DMG locally:

```bash
open artifacts/stable-macos-arm64-csv007.dmg
```

Drag **csv007** to Applications. To replace an existing install, quit the app first.

`bun run install:app` copies the **dev** build (`build/dev-macos-arm64/csv007-dev.app`), not the stable release — use the DMG for release testing.

## Installing a release for daily use

1. Download `stable-macos-arm64-csv007.dmg` from the latest release.
2. Open the DMG and drag csv007 to **Applications**.
3. Optional — point the CLI at the installed app (`~/.csv007/config.json`):

   ```json
   {
     "appPath": "/Applications/csv007.app",
     "autoUpdate": true
   }
   ```

## Troubleshooting

| Problem | What to check |
| --- | --- |
| CI did not run | Tag must match `v*` and be pushed to `origin` |
| No patch file on first release | Expected — patches are generated from the previous hosted version |
| Auto-update not working | App must be a **stable** build, not dev; `autoUpdate` must be true in Settings or config |
| Wrong version shown | `app.version` in `electrobun.config.ts` at build time is what gets baked in |
| GitHub release missing assets | Check the Actions log for the Release workflow |

Useful commands:

```bash
gh run list --workflow=release.yml
gh release view v1.0.1
gh release download v1.0.1 --dir /tmp/csv007-release
```

## What an agent can do

Agents (Cursor, Codex, etc.) can handle most of the **repo-side** release prep. They **cannot** replace you for Apple signing/notarization unless you have already configured GitHub secrets.

### Agent can do

| Step | How |
| --- | --- |
| Bump versions | Edit `electrobun.config.ts` and `package.json` |
| Run local stable build | `bun run build:stable` and inspect `artifacts/` |
| Commit version bump | When you explicitly ask (e.g. `chore: release v1.0.1`) |
| Create and push tag | When you explicitly ask: `git tag v1.0.1 && git push origin v1.0.1` |
| Monitor CI | `gh run list`, `gh run watch`, read workflow logs |
| Verify release assets | `gh release view`, download and list artifacts |
| Draft release notes | Summarize changes from `git log` for the tag range |

Example prompt:

> Prepare release v1.0.1: bump versions, commit, tag, and push.

### Agent cannot do (without your setup / approval)

| Step | Why |
| --- | --- |
| Trigger CI without a git push | Workflow runs on `push: tags: v*` to GitHub |
| Push to GitHub | Needs your credentials and explicit approval |
| Code signing / notarization | Requires `ELECTROBUN_DEVELOPER_ID`, `APPLE_ID`, etc. in GitHub secrets (not configured today) |
| Publish to Mac App Store | Out of scope |
| Register csv007 as default CSV app on your Mac | OS-level preference; you set once in Finder |
| Confirm the DMG works on your machine | You should open the DMG and smoke-test once per release |

### Suggested human-only smoke test

After CI finishes:

1. Download the DMG from the release page.
2. Install to Applications.
3. Double-click a `.csv` file — it should open in csv007.
4. Open **Settings** — version matches the tag.
5. (Optional) Leave auto-update on; publish a patch release later and confirm update on quit.

## Related docs

- [Electrobun: Updates](https://blackboard.sh/electrobun/docs/guides/updates)
- [Electrobun: Bundling & Distribution](https://blackboard.sh/electrobun/docs/guides/bundling-and-distribution)
- [Electrobun: Updater API](https://blackboard.sh/electrobun/docs/apis/updater/)
