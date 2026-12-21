// splitWords: wraps each word of some React children in <span class="a-word" style="--w: i">, so the
// scroll-lit text (src/components/anim/lit.css) can light words in reading order. Whitespace stays
// plain text and the spans carry no role, so the paragraph still reads as one sentence to screen
// readers and copies as normal text. An element (like <Mark>) is kept whole and lit as one unit, so a
// highlighted phrase lights together and its own markup is untouched.
import { Children, createElement, isValidElement } from 'react'

/** @returns {{ nodes: any[], count: number }} the new children and how many words were wrapped */
export function splitWords(children) {
  let count = 0
  const walk = (node) =>
    Children.toArray(node).flatMap((child, ci) => {
      if (typeof child === 'string' || typeof child === 'number') {
        return String(child)
          .split(/(\s+)/)
          .filter((part) => part !== '')
          .map((part, pi) =>
            /^\s+$/.test(part)
              ? part
              : createElement('span', { key: `w${ci}-${pi}`, className: 'a-word', style: { '--w': count++ } }, part),
          )
      }
      if (isValidElement(child)) {
        return [createElement('span', { key: `e${ci}`, className: 'a-word', style: { '--w': count++ } }, child)]
      }
      return [child]
    })
  const nodes = walk(children)
  return { nodes, count }
}
