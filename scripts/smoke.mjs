// Quick test of the live site.  node scripts/smoke.mjs [address] [commit]
// With a commit it first waits, up to 6 minutes, until that commit is the one being served.
const site = (process.argv[2] || 'https://harshal-portfolio-umber.vercel.app').replace(/\/$/, '')
const commit = process.argv[3]
// Reads the whole reply here, so one that is cut off counts as failed instead of crashing the script.
const get = async (path) => {
  try {
    const res = await fetch(site + path, { cache: 'no-store', signal: AbortSignal.timeout(15000) })
    return { ok: res.ok, status: res.status, type: res.headers.get('content-type') || 'no type', text: await res.text() }
  } catch (e) {
    return { ok: false, status: e.name, type: 'no reply', text: '' }
  }
}

if (commit) {
  const end = Date.now() + 6 * 60 * 1000
  let live
  while ((live = (await get('/version.txt')).text.trim()) !== commit) {
    if (Date.now() > end) {
      console.log(`FAIL ${commit.slice(0, 7)} is not live after 6 minutes (serving: ${live.slice(0, 40) || 'nothing'})`)
      process.exit(1)
    }
    await new Promise((r) => setTimeout(r, 10000))
  }
}

let failed = 0
async function check(path, type, contains) {
  const { ok: answered, status, type: got, text } = await get(path)
  const ok = answered && got.includes(type) && (!contains || text.includes(contains))
  if (!ok) failed++
  console.log(`${ok ? 'ok  ' : 'FAIL'} ${path} (${status}, ${got})`)
  return text
}

const app = '<div id="root">'
const home = await check('/', 'text/html', app)
for (const p of ['/projects', '/experience', '/about', '/projects/sanwaad', '/projects/sanwaad/system-design'])
  await check(p, 'text/html', app)
// The page is empty without these: the main script and the styles.
const assets = [...home.matchAll(/(?:src|href)="(\/assets\/[^"]+\.(js|css))"/g)]
if (!assets.some((a) => a[2] === 'js')) {
  failed++
  console.log('FAIL the home page loads no script')
}
for (const [, path, kind] of assets) await check(path, kind === 'js' ? 'javascript' : 'css')
await check('/resume.pdf', 'pdf', '%PDF')
await check('/og.png', 'image/png')
await check('/robots.txt', 'text/plain', 'Sitemap:')
await check('/sitemap.xml', 'xml', '<urlset')
await check('/llms.txt', 'text/plain', '# Harshal Bhambhani')

console.log(failed ? `${failed} checks failed` : 'The live site is fine')
process.exitCode = failed ? 1 : 0
