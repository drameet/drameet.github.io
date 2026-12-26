# How to Update & Publish Both (Online CV + GitHub Profile)

Everything is driven from **one file**: `data/cv.json`.

## 1. Edit Your CV Once
Update `data/cv.json` with your real:
- `githubUsername` and `cvUrl` (e.g. `https://<username>.github.io/`)
- `experience`, `education`, `publications`, `speaking`, and `projects`
- Optional `orcidUrl`, `scholarUrl`, and `pubmedUrl`

## 2. Regenerate Both Outputs
```powershell
node scripts/build.mjs
```
This updates:
- **`index.html`** — Your public, mobile-first, print-to-PDF Online CV website
- **`PROFILE_README.md`** — Your clean, understated GitHub Profile README

## 3. Publish Free on GitHub
1. Create a public repo named **`<your-username>.github.io`** and push `index.html` (plus `data/`, `scripts/`).
   - Enable **Settings → Pages → Deploy from branch (`main` / root)**.
   - Your Online CV goes live at `https://<your-username>.github.io/`.
2. Create a second public repo named **`<your-username>`** (exact match to your GitHub username).
   - Copy the contents of `PROFILE_README.md` into that repo's `README.md`.
   - It immediately renders at `https://github.com/<your-username>` with a link pointing straight to your full Online CV.
