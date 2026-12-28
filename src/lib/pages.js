// The site's pages, one place: the menu, footer, "Next" links and old-link redirects all read from here.
export const SITE = 'https://harshal-portfolio-umber.vercel.app'

export const pages = [
  { to: '/projects', label: 'Projects' },
  { to: '/experience', label: 'Experience', short: 'Work' },
  { to: '/about', label: 'About' },
]

// Until 28 Dec 2026 these were sections of one long home page. Old links to them still work.
const MOVED = {
  '#projects': '/projects',
  '#experience': '/experience',
  '#skills': '/experience#skills',
  '#about': '/about',
}

/** Where an old home-page section link lives now, or null when the hash is still on the home page. */
export const movedTo = (hash) => (Object.hasOwn(MOVED, hash) ? MOVED[hash] : null)

/** The one address search engines should keep for a path. Company links are the home page. */
export function canonicalFor(pathname) {
  const path = pathname.replace(/\/+$/, '')
  return `${SITE}${/^\/hi(\/|$)/.test(path) || !path ? '/' : path}`
}
