// Stagger helper for `.m-stagger > *` (motion.css): the child's delay is --i × --stagger.
/** @returns {{ '--i': number, '--stagger': string }} inline style for the i-th child */
export function stagger(i, base = 60) {
  return { '--i': i, '--stagger': `${base}ms` }
}
