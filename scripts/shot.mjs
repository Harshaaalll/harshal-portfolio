// Screenshots at real phone and laptop sizes, for review boards. Uses installed Chrome, no packages.
//   node scripts/shot.mjs <url> <out.png> [--w=390] [--h=844] [--theme=dark|light] [--full] [--sel=".css"] [--wait=1500]
// --full: the whole page. --sel: only that element. --js: run this first, to
// mock up a change without touching the code. Motion is reduced. Prints anything cut off at the right edge.
import { spawn } from 'node:child_process'
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

const [url, out, ...rest] = process.argv.slice(2)
const opt = Object.fromEntries(rest.map((a) => a.replace(/^--/, '').split(/=(.*)/s).slice(0, 2)))
const width = Number(opt.w ?? 390)
const height = Number(opt.h ?? 844)
const theme = opt.theme ?? 'dark'
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

const dir = mkdtempSync(join(tmpdir(), 'shot-'))
const chrome = spawn(
  process.env.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe',
  ['--headless=new', '--remote-debugging-port=0', `--user-data-dir=${dir}`, '--no-first-run', '--hide-scrollbars', 'about:blank'],
  { stdio: ['ignore', 'ignore', 'pipe'] },
)
const killer = setTimeout(() => { console.error('timed out'); chrome.kill(); process.exit(1) }, 45000)

try {
  const port = await new Promise((ok) => {
    let buf = ''
    chrome.stderr.on('data', (d) => { const m = (buf += d).match(/127\.0\.0\.1:(\d+)/); if (m) ok(m[1]) })
  })
  const page = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find((t) => t.type === 'page')
  const ws = new WebSocket(page.webSocketDebuggerUrl)
  await new Promise((ok) => { ws.onopen = ok })
  let id = 0
  const waiting = new Map()
  let loaded
  const load = new Promise((ok) => { loaded = ok })
  ws.onmessage = ({ data }) => {
    const m = JSON.parse(data)
    if (m.method === 'Page.loadEventFired') loaded()
    if (m.id) { const w = waiting.get(m.id); m.error ? w.no(new Error(m.error.message)) : w.ok(m.result) }
  }
  const send = (method, params = {}) => new Promise((ok, no) => { waiting.set(++id, { ok, no }); ws.send(JSON.stringify({ id, method, params })) })
  const evaluate = async (expression) => (await send('Runtime.evaluate', { expression, returnByValue: true })).result.value

  await send('Page.enable')
  await send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: width < 600 ? 2 : 1, mobile: width < 600 })
  await send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-color-scheme', value: theme }, { name: 'prefers-reduced-motion', value: 'reduce' }] })
  await send('Page.navigate', { url })
  await load
  await sleep(Number(opt.wait ?? 1500))
  if (opt.js) await evaluate(opt.js)
  const params = { format: 'png' }
  if ('full' in opt || opt.sel) {
    const target = JSON.stringify(opt.sel ?? 'html')
    const box = await evaluate(`(() => { const e = document.querySelector(${target}); if (!e) return null
      const r = e.getBoundingClientRect(); return { x: r.x + scrollX, y: r.y + scrollY, width: r.width, height: r.height } })()`)
    if (!box) throw new Error(`nothing matches ${opt.sel}`)
    Object.assign(params, { captureBeyondViewport: true, clip: { ...box, scale: 1 } })
  }
  writeFileSync(out, Buffer.from((await send('Page.captureScreenshot', params)).data, 'base64'))
  // The page clips sideways overflow, so scrollWidth hides it. Look for elements past the right edge instead,
  // leaving out anything inside its own scroll box.
  const cut = await evaluate(`(() => {
    const scrolls = (e) => { for (let p = e.parentElement; p && p !== document.body; p = p.parentElement)
      if (/auto|scroll|hidden/.test(getComputedStyle(p).overflowX)) return true }
    return [...document.querySelectorAll('main *')]
      .filter((e) => { const r = e.getBoundingClientRect(); return r.width > 1 && r.right > document.documentElement.clientWidth + 1 && !scrolls(e) })
      .slice(0, 3).map((e) => e.tagName + '.' + (e.getAttribute('class') ?? '')).join(', ')
  })()`)
  console.log(out, `${width}px ${theme}`, cut ? `CUT OFF: ${cut}` : 'nothing cut off', '|', await evaluate('location.pathname + location.hash + " | " + document.title'))
  await Promise.race([send('Browser.close').catch(() => {}), sleep(1000)])
} finally {
  clearTimeout(killer)
  chrome.kill()
  await sleep(300)
  try { rmSync(dir, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 }) } catch { /* Chrome still closing */ }
}
process.exit(0)
