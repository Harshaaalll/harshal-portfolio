import { splitWords } from '../../lib/motion/index.js'
import './lit.css'

/**
 * Scroll-lit text: words light up in reading order as the paragraph scrolls through the viewport
 * (CSS scroll timeline in lit.css). Without scroll timelines, or with reduced motion, every word is
 * fully lit. The text stays in one element; word spans carry no role, so it reads as one paragraph.
 */
export default function ScrollLit({ as: Tag = 'p', className = '', children, style, ...rest }) {
  const { nodes, count } = splitWords(children)
  return (
    <Tag className={`a-lit ${className}`.trim()} style={{ ...style, '--n': Math.max(count, 1) }} {...rest}>
      {nodes}
    </Tag>
  )
}
