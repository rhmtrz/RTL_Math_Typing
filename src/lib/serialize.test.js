import { describe, it, expect } from 'vitest'
import { serializeEditor } from './serialize.js'

// Build a fake editor root the way the component does: text nodes interleaved
// with `.math-island` spans that wrap a <math-field> exposing `.value`.
function buildRoot(parts) {
  const root = document.createElement('div')
  for (const part of parts) {
    if (typeof part === 'string') {
      root.appendChild(document.createTextNode(part))
    } else {
      const span = document.createElement('span')
      span.className = 'math-island'
      const mf = document.createElement('math-field')
      mf.value = part.latex
      span.appendChild(mf)
      root.appendChild(span)
    }
  }
  return root
}

describe('serializeEditor', () => {
  it('returns empty string for a null root', () => {
    expect(serializeEditor(null)).toBe('')
  })

  it('passes through plain text', () => {
    expect(serializeEditor(buildRoot(['hello world']))).toBe('hello world')
  })

  it('wraps a single equation in $…$', () => {
    expect(serializeEditor(buildRoot([{ latex: '\\frac12bh' }]))).toBe(
      '$\\frac12bh$',
    )
  })

  it('keeps Persian prose RTL-intact around an equation', () => {
    const root = buildRoot([
      'مساحت مثلث برابر است با ',
      { latex: '\\frac12bh' },
      ' است.',
    ])
    expect(serializeEditor(root)).toBe('مساحت مثلث برابر است با $\\frac12bh$ است.')
  })

  it('handles multiple equations interleaved with text', () => {
    const root = buildRoot([
      'x = ',
      { latex: 'a^2' },
      ' + ',
      { latex: 'b^2' },
    ])
    expect(serializeEditor(root)).toBe('x = $a^2$ + $b^2$')
  })

  it('emits empty $$ for an equation with no LaTeX', () => {
    expect(serializeEditor(buildRoot([{ latex: '' }]))).toBe('$$')
  })

  it('collapses non-breaking spaces and runs of spaces', () => {
    const root = buildRoot(['a   b'])
    expect(serializeEditor(root)).toBe('a b')
  })
})
