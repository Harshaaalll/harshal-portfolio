// The 3D desk in the hero (three.js, loaded only on capable desktops; see capable.js and DeskHero.jsx).
// A desk at night: laptop showing the profile card, a stack of rulebooks, a voice headset, a desk lamp, a mug,
// and a projector that throws the flagship projects onto the wall, one title and one number at a time.
// Everything is built from primitives in code.
//
// Rendering is on demand: a frame is drawn only while something moves (intro dolly, camera easing, theme fade,
// hover, slide crossfade). Nothing runs while the hero is off screen or the tab is hidden, and the slides stop
// cycling then too. Under reduced motion there is no dolly and one static slide.
import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'

const SLIDE_MS = 4000 // time each flagship stays on the wall
const FIRST_MS = 6000 // the first flagship (Negotiation Gate, as in Start here) stays longer
const FADE_IN_MS = 420 // the canvas fade-in in desk.css (--dur-long); cycling waits for it and the dolly
const FADE_MS = 700 // crossfade between two slides
const INTRO_MS = 1200 // one-time camera dolly-in
const EASE = 0.12 // per-frame easing toward targets (pointer sway, theme fade)

// The site's one easing, --ease: cubic-bezier(0.2, 0.7, 0.2, 1), for the timed moves (dolly, crossfade).
function cubicBezier(x1, y1, x2, y2) {
  const cx = 3 * x1
  const bx = 3 * (x2 - x1) - cx
  const ax = 1 - cx - bx
  const cy = 3 * y1
  const by = 3 * (y2 - y1) - cy
  const ay = 1 - cy - by
  const sx = (t) => ((ax * t + bx) * t + cx) * t
  const sy = (t) => ((ay * t + by) * t + cy) * t
  return (x) => {
    if (x <= 0) return 0
    if (x >= 1) return 1
    let lo = 0
    let hi = 1
    let t = x
    for (let i = 0; i < 24; i += 1) {
      const v = sx(t)
      if (Math.abs(v - x) < 1e-5) break
      if (v < x) lo = t
      else hi = t
      t = (lo + hi) / 2
    }
    return sy(t)
  }
}
const ease = cubicBezier(0.2, 0.7, 0.2, 1)

// ---------- colours ----------
function cssVar(name, fallback) {
  try {
    const v = getComputedStyle(document.documentElement).getPropertyValue(name).trim()
    return v || fallback
  } catch {
    return fallback
  }
}
function color(value, fallback) {
  const c = new THREE.Color()
  try {
    c.setStyle(value)
    return c
  } catch {
    return c.set(fallback)
  }
}
function palette(theme) {
  const dark = theme === 'dark'
  return {
    dark,
    // At night the wall is --surface-3, a step above the page, so the room reads as a room and not a black
    // band. By day it is the page itself (--bg), given back a little of its own colour so the lit, tone-mapped
    // wall lands near the page tone: the room melts into the page and only the desk and its shadow stand out.
    wall: dark
      ? color(cssVar('--surface-3', '#222d34'), '#222d34')
      : color(cssVar('--bg', '#f4f7f8'), '#f4f7f8'),
    wallGlow: dark ? 0.6 : 0.4,
    accent: color(cssVar('--accent', dark ? '#7fd1bd' : '#0e6b5c'), '#0e6b5c'),
    wood: new THREE.Color(dark ? '#6a5240' : '#9a7a5a'),
    metal: new THREE.Color(dark ? '#4a515a' : '#c9ced3'),
    ink: new THREE.Color(dark ? '#1c2126' : '#2a3036'),
    paper: new THREE.Color(dark ? '#d9d4c7' : '#f1ece0'),
    hemiSky: new THREE.Color(dark ? '#3a4d61' : '#ffffff'),
    hemiGround: new THREE.Color(dark ? '#0b0d10' : '#b7a58e'),
    hemi: dark ? 0.95 : 1.25,
    sun: dark ? 0 : 1.6,
    rim: dark ? 0.6 : 0.35, // cool back light from behind-left: gives every object an edge
    lamp: dark ? 24 : 0,
    bulb: dark ? 2.2 : 0.2,
    beam: dark ? 0.1 : 0.035,
    pool: dark ? 0.55 : 0,
    halo: dark ? 0.95 : 0,
    contact: dark ? 0.6 : 0.32, // soft contact shadows under each object
    screenGlow: dark ? 1.15 : 0.8,
  }
}
// Ink for numbers on the cream slide: the light-theme accent in both themes, so it stays readable on paper.
const SLIDE_ACCENT = '#0e6b5c'

// ---------- canvas textures ----------
function textCanvas(w, h) {
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  return c
}

function drawTerminal(canvas, lines, accent) {
  const g = canvas.getContext('2d')
  const { width: W, height: H } = canvas
  g.fillStyle = '#0d1317'
  g.fillRect(0, 0, W, H)
  g.font = '500 30px "JetBrains Mono Variable", "JetBrains Mono", ui-monospace, monospace'
  g.textBaseline = 'top'
  g.fillStyle = '#7f95a6'
  g.fillText('$ cat profile.card', 40, 40)
  lines.forEach(([k, v], i) => {
    const y = 96 + i * 50
    g.fillStyle = accent
    g.fillText(`${k}:`, 40, y)
    g.fillStyle = '#d7e0e5'
    const text = `"${v}"`
    const x = 40 + g.measureText(`${k}: `).width
    g.fillText(text.length > 34 ? `${text.slice(0, 33)}…` : text, x, y)
  })
  g.fillStyle = accent
  g.fillRect(40, 96 + lines.length * 50 + 6, 16, 30)
}

