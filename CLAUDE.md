# gcl-inha.github.io

Homepage of the Generative Computing Lab (인하대학교 생성컴퓨팅 연구실), served at https://gcl-inha.github.io. Plain static HTML; every push to `main` deploys.

## Layout

- `site/` is what gets served.
  - Edited by hand: `index.html`, `index.en.html` (home, including its news list), `papers.js`, `covers.js`, `research.js`, `site.css`, `404.html`, `img/`.
  - Generated, never edit directly: the `people`, `publications`, `research`, `projects`, `teaching`, `news` and `join-us` pages and their `.en.html`. CI rebuilds them on every deploy, so hand edits are lost.
  - `site/<page>/index.html` and `site/en/...` redirect the old MkDocs addresses. Keep them.
- `content/`: the text of the generated pages (`data/*.yml`, `docs/research*.md`, `docs/join-us*.md`) and publication thumbnails.
- `bin/build2.py` builds the generated pages; `bin/prose.py` holds the Research theme text.
- Branch `legacy`: the previous MkDocs site.

## Build, preview, deploy

```sh
uv run --no-project --python 3.12 --with pyyaml --with markdown --with pillow python bin/build2.py content site
cd site && python3 -m http.server 8000
```

Run the build before committing so `site/` matches what CI produces. `.github/workflows/pages.yml` runs the same build and publishes `site/`. Pull before editing; other machines and agents push too.

## Design

The look aims at Toss: light, clean and calm, with generous space and few lines. The research cards carry the colour and the motion; the rest of the site stays quiet and typographic. All cards share one grammar (described in `covers.js`), so a new card should look like it belongs to the set. A university lab site first: readable text and an honest, simple structure come before decoration.

## Rules

- Korean and English pages come in pairs; change both.
- Check visual changes on a wide screen and a phone before pushing.
