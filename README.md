# Creative Marketing Suite - ShareChat

The desktop launcher for the creative marketing team's tools. People install it once; after that it updates itself from this project.

## What lives here

| Path | What it is |
|---|---|
| `suite/suite.json` | The tool list, categories, versions, news line, and the newest launcher version |
| `suite/index.html`, `suite/style.css`, `suite/renderer.js` | The launcher's screen |
| Latest release | The launcher app itself: three zip files, one per kind of computer |

Every installed launcher reads `suite/` when it opens and every 20 minutes, and checks the latest release for the "Update now" button.

## Publishing a change

**Tools, links, versions or design:** replace the files in `suite/` and push to `main`. Every launcher shows the change within about 20 minutes, or at once with Refresh.

**A new launcher version:**
1. Create a new release (for example `v2.5.0`), mark it as the latest release, and attach the three zip files with exactly these names:
   - `Creative-Marketing-Suite-Mac-AppleSilicon.zip`
   - `Creative-Marketing-Suite-Mac-Intel.zip`
   - `Creative-Marketing-Suite-Windows.zip`
2. Push the new `suite/suite.json` that comes with it (its `launcher.latest` and `launcher.sha256` match those zips).

Every launcher then shows "Update now", downloads the new version, checks it against `sha256`, and reopens.

Keep the file names, the repository name and the `suite/` folder exactly as they are: the launcher looks for them by name.