const SANS = '"Inter Variable", Inter, system-ui, sans-serif'
const isDigit = (ch) => ch >= '0' && ch <= '9'

/** Width of `text` with every digit in a cell as wide as a zero (canvas has no tabular-nums switch). */
function tabularWidth(g, text) {
  const cell = g.measureText('0').width
  let w = 0
  for (const ch of text) w += isDigit(ch) ? cell : g.measureText(ch).width
  return w
}
function fillTabular(g, text, x, y) {
  const cell = g.measureText('0').width
  let cx = x
  for (const ch of text) {
    if (isDigit(ch)) {
      g.fillText(ch, cx + (cell - g.measureText(ch).width) / 2, y)
      cx += cell
    } else {
      g.fillText(ch, cx, y)
      cx += g.measureText(ch).width
    }
  }
}
/** Largest font size up to `size` at which `text` fits in `max` pixels. */
function fitFont(g, text, weight, size, max, measure = (t) => g.measureText(t).width) {
  let s = size
  g.font = `${weight} ${s}px ${SANS}`
  while (s > 36 && measure(text) > max) {
    s -= 4
    g.font = `${weight} ${s}px ${SANS}`
  }
  return s
}

/**
 * The projected slide, drawn to be read from across the room: the project title and ONE number,
 * nothing else. The number leads (about 1.75x the title); its label is set large enough to read at hero
 * scale. The "click to run" hint lives in the HTML tooltip, not on the texture.
 */
function drawSlide(canvas, slide, index, count) {
  const g = canvas.getContext('2d')
  const { width: W, height: H } = canvas
  const PAD = 84
  const max = W - PAD * 2
  const grad = g.createLinearGradient(0, 0, 0, H)
  grad.addColorStop(0, '#f6f1e6')
  grad.addColorStop(1, '#ece5d6')
  g.fillStyle = grad
  g.fillRect(0, 0, W, H)
  g.textBaseline = 'alphabetic'

  g.fillStyle = '#1b1d1f'
  fitFont(g, slide.title, 500, 96, max)
  g.fillText(slide.title, PAD - 3, 172)

  if (slide.metric) {
    const { value, label } = slide.metric
    g.fillStyle = SLIDE_ACCENT
    fitFont(g, value, 500, 168, max, (t) => tabularWidth(g, t))
    fillTabular(g, value, PAD - 7, 420)
    g.fillStyle = '#3d4247'
    fitFont(g, label, 500, 64, max)
    g.fillText(label, PAD, 522)
  }

  // Which flagship this is, as short bars (no text to read).
  if (count > 1) {
    const bw = 56
    const gap = 14
    for (let i = 0; i < count; i += 1) {
      g.fillStyle = i === index ? SLIDE_ACCENT : '#cfc7b6'
      g.fillRect(PAD + i * (bw + gap), H - 82, bw, 8)
    }
  }
}

function blobTexture() {
  const c = textCanvas(128, 128)
  const g = c.getContext('2d')
  const rg = g.createRadialGradient(64, 64, 0, 64, 64, 64)
  rg.addColorStop(0, 'rgba(0, 0, 0, 1)')
  rg.addColorStop(0.5, 'rgba(0, 0, 0, 0.55)')
  rg.addColorStop(1, 'rgba(0, 0, 0, 0)')
  g.fillStyle = rg
  g.fillRect(0, 0, 128, 128)
  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.SRGBColorSpace
  return t
}

// ---------- objects ----------
function std(col, opts = {}) {
  return new THREE.MeshStandardMaterial({ color: col, roughness: 0.65, metalness: 0.05, ...opts })
}
function mesh(geo, mat, { cast = true, receive = true } = {}) {
  const m = new THREE.Mesh(geo, mat)
  m.castShadow = cast
  m.receiveShadow = receive
  return m
}

const prefersReduced = () => {
  try {
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches
  } catch {
    return false
  }
}

/**
 * @param {HTMLCanvasElement} canvas
 * @param {{
 *   theme: 'light'|'dark',
 *   terminal: [string, string][],
 *   slides: { slug: string, title: string, metric: { value: string, label: string } | null }[],
 *   onHover?: (id: string|null, clientX: number, clientY: number) => void,
 *   onSelect?: (id: string, slide: object|null) => void,
 *   onSlide?: (slide: object) => void,
 * }} opts
 */
