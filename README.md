# rtl-math-input

> RTL-aware editor for typing **Persian / English text mixed with math equations**, built on [Svelte](https://svelte.dev) + [MathLive](https://github.com/arnog/mathlive).

[![CI](https://github.com/__OWNER__/rtl-math-input/actions/workflows/ci.yml/badge.svg)](https://github.com/__OWNER__/rtl-math-input/actions/workflows/ci.yml)
[![Deploy](https://github.com/__OWNER__/rtl-math-input/actions/workflows/deploy.yml/badge.svg)](https://github.com/__OWNER__/rtl-math-input/actions/workflows/deploy.yml)

Typing math inside right-to-left (RTL) text is awkward in most editors: the
equation either breaks the text direction or the cursor jumps around. This
project solves it by letting **prose flow RTL** while each equation lives in its
own **inline left-to-right "island"** — which is exactly how a Persian or Arabic
math question is written on paper.

🔗 **Live demo:** https://__OWNER__.github.io/rtl-math-input/

![Screenshot of the RTL math editor](docs/screenshot.png)

## Features

- ✍️ **Mixed content** — type prose and drop equations anywhere inline.
- 🌐 **RTL & LTR** — switch between Persian (راست‌به‌چپ) and English; the editor
  flips direction, placeholder, and UI labels.
- 🧮 **Real math input** — equations are full [MathLive](https://github.com/arnog/mathlive)
  `<math-field>` widgets with a virtual keyboard, LaTeX shortcuts, and accessibility.
- 📤 **Portable output** — serializes to plain text with equations as `$…$`
  LaTeX, ready to store, render (KaTeX/MathJax), or re-parse.
- 🧩 **Framework-agnostic core** — the RTL "island" pattern works in React, Vue,
  or vanilla JS too (see the [integration guide](docs/INTEGRATION.md)).

## Quick start

```bash
npm install
npm run dev      # http://localhost:5173
```

Persian is selected by default — start typing your question and press
**«درج معادله» / Insert equation** wherever you need a formula.

## Scripts

| Command            | What it does                                            |
| ------------------ | ------------------------------------------------------- |
| `npm run dev`      | Start the Vite dev server with HMR                      |
| `npm run build`    | Production build to `dist/`                             |
| `npm run preview`  | Preview the production build locally                    |
| `npm test`         | Unit tests (Vitest) for the serialization logic         |
| `npm run test:e2e` | End-to-end tests (Playwright) of the real editor flow   |
| `npm run check`    | `svelte-check` (strict; informational, not gated in CI) |

## How it works

```
src/
├── App.svelte              # Layout, language selector, toolbar, output preview
└── lib/
    ├── MathEditor.svelte    # The contenteditable editor + math-field insertion
    └── serialize.js         # Pure DOM → "text + $latex$" serializer (unit-tested)
```

- The editor is a single `contenteditable` element whose `dir` is `rtl` or `ltr`.
- **Insert equation** injects a `<span class="math-island" contenteditable="false">`
  wrapping a MathLive `<math-field>`. Marking the wrapper non-editable means the
  surrounding text editing never reaches into the math internals — MathLive owns
  everything inside the island, and the island is forced `direction: ltr`.
- `serializeEditor()` walks the editor's child nodes and emits prose verbatim
  and each island as `$<latex>$`.

> **Fonts note:** MathLive's fonts/sounds are copied into `public/mathlive-fonts`
> and `public/mathlive-sounds`, and `MathfieldElement.fontsDirectory` is set using
> `import.meta.env.BASE_URL` so they resolve correctly both locally and under the
> GitHub Pages sub-path. This sidesteps a common Vite + MathLive font-loading
> issue.

## Testing & CI

GitHub Actions ([`ci.yml`](.github/workflows/ci.yml)) runs on every push and PR:

- **`unit`** — Vitest unit tests + production build.
- **`e2e`** — Playwright drives a real Chromium browser through typing Persian
  prose, inserting a `\frac{1}{2}bh` equation, toggling language, and reading the
  serialized output.

The demo auto-deploys to GitHub Pages via [`deploy.yml`](.github/workflows/deploy.yml)
on every push to `main`.

## Integrating into your own platform

See **[docs/INTEGRATION.md](docs/INTEGRATION.md)** for:

- dropping the Svelte component into an existing app,
- the framework-agnostic RTL-island recipe for React / Vue / vanilla,
- storing and rendering the `$…$` output, and
- the `MathEditor` API reference.

## License

MIT — see [LICENSE](LICENSE).
