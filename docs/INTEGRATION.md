# Integration guide

How to add RTL math input to your own platform. There are three levels of
integration depending on your stack — pick the one that fits.

- [1. Drop the Svelte component into an existing app](#1-drop-the-svelte-component-into-an-existing-app)
- [2. Use the RTL-island pattern in React / Vue / vanilla](#2-use-the-rtl-island-pattern-in-react--vue--vanilla)
- [3. Store and render the output](#3-store-and-render-the-output)
- [`MathEditor` API reference](#matheditor-api-reference)
- [Serving the MathLive fonts](#serving-the-mathlive-fonts)
- [FAQ](#faq)

---

## 1. Drop the Svelte component into an existing app

If your app is Svelte (or SvelteKit), copy two files into your project:

```
src/lib/MathEditor.svelte
src/lib/serialize.js
```

Install MathLive and use the component:

```bash
npm install mathlive
```

```svelte
<script>
  import MathEditor from '$lib/MathEditor.svelte'

  let lang = $state('fa') // 'fa' = Persian/RTL, 'en' = English/LTR
  let editor = $state(null)

  function save() {
    const content = editor.getContent() // "text … $\\frac12bh$ …"
    // send `content` to your backend
  }
</script>

<select bind:value={lang}>
  <option value="fa">فارسی</option>
  <option value="en">English</option>
</select>

<MathEditor bind:this={editor} bind:lang />
<button onclick={save}>Save</button>
```

> The component uses Svelte 5 runes (`$state`, `$props`, `$bindable`). For a
> Svelte 4 codebase, replace `bind:this`/`$state` with the classic `bind:this`
> + `export let` equivalents — the DOM logic is unchanged.

Then [serve the MathLive fonts](#serving-the-mathlive-fonts).

---

## 2. Use the RTL-island pattern in React / Vue / vanilla

The core idea is framework-independent and only ~30 lines. MathLive registers a
standard `<math-field>` custom element that works in any framework.

**The recipe:**

1. A `contenteditable` container with `dir="rtl"` (or `"ltr"`).
2. To insert an equation, place a wrapper element that is **`contentEditable = false`**
   and **`direction: ltr`**, containing a `<math-field>`. The non-editable wrapper
   keeps the outer text editor from interfering with math editing; the forced LTR
   keeps the equation readable inside RTL prose.
3. Serialize by walking child nodes: text nodes → text, islands → `$<mathField.value>$`.

### Vanilla JS

```html
<script type="module">
  import 'mathlive'
  import { MathfieldElement } from 'mathlive'
  MathfieldElement.fontsDirectory = '/mathlive-fonts'

  const editor = document.querySelector('#editor') // <div contenteditable dir="rtl">

  document.querySelector('#insert').addEventListener('click', () => {
    const span = document.createElement('span')
    span.contentEditable = 'false'
    span.style.direction = 'ltr'
    span.style.display = 'inline-block'

    const mf = document.createElement('math-field')
    span.appendChild(mf)

    const sel = window.getSelection()
    sel.getRangeAt(0).insertNode(span)
    mf.focus()
  })

  function serialize(root) {
    let out = ''
    for (const node of root.childNodes) {
      if (node.nodeType === Node.TEXT_NODE) out += node.textContent
      else {
        const mf = node.querySelector?.('math-field')
        out += mf ? ` $${mf.value}$ ` : node.textContent
      }
    }
    return out.replace(/ /g, ' ').replace(/ {2,}/g, ' ').trim()
  }
</script>
```

### React

```jsx
import { useEffect, useRef } from 'react'
import 'mathlive'
import { MathfieldElement } from 'mathlive'

MathfieldElement.fontsDirectory = '/mathlive-fonts'

export function MathEditor({ dir = 'rtl' }) {
  const editorRef = useRef(null)

  const insertEquation = () => {
    const span = document.createElement('span')
    span.contentEditable = 'false'
    span.style.cssText = 'direction:ltr;display:inline-block'
    span.appendChild(document.createElement('math-field'))
    const sel = window.getSelection()
    sel.getRangeAt(0).insertNode(span)
    span.querySelector('math-field').focus()
  }

  return (
    <>
      <button onClick={insertEquation}>Insert equation</button>
      <div ref={editorRef} contentEditable dir={dir} suppressContentEditableWarning />
    </>
  )
}
```

> In React, also add the `math-field` tag to JSX typings if you use TypeScript,
> or just render it imperatively as above to avoid JSX intrinsic-element issues.

### Vue

```vue
<script setup>
import 'mathlive'
import { MathfieldElement } from 'mathlive'
MathfieldElement.fontsDirectory = '/mathlive-fonts'
</script>

<template>
  <div contenteditable dir="rtl"></div>
</template>
```

Vue treats `<math-field>` as a custom element automatically (configure
`compilerOptions.isCustomElement` if it warns).

---

## 3. Store and render the output

`getContent()` / `serializeEditor()` produce a single string where equations are
delimited by `$…$`, e.g.:

```text
مساحت مثلث برابر است با $\frac12bh$ است.
```

Store that string as-is. To **render** it read-only (in a question bank, a quiz,
a PDF, etc.), split on the `$…$` delimiters and render the math with a renderer:

### With KaTeX

```js
import katex from 'katex'

function renderToHtml(serialized) {
  return serialized.replace(/\$([^$]+)\$/g, (_, latex) =>
    katex.renderToString(latex, { throwOnError: false })
  )
}
// Wrap the result in a container with dir="rtl" so the prose stays RTL.
```

### With MathLive (read-only)

```js
import { convertLatexToMarkup } from 'mathlive'
const html = serialized.replace(/\$([^$]+)\$/g, (_, l) => convertLatexToMarkup(l))
```

Because equations are stored as standard LaTeX, you can render them anywhere
LaTeX is supported (MathJax, KaTeX, server-side, LaTeX→PDF pipelines).

---

## `MathEditor` API reference

| Prop / method        | Type                       | Description                                                        |
| -------------------- | -------------------------- | ------------------------------------------------------------------ |
| `lang` (prop, bindable) | `'fa' \| 'en'`          | Editor language; `'fa'` renders RTL, `'en'` renders LTR.           |
| `getContent()`       | `() => string`             | Serialize to `"text … $latex$ …"`.                                 |
| `insertEquation()`   | `() => void`               | Insert an empty equation island at the caret and focus it.         |
| `clearEditor()`      | `() => void`               | Empty the editor.                                                  |

Call the methods on the component instance you captured with `bind:this`.

---

## Serving the MathLive fonts

MathLive needs its font and sound files at runtime. Bundlers (Vite, webpack)
don't serve them from `node_modules` automatically, so copy them into your
static/public folder and point MathLive at them:

```bash
cp -R node_modules/mathlive/fonts  public/mathlive-fonts
cp -R node_modules/mathlive/sounds public/mathlive-sounds
```

```js
import { MathfieldElement } from 'mathlive'
// Use your app's base path. In Vite this is import.meta.env.BASE_URL.
MathfieldElement.fontsDirectory = '/mathlive-fonts'
MathfieldElement.soundsDirectory = '/mathlive-sounds'
```

If you host under a sub-path (e.g. GitHub Pages `/<repo>/`), prefix with the base
URL so the paths resolve, e.g. `` `${import.meta.env.BASE_URL}mathlive-fonts` ``.

Symptom of a missing setup: a console warning like *"The math fonts could not be
loaded"* and equations rendered in a fallback (non-math) font.

---

## FAQ

**Can it do Arabic / Hebrew, not just Persian?**
Yes — RTL is RTL. Set `lang`/`dir` accordingly and swap the UI strings; the
island pattern is identical.

**Why not a single `<math-field>` for the whole document?**
A `<math-field>` is a math editor, not a rich-text editor. Mixing long prose
with math is better modeled as text + inline math islands, which is what this
does. Use `\text{…}` inside one field only for short labels within a formula.

**What output format should I store?**
The `$…$` LaTeX string is the most portable. If you need structured data, you
can also read `mathField.value` per island as MathML (`mf.getValue('math-ml')`)
or ASCIIMath (`mf.getValue('ascii-math')`).