export function createDeskScene(canvas, opts) {
  const { terminal, slides, onHover = () => {}, onSelect = () => {}, onSlide = () => {} } = opts
  let pal = palette(opts.theme)
  const reduced = prefersReduced()

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' })
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5))
  renderer.outputColorSpace = THREE.SRGBColorSpace
  renderer.toneMapping = THREE.ACESFilmicToneMapping
  renderer.toneMappingExposure = 1.08
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = THREE.PCFSoftShadowMap

  const scene = new THREE.Scene()
  const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 30)
  const LOOK = new THREE.Vector3(-0.06, 1.44, -0.55)
  const VIEW_DIR = new THREE.Vector3(0.02, 0.12, 1).normalize() // a low eye line keeps the desk compact
  const HOME = new THREE.Vector3().copy(LOOK).addScaledVector(VIEW_DIR, 3.2)
  camera.position.copy(HOME)
  camera.lookAt(LOOK)

  // Room
  const wallMat = std(pal.wall, { roughness: 0.95, emissive: pal.wall.clone(), emissiveIntensity: pal.wallGlow })
  const wall = mesh(new THREE.PlaneGeometry(9, 5), wallMat, { cast: false })
  wall.position.set(0, 1.6, -1.25)
  scene.add(wall)

  // Desk
  const woodMat = std(pal.wood, { roughness: 0.55 })
  const desk = mesh(new RoundedBoxGeometry(2.5, 0.07, 1.2, 3, 0.02), woodMat)
  desk.position.set(0, 0.745, -0.15)
  scene.add(desk)
  const TOP = 0.78

  // Soft contact shadows: a dark blob under each object, and one on the wall behind the desk,
  // so every object has a silhouette even where the lamp's shadow map does not reach.
  const blobTex = blobTexture()
  const contactMats = []
  const contact = (w, d, x, z, strength = 1, wallY = null) => {
    const m = new THREE.MeshBasicMaterial({ map: blobTex, color: 0x000000, transparent: true, opacity: pal.contact * strength, depthWrite: false })
    m.userData.strength = strength
    contactMats.push(m)
    const p = new THREE.Mesh(new THREE.PlaneGeometry(w, d), m)
    if (wallY === null) {
      p.rotation.x = -Math.PI / 2
      p.position.set(x, TOP + 0.0015, z)
    } else {
      p.position.set(x, wallY, z)
    }
    p.renderOrder = 1
    scene.add(p)
  }
  contact(0.92, 0.66, 0.08, 0.1)
  contact(0.56, 0.44, -0.62, 0.18)
  contact(0.42, 0.34, 0.68, 0.3, 0.9)
  contact(0.18, 0.18, 0.45, 0.46, 0.9)
  contact(0.32, 0.32, -1.0, -0.38, 0.9)
  contact(0.42, 0.36, 0.86, -0.45, 0.9)
  contact(3.2, 1.1, 0, -1.248, 0.8, 0.62) // under the desk, on the wall

  const hot = {} // id -> group
  // Invisible, slightly larger click areas for thin objects (the lamp pole, the headset band).
  const hitMat = new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false })
  const hitBox = (w, h, d, x, yy, z) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), hitMat)
    m.position.set(x, yy, z)
    return m
  }
  const tag = (id, group) => {
    group.traverse((o) => {
      o.userData.hotspot = id
    })
    hot[id] = group
    scene.add(group)
    return group
  }

  // Laptop
  const metalMat = std(pal.metal, { roughness: 0.35, metalness: 0.6 })
  const laptop = new THREE.Group()
  const base = mesh(new RoundedBoxGeometry(0.7, 0.028, 0.46, 3, 0.012), metalMat)
  base.position.set(0, TOP + 0.014, 0)
  laptop.add(base)
  const keys = mesh(new THREE.PlaneGeometry(0.58, 0.2), std(pal.ink, { roughness: 0.8 }), { cast: false })
  keys.rotation.x = -Math.PI / 2
  keys.position.set(0, TOP + 0.0285, -0.04)
  laptop.add(keys)
  const hinge = new THREE.Group()
  hinge.position.set(0, TOP + 0.028, -0.22)
  hinge.rotation.x = -0.26
  const lid = mesh(new RoundedBoxGeometry(0.7, 0.45, 0.016, 3, 0.01), metalMat)
  lid.position.set(0, 0.225, -0.008)
  hinge.add(lid)
  const termCanvas = textCanvas(1024, 640)
  drawTerminal(termCanvas, terminal, `#${pal.accent.getHexString()}`)
  const termTex = new THREE.CanvasTexture(termCanvas)
  termTex.colorSpace = THREE.SRGBColorSpace
  termTex.anisotropy = 4
  const screenMat = new THREE.MeshStandardMaterial({ map: termTex, emissiveMap: termTex, emissive: 0xffffff, emissiveIntensity: pal.screenGlow, roughness: 0.4 })
  const screen = mesh(new THREE.PlaneGeometry(0.64, 0.4), screenMat, { cast: false })
  screen.position.set(0, 0.228, 0.001)
  hinge.add(screen)
  laptop.add(hinge)
  laptop.position.set(0.08, 0, 0.12)
  tag('laptop', laptop)

  // Rulebooks
  const books = new THREE.Group()
  const bookSpecs = [
    [0.38, 0.06, 0.27, pal.accent.clone(), 0.12],
    [0.36, 0.052, 0.26, new THREE.Color('#4f6475'), -0.14],
    [0.34, 0.064, 0.25, new THREE.Color('#b7791f'), 0.05],
  ]
  let y = TOP
  const bookMats = []
  for (const [w, h, d, col, rot] of bookSpecs) {
    const cover = std(col, { roughness: 0.75 })
    bookMats.push(cover)
    const b = mesh(new RoundedBoxGeometry(w, h, d, 2, 0.008), cover)
    b.position.set(0, y + h / 2, 0)
    b.rotation.y = rot
    const pages = mesh(new THREE.BoxGeometry(w - 0.02, h - 0.014, d - 0.006), std(pal.paper, { roughness: 0.9 }))
    pages.position.copy(b.position)
    pages.position.x += 0.008
    pages.rotation.y = rot
    books.add(b, pages)
    y += h
  }
  books.position.set(-0.62, 0, 0.18)
  tag('books', books)

  // Headset
  const headset = new THREE.Group()
  const inkMat = std(pal.ink, { roughness: 0.5 })
  const band = mesh(new THREE.TorusGeometry(0.12, 0.012, 12, 48, Math.PI), inkMat)
  band.position.y = 0.045
  headset.add(band)
  const cushionMat = std(pal.accent.clone().multiplyScalar(0.8), { roughness: 0.9 })
  for (const sx of [-1, 1]) {
    const cup = mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.04, 28), inkMat)
    cup.rotation.z = Math.PI / 2
    cup.position.set(sx * 0.12, 0.045, 0)
    const pad = mesh(new THREE.CylinderGeometry(0.044, 0.044, 0.012, 28), cushionMat)
    pad.rotation.z = Math.PI / 2
    pad.position.set(sx * 0.098, 0.045, 0)
    headset.add(cup, pad)
  }
  headset.add(hitBox(0.34, 0.2, 0.14, 0, 0.09, 0))
  headset.position.set(0.68, TOP, 0.3)
  headset.rotation.y = -0.6
  tag('headset', headset)

  // Mug (decorative)
  const mugMat = std(pal.paper, { roughness: 0.4 })
  const mug = mesh(new THREE.CylinderGeometry(0.048, 0.044, 0.11, 28), mugMat)
  mug.position.set(0.44, TOP + 0.055, 0.46)
  const handle = mesh(new THREE.TorusGeometry(0.028, 0.008, 8, 20), mugMat)
  handle.position.set(0.49, TOP + 0.06, 0.46)
  scene.add(mug, handle)

  // Lamp
  const lamp = new THREE.Group()
  const lampMat = std(pal.ink, { roughness: 0.45, metalness: 0.3 })
  const lampBase = mesh(new THREE.CylinderGeometry(0.09, 0.1, 0.025, 28), lampMat)
  lampBase.position.y = TOP + 0.0125
  const pole = mesh(new THREE.CylinderGeometry(0.009, 0.009, 0.52, 10), lampMat)
  pole.position.set(0, TOP + 0.27, 0)
  const arm = mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.3, 10), lampMat)
  arm.rotation.z = -1.1
  arm.position.set(0.13, TOP + 0.58, 0)
  const shade = mesh(new THREE.ConeGeometry(0.1, 0.14, 28, 1, true), std(pal.accent.clone().multiplyScalar(0.55), { side: THREE.DoubleSide, roughness: 0.5 }))
  shade.position.set(0.27, TOP + 0.6, 0)
  shade.rotation.z = -0.35
  const bulbMat = new THREE.MeshStandardMaterial({ color: 0xfff1d6, emissive: 0xffd9a0, emissiveIntensity: pal.bulb })
  const bulb = mesh(new THREE.SphereGeometry(0.03, 16, 12), bulbMat, { cast: false })
  bulb.position.set(0.28, TOP + 0.55, 0)
  lamp.add(lampBase, pole, arm, shade, bulb, hitBox(0.42, 0.72, 0.24, 0.12, TOP + 0.36, 0))
  lamp.position.set(-1.0, 0, -0.38)
  tag('lamp', lamp)
  const lampLight = new THREE.SpotLight(0xffc98a, pal.lamp, 4, 0.95, 0.6, 1.6)
  lampLight.position.set(-0.72, TOP + 0.55, -0.38)
  lampLight.target.position.set(-0.4, TOP, 0.1)
  lampLight.castShadow = true
  lampLight.shadow.mapSize.set(1024, 1024)
  lampLight.shadow.bias = -0.0005
  scene.add(lampLight, lampLight.target)
  // Lamp glow: a halo at the bulb and a warm pool on the desk, both faded in at night.
  const glowCanvas = textCanvas(128, 128)
  {
    const g = glowCanvas.getContext('2d')
    const rg = g.createRadialGradient(64, 64, 0, 64, 64, 64)
    rg.addColorStop(0, 'rgba(255, 214, 150, 1)')
    rg.addColorStop(0.4, 'rgba(255, 190, 120, 0.45)')
    rg.addColorStop(1, 'rgba(255, 170, 100, 0)')
    g.fillStyle = rg
    g.fillRect(0, 0, 128, 128)
  }
  const glowTex = new THREE.CanvasTexture(glowCanvas)
  glowTex.colorSpace = THREE.SRGBColorSpace
  const poolMat = new THREE.MeshBasicMaterial({ map: glowTex, transparent: true, opacity: pal.pool, blending: THREE.AdditiveBlending, depthWrite: false })
  const pool = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 0.9), poolMat)
  pool.rotation.x = -Math.PI / 2
  pool.position.set(-0.5, TOP + 0.002, 0.02)
  pool.renderOrder = 2
  const haloMat = new THREE.SpriteMaterial({ map: glowTex, transparent: true, opacity: pal.halo, blending: THREE.AdditiveBlending, depthWrite: false })
  const halo = new THREE.Sprite(haloMat)
  halo.scale.set(0.26, 0.26, 1)
  halo.position.set(-0.72, TOP + 0.53, -0.36)
  scene.add(pool, halo)

  // Projector + beam + wall slide
  const projector = new THREE.Group()
  const body = mesh(new RoundedBoxGeometry(0.26, 0.1, 0.21, 3, 0.02), std(pal.paper, { roughness: 0.5 }))
  body.position.y = TOP + 0.05
  const lens = mesh(new THREE.CylinderGeometry(0.036, 0.04, 0.04, 24), lampMat)
  lens.rotation.z = Math.PI / 2
  lens.position.set(-0.14, TOP + 0.055, 0)
  projector.add(body, lens)
  projector.position.set(0.86, 0, -0.45)
  projector.rotation.y = -0.55
  scene.add(projector)
  const lensWorld = new THREE.Vector3()
  projector.updateMatrixWorld(true)
  lens.getWorldPosition(lensWorld)

  // Two stacked slide faces, so one can crossfade over the other. Unlit, so the slide shows its own
  // colours (lit + glowing washed the text out by day).
  const SW = 1.28
  const SH = 0.72
  const SLIDE_POS = new THREE.Vector3(-0.3, 1.86, -1.245)
  const slideGeo = new THREE.PlaneGeometry(SW, SH)
  const wallHot = new THREE.Group()
  const faces = [0, 1].map((i) => {
    const c = textCanvas(1280, 720)
    const tex = new THREE.CanvasTexture(c)
    tex.colorSpace = THREE.SRGBColorSpace
    tex.anisotropy = 4
    const mat = new THREE.MeshBasicMaterial({ map: tex, transparent: true, opacity: i === 0 ? 1 : 0, toneMapped: false, depthWrite: false })
    const plane = mesh(slideGeo, mat, { cast: false })
    plane.position.copy(SLIDE_POS)
    plane.renderOrder = 3 + i
    wallHot.add(plane)
    return { canvas: c, tex, mat, plane }
  })
  tag('wall', wallHot)
  wallHot.add(projector) // clicking the projector also runs the demo
  scene.remove(projector)
  projector.traverse((o) => {
    o.userData.hotspot = 'wall'
  })

  const corners = [
    [-SW / 2, -SH / 2],
    [SW / 2, -SH / 2],
    [SW / 2, SH / 2],
    [-SW / 2, SH / 2],
  ].map(([x, yy]) => new THREE.Vector3(SLIDE_POS.x + x, SLIDE_POS.y + yy, SLIDE_POS.z + 0.002))
  const beamGeo = new THREE.BufferGeometry()
  const pts = []
  for (let i = 0; i < 4; i += 1) {
    const a = corners[i]
    const b = corners[(i + 1) % 4]
    pts.push(lensWorld.x, lensWorld.y, lensWorld.z, a.x, a.y, a.z, b.x, b.y, b.z)
  }
  beamGeo.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3))
  const beamMat = new THREE.MeshBasicMaterial({ color: 0xfff3d6, transparent: true, opacity: pal.beam, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide })
  const beam = new THREE.Mesh(beamGeo, beamMat)
  beam.renderOrder = 5
  scene.add(beam)

  // Light
  const hemi = new THREE.HemisphereLight(pal.hemiSky, pal.hemiGround, pal.hemi)
  scene.add(hemi)
  const sun = new THREE.DirectionalLight(0xfff4e0, pal.sun)
  sun.position.set(2.4, 3.2, 2.2)
  sun.target.position.set(0, TOP, -0.2)
  sun.castShadow = true
  sun.shadow.mapSize.set(1024, 1024)
  sun.shadow.camera.left = -2
  sun.shadow.camera.right = 2
  sun.shadow.camera.top = 2
  sun.shadow.camera.bottom = -1
  sun.shadow.bias = -0.0004
  scene.add(sun, sun.target)
  // Cool rim from behind-left. It lights the backs and tops of things, never the wall's face.
  const rim = new THREE.DirectionalLight(0xa9c8ff, pal.rim)
  rim.position.set(-2.4, 2.6, -2.2)
  rim.target.position.set(0.1, TOP, 0)
  scene.add(rim, rim.target)
  const screenLight = new THREE.PointLight(0x9fd8ff, pal.dark ? 0.6 : 0, 1.4, 2)
  screenLight.position.set(0.12, TOP + 0.3, 0.05)
  scene.add(screenLight)
  // One shadow-casting light per theme: the window light by day, the desk lamp at night.
  const castShadows = () => {
    sun.castShadow = !pal.dark
    lampLight.castShadow = pal.dark
  }
  castShadows()

  // ---------- framing ----------
  // Points that must stay in view: the slide's top corners, the lamp, the projector, the front of the desk
  // objects. The camera backs off just far enough that they span FILL_X by FILL_Y of the canvas (the canvas is
  // a little larger than the hero column and fades at its edges, so the scene fills about 85% of the column), then the view is re-centred on them.
  const KEEP = [
    [SLIDE_POS.x - SW / 2, SLIDE_POS.y + SH / 2, SLIDE_POS.z],
    [SLIDE_POS.x + SW / 2, SLIDE_POS.y + SH / 2, SLIDE_POS.z],
    [-1.12, TOP, -0.38],
    [-0.73, TOP + 0.68, -0.38],
    [1.0, TOP + 0.1, -0.45],
    [0.86, TOP + 0.1, 0.3],
    [-0.84, TOP, 0.34],
    [0.46, TOP, 0.52],
    [0.08, TOP, 0.4],
  ].map(([x, yy, z]) => new THREE.Vector3(x, yy, z))
  const FILL_X = 0.8
  const FILL_Y = 0.82
  const probe = new THREE.Vector3()
  const look = LOOK.clone()
  function spread(dist) {
    camera.position.copy(look).addScaledVector(VIEW_DIR, dist)
    camera.lookAt(look)
    camera.updateMatrixWorld(true)
    let x0 = Infinity
    let x1 = -Infinity
    let y0 = Infinity
    let y1 = -Infinity
    for (const p of KEEP) {
      probe.copy(p).project(camera)
      x0 = Math.min(x0, probe.x)
      x1 = Math.max(x1, probe.x)
      y0 = Math.min(y0, probe.y)
      y1 = Math.max(y1, probe.y)
    }
    return { x0, x1, y0, y1 }
  }
  function fitDistance() {
    let lo = 1.8
    let hi = 6
    for (let i = 0; i < 18; i += 1) {
      const mid = (lo + hi) / 2
      const s = spread(mid)
      const fits = Math.max(-s.x0, s.x1) <= FILL_X && Math.max(-s.y0, s.y1) <= FILL_Y
      if (fits) hi = mid
      else lo = mid
    }
    return hi
  }
  function frame() {
    const saved = camera.position.clone()
    look.copy(LOOK)
    let dist = fitDistance()
    // Re-centre: move the look point by the off-centre amount (in world units at the look distance), fit again.
    const s = spread(dist)
    const halfH = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * dist
    const right = new THREE.Vector3().setFromMatrixColumn(camera.matrixWorld, 0)
    const up = new THREE.Vector3().setFromMatrixColumn(camera.matrixWorld, 1)
    look.addScaledVector(right, ((s.x0 + s.x1) / 2) * halfH * camera.aspect)
    look.addScaledVector(up, ((s.y0 + s.y1) / 2) * halfH)
    dist = fitDistance()
    HOME.copy(look).addScaledVector(VIEW_DIR, dist)
    camera.position.copy(saved)
    camera.lookAt(look)
  }

  // ---------- state ----------
  let slideIndex = 0
  let front = 0 // which face is showing
  const slideAt = () => slides[slideIndex] || null
  function paintFace(face) {
    const s = slideAt()
    if (!s) return
    drawSlide(face.canvas, s, slideIndex, slides.length)
    face.tex.needsUpdate = true
  }
  paintFace(faces[front])
  if (slideAt()) onSlide(slideAt())

  const targets = {
    sway: new THREE.Vector2(0, 0),
    cam: null, // a temporary camera goal (the laptop push); null = HOME
    hemi: pal.hemi,
    sun: pal.sun,
    rim: pal.rim,
    lamp: pal.lamp,
    bulb: pal.bulb,
    beam: pal.beam,
    glow: pal.screenGlow,
    pool: pal.pool,
    halo: pal.halo,
    contact: pal.contact,
    wallGlow: pal.wallGlow,
    wall: pal.wall.clone(),
  }
  let intro = null // { start } while the one-time dolly runs
  let fade = null // { start, from, to } while a crossfade runs
  let hovered = null
  let raf = 0
  let running = false
  let visible = true
  let disposed = false
  const highlight = new THREE.Color()
  const goal = new THREE.Vector3()

  function setHover(id) {
    if (hovered === id) return
    for (const [hid, g] of Object.entries(hot)) {
      g.traverse((o) => {
        if (!o.isMesh || !o.material?.emissive || o.material === screenMat || o.material === bulbMat) return
        if (hid === id) {
          o.userData.baseEmissive ??= o.material.emissive.clone()
          highlight.copy(pal.accent).multiplyScalar(pal.dark ? 0.35 : 0.22)
          o.material.emissive.copy(highlight)
        } else if (o.userData.baseEmissive) {
          o.material.emissive.copy(o.userData.baseEmissive)
        }
      })
    }
    hovered = id
    canvas.style.cursor = id ? 'pointer' : ''
    syncCycle()
    wake()
  }

  function resize() {
    const r = canvas.getBoundingClientRect()
    const w = Math.max(1, Math.round(r.width))
    const h = Math.max(1, Math.round(r.height))
    renderer.setSize(w, h, false)
    camera.aspect = w / h
    camera.updateProjectionMatrix()
    frame()
    wake()
  }

  const near = (a, b) => Math.abs(a - b) < 0.002
  function step(now = performance.now()) {
    raf = 0
    if (disposed || !visible) {
      running = false
      return
    }
    let moving = false
    // camera: home (or a push target) + pointer sway; the intro dolly is timed, everything else eases
    goal.copy(targets.cam ?? HOME).add(new THREE.Vector3(targets.sway.x * 0.22, targets.sway.y * 0.1, 0))
    if (intro) {
      const k = ease(Math.min(1, (now - intro.start) / INTRO_MS))
      camera.position.copy(goal).addScaledVector(VIEW_DIR, 1.1 * (1 - k))
      camera.position.y += 0.18 * (1 - k)
      if (k >= 1) intro = null
      moving = true
    } else if (camera.position.distanceTo(goal) > 0.0008) {
      camera.position.lerp(goal, EASE)
      moving = true
    }
    camera.lookAt(look)
    // lights and materials
    const lerpNum = (obj, key, to) => {
      if (!near(obj[key], to)) {
        obj[key] += (to - obj[key]) * EASE
        moving = true
      }
    }
    lerpNum(hemi, 'intensity', targets.hemi)
    lerpNum(sun, 'intensity', targets.sun)
    lerpNum(rim, 'intensity', targets.rim)
    lerpNum(lampLight, 'intensity', targets.lamp)
    lerpNum(bulbMat, 'emissiveIntensity', targets.bulb)
    lerpNum(beamMat, 'opacity', targets.beam)
    lerpNum(poolMat, 'opacity', targets.pool)
    lerpNum(haloMat, 'opacity', targets.halo)
    lerpNum(screenMat, 'emissiveIntensity', targets.glow)
    lerpNum(wallMat, 'emissiveIntensity', targets.wallGlow)
    for (const m of contactMats) lerpNum(m, 'opacity', targets.contact * m.userData.strength)
    if (!wallMat.color.equals(targets.wall)) {
      wallMat.color.lerp(targets.wall, EASE)
      if (Math.abs(wallMat.color.r - targets.wall.r) < 0.002) wallMat.color.copy(targets.wall)
      wallMat.emissive.copy(wallMat.color)
      moving = true
    }
    // slide crossfade: the incoming face fades in on top of the outgoing one, then the old face is cleared
    if (fade) {
      const k = ease(Math.min(1, (now - fade.start) / FADE_MS))
      faces[fade.to].mat.opacity = k
      if (k >= 1) {
        faces[fade.from].mat.opacity = 0
        fade = null
      }
      moving = true
    }
    renderer.render(scene, camera)
    if (moving) raf = requestAnimationFrame(step)
    else running = false
  }
  function wake() {
    if (disposed || !visible || raf) return
    running = true
    raf = requestAnimationFrame(step)
  }

  // pointer
  const ray = new THREE.Raycaster()
  const ndc = new THREE.Vector2()
  function pick(e) {
    const r = canvas.getBoundingClientRect()
    ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1)
    ray.setFromCamera(ndc, camera)
    const hit = ray.intersectObjects(Object.values(hot), true)[0]
    return hit?.object.userData.hotspot ?? null
  }
  function onMove(e) {
    if (e.pointerType && e.pointerType !== 'mouse') return
    const r = canvas.getBoundingClientRect()
    targets.sway.set(((e.clientX - r.left) / r.width - 0.5) * 2, -((e.clientY - r.top) / r.height - 0.5) * 2)
    targets.sway.clampScalar(-1.2, 1.2)
    const id = pick(e)
    setHover(id)
    onHover(id, e.clientX, e.clientY)
    wake()
  }
  function onLeave() {
    targets.sway.set(0, 0)
    setHover(null)
    onHover(null, 0, 0)
    wake()
  }
  function onClick(e) {
    const id = pick(e)
    if (id) select(id)
  }
  canvas.addEventListener('pointermove', onMove)
  canvas.addEventListener('pointerleave', onLeave)
  canvas.addEventListener('click', onClick)

  let pushTimer = 0
  function select(id) {
    if (id === 'laptop') {
      // push the camera toward the laptop screen, then hand over
      targets.cam = new THREE.Vector3(0.14, 1.22, 0.95)
      wake()
      clearTimeout(pushTimer)
      pushTimer = setTimeout(() => {
        onSelect(id, slideAt())
        targets.cam = null
        wake()
      }, 520)
      return
    }
    onSelect(id, slideAt())
  }

  // slides: cycle through the flagships while the hero is on screen, the tab is shown and the visitor is not
  // pointing at the wall. One static slide under reduced motion. Nothing cycles until the intro dolly and the
  // canvas fade-in are over (`armed`), and the first slide holds for FIRST_MS, so the first slide a visitor
  // can read is always the first flagship.
  let slideTimer = 0
  let armed = false
  let armTimer = 0
  const canCycle = () =>
    armed && slides.length > 1 && !reduced && !disposed && visible && !document.hidden && hovered !== 'wall'
  function syncCycle() {
    if (canCycle()) {
      if (!slideTimer) slideTimer = setTimeout(advance, slideIndex === 0 ? FIRST_MS : SLIDE_MS)
    } else if (slideTimer) {
      clearTimeout(slideTimer)
      slideTimer = 0
    }
  }
  function advance() {
    slideTimer = 0
    if (!canCycle()) return
    if (fade) faces[fade.from].mat.opacity = 0
    const from = fade ? fade.to : front
    const to = 1 - from
    slideIndex = (slideIndex + 1) % slides.length
    paintFace(faces[to])
    // the incoming face sits just in front of the outgoing one
    faces[to].plane.position.z = SLIDE_POS.z + 0.0008
    faces[from].plane.position.z = SLIDE_POS.z
    faces[to].plane.renderOrder = 4
    faces[from].plane.renderOrder = 3
    faces[to].mat.opacity = 0
    front = to
    fade = { start: performance.now(), from, to }
    onSlide(slideAt())
    wake()
    syncCycle()
  }
  syncCycle()

  /** Back to the first flagship at once (no crossfade): used when the hero comes back into view. */
  function resetSlides() {
    if (slideIndex === 0 && !fade) return
    if (slideTimer) {
      clearTimeout(slideTimer)
      slideTimer = 0
    }
    fade = null
    slideIndex = 0
    paintFace(faces[front])
    faces[front].mat.opacity = 1
    faces[1 - front].mat.opacity = 0
    onSlide(slideAt())
  }

  // visibility: leaving the screen and coming back starts the run again from the first flagship.
  const io = new IntersectionObserver((entries) => {
    const was = visible
    visible = entries.some((en) => en.isIntersecting)
    if (visible && !was) resetSlides()
    syncCycle()
    if (visible) wake()
  })
  io.observe(canvas)
  const ro = new ResizeObserver(resize)
  ro.observe(canvas)
  const onVis = () => {
    syncCycle()
    if (!document.hidden) wake()
  }
  document.addEventListener('visibilitychange', onVis)

  resize()
  camera.position.copy(HOME)
  camera.lookAt(look)
  if (document.fonts?.ready) {
    document.fonts.ready.then(() => {
      if (disposed) return
      drawTerminal(termCanvas, terminal, `#${pal.accent.getHexString()}`)
      termTex.needsUpdate = true
      paintFace(faces[front])
      wake()
    })
  }

  return {
    get running() {
      return running
    },
    /**
     * Average time to draw one frame, to catch slow graphics. It times the drawing itself (forcing the GPU to
     * finish with a 1-pixel read), not the browser's frame clock, which a background or throttled tab slows down.
     */
    benchmark(n = 9) {
      const gl = renderer.getContext()
      const px = new Uint8Array(4)
      const once = () => {
        const t = performance.now()
        renderer.render(scene, camera)
        gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px)
        return performance.now() - t
      }
      once() // warm-up: shader compile and texture upload
      once()
      // Median, so one slow frame (graphics chip waking up from idle) does not decide it.
      const times = Array.from({ length: n }, once).sort((x, y) => x - y)
      return times[Math.floor(n / 2)]
    },
    /** Draw fewer pixels (used when the first speed check is slow). */
    lowerResolution() {
      renderer.setPixelRatio(1)
      resize()
    },
    /** The one-time dolly-in, played once when the desk first appears. Skipped under reduced motion. */
    intro() {
      if (reduced || intro || armed) return
      intro = { start: performance.now() }
      wake()
      // Start cycling only once the dolly has landed and the canvas is fully shown.
      clearTimeout(armTimer)
      armTimer = setTimeout(() => {
        armed = true
        syncCycle()
      }, Math.max(INTRO_MS, FADE_IN_MS))
    },
    setTheme(theme) {
      pal = palette(theme)
      Object.assign(targets, {
        hemi: pal.hemi,
        sun: pal.sun,
        rim: pal.rim,
        lamp: pal.lamp,
        bulb: pal.bulb,
        beam: pal.beam,
        glow: pal.screenGlow,
        pool: pal.pool,
        halo: pal.halo,
        contact: pal.contact,
        wallGlow: pal.wallGlow,
      })
      targets.wall = pal.wall.clone()
      hemi.color.copy(pal.hemiSky)
      hemi.groundColor.copy(pal.hemiGround)
      woodMat.color.copy(pal.wood)
      metalMat.color.copy(pal.metal)
      inkMat.color.copy(pal.ink)
      lampMat.color.copy(pal.ink)
      screenLight.intensity = pal.dark ? 0.6 : 0
      castShadows()
      bookMats[0].color.copy(pal.accent)
      drawTerminal(termCanvas, terminal, `#${pal.accent.getHexString()}`)
      termTex.needsUpdate = true
      wake()
    },
    focus(id) {
      setHover(id)
    },
    select,
    slide: slideAt,
    dispose() {
      disposed = true
      cancelAnimationFrame(raf)
      clearTimeout(slideTimer)
      clearTimeout(armTimer)
      clearTimeout(pushTimer)
      io.disconnect()
      ro.disconnect()
      document.removeEventListener('visibilitychange', onVis)
      canvas.removeEventListener('pointermove', onMove)
      canvas.removeEventListener('pointerleave', onLeave)
      canvas.removeEventListener('click', onClick)
      scene.traverse((o) => {
        if (o.geometry) o.geometry.dispose()
        const mats = Array.isArray(o.material) ? o.material : o.material ? [o.material] : []
        mats.forEach((m) => {
          m.map?.dispose()
          m.dispose()
        })
      })
      renderer.dispose()
    },
  }
}
