/**
 * Serialize a mixed text + math editor DOM node into a portable string.
 *
 * Plain prose is emitted verbatim; each inline equation island
 * (`.math-island` wrapping a `<math-field>`) is emitted as its LaTeX wrapped
 * in `$…$`. This format round-trips Persian/English text with embedded math
 * and is easy to store, render (KaTeX/MathJax), or re-parse.
 *
 * @param {Node} root - the contenteditable root node.
 * @returns {string}
 */
export function serializeEditor(root) {
  if (!root) return ''
  let out = ''
  for (const node of root.childNodes) {
    if (node.nodeType === Node.TEXT_NODE) {
      out += node.textContent
    } else if (node.classList?.contains('math-island')) {
      const mf = node.querySelector('math-field')
      out += ` $${mf?.value ?? ''}$ `
    } else if (node.nodeType === Node.ELEMENT_NODE) {
      out += node.textContent
    }
  }
  // Normalize non-breaking spaces, collapse runs of spaces, and trim edges.
  return out
    .replace(/ /g, ' ')
    .replace(/[ ]{2,}/g, ' ')
    .trim()
}
