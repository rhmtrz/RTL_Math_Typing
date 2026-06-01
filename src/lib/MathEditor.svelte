<script>
  import { onMount } from 'svelte'
  import { serializeEditor } from './serialize.js'

  // Bindable props so the parent can read/control the editor.
  let {
    lang = $bindable('fa'),   // 'fa' (Persian, RTL) or 'en' (English, LTR)
  } = $props()

  // The contenteditable root that holds mixed text + inline <math-field> nodes.
  let editor = $state(null)
  // Last known caret range inside the editor, so toolbar clicks can insert there.
  let savedRange = null

  const placeholders = {
    fa: 'سؤال خود را اینجا بنویسید… برای افزودن معادله دکمه «درج معادله» را بزنید.',
    en: 'Type your question here… press “Insert equation” to add math.',
  }

  // dir/lang derived from the chosen language.
  let dir = $derived(lang === 'fa' ? 'rtl' : 'ltr')

  onMount(async () => {
    // Importing mathlive registers the <math-field> custom element globally.
    const { MathfieldElement } = await import('mathlive')
    // Vite doesn't serve MathLive's fonts/sounds from node_modules, so we point
    // at the copies placed under /public. BASE_URL keeps paths correct when the
    // app is hosted under a sub-path (e.g. GitHub Pages /<repo>/).
    const base = import.meta.env.BASE_URL
    MathfieldElement.fontsDirectory = `${base}mathlive-fonts`
    MathfieldElement.soundsDirectory = `${base}mathlive-sounds`
  })

  // Remember where the caret is whenever it moves inside the editor.
  function rememberSelection() {
    const sel = window.getSelection()
    if (!sel || sel.rangeCount === 0) return
    const range = sel.getRangeAt(0)
    if (editor && editor.contains(range.commonAncestorContainer)) {
      savedRange = range.cloneRange()
    }
  }

  function restoreSelection() {
    const sel = window.getSelection()
    sel.removeAllRanges()
    if (savedRange) {
      sel.addRange(savedRange)
    } else {
      // Fall back to the end of the editor.
      const range = document.createRange()
      range.selectNodeContents(editor)
      range.collapse(false)
      sel.addRange(range)
    }
  }

  // Build an inline, atomic math-field island. It is contenteditable=false from
  // the outer editor's perspective so the surrounding text editing never reaches
  // into its internals — MathLive owns everything inside it.
  function makeMathIsland(initialLatex = '') {
    const wrap = document.createElement('span')
    wrap.className = 'math-island'
    wrap.contentEditable = 'false'

    const mf = document.createElement('math-field')
    mf.setAttribute('math-virtual-keyboard-policy', 'manual')
    // A compact inline look.
    mf.style.display = 'inline-block'
    mf.style.verticalAlign = 'middle'
    if (initialLatex) mf.value = initialLatex

    // Pressing Enter / leaving the field returns focus to flowing text.
    mf.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault()
        focusAfter(wrap)
      }
    })

    wrap.appendChild(mf)
    return { wrap, mf }
  }

  // Place a plain-text caret right after the given node so the user can keep
  // typing prose after an equation.
  function focusAfter(node) {
    const sel = window.getSelection()
    const range = document.createRange()
    // Ensure there is a text node after the island to land the caret in.
    let after = node.nextSibling
    if (!after || after.nodeType !== Node.TEXT_NODE) {
      after = document.createTextNode(' ')
      node.parentNode.insertBefore(after, node.nextSibling)
    }
    range.setStart(after, after.length)
    range.collapse(true)
    sel.removeAllRanges()
    sel.addRange(range)
    editor.focus()
    rememberSelection()
  }

  export function insertEquation() {
    editor.focus()
    restoreSelection()

    const sel = window.getSelection()
    const range = sel.getRangeAt(0)
    range.deleteContents()

    const { wrap, mf } = makeMathIsland()
    range.insertNode(wrap)

    // Move caret after the island and focus the math-field for immediate typing.
    focusAfter(wrap)
    requestAnimationFrame(() => {
      mf.focus()
      mf.executeCommand?.(['showVirtualKeyboard'])
    })
  }

  export function clearEditor() {
    editor.innerHTML = ''
    savedRange = null
    editor.focus()
  }

  // Serialize the editor to a string: prose kept as text, equations as $...$ LaTeX.
  export function getContent() {
    return serializeEditor(editor)
  }
</script>

<div
  class="editor"
  bind:this={editor}
  contenteditable="true"
  {dir}
  lang={lang}
  data-placeholder={placeholders[lang]}
  role="textbox"
  tabindex="0"
  aria-multiline="true"
  onkeyup={rememberSelection}
  onmouseup={rememberSelection}
  onfocus={rememberSelection}
></div>

<style>
  .editor {
    min-height: 9rem;
    padding: 1rem 1.1rem;
    border: 2px solid #d4d7e0;
    border-radius: 12px;
    background: #fff;
    font-size: 1.25rem;
    line-height: 2.2;
    color: #1c1f26;
    outline: none;
    transition: border-color 0.15s ease;
    /* Persian-friendly stack with Latin fallback. */
    font-family: 'Vazirmatn', 'Segoe UI', Tahoma, system-ui, sans-serif;
  }
  .editor:focus-within {
    border-color: #5b8def;
  }
  .editor:empty::before {
    content: attr(data-placeholder);
    color: #9aa0ad;
    pointer-events: none;
  }

  /* Each equation is an inline LTR island flowing inside RTL/LTR prose. */
  :global(.math-island) {
    display: inline-block;
    direction: ltr;
    margin: 0 0.15em;
    padding: 1px 3px;
    border-radius: 6px;
    background: #eef3ff;
    box-shadow: inset 0 0 0 1px #cfe0ff;
    user-select: none;
  }
  :global(.math-island math-field) {
    font-size: 1.1rem;
    --selection-background-color: #c9defc;
  }
</style>
