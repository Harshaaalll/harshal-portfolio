// The 3D desk in the hero (three.js, loaded only on capable desktops; see capable.js and DeskHero.jsx).
// A desk at night: laptop showing the profile card, a stack of rulebooks, a voice headset, a desk lamp, a mug,
// and a projector that beams the flagship projects onto the wall. Everything is built from primitives in code.
//
// Rendering is on demand: a frame is drawn only while something moves (camera easing, theme fade, hover, slide
// change). Nothing runs while the hero is off screen or the tab is hidden.
import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'

const SLIDE_MS = 5200
const EASE = 0.12 // per-frame easing toward targets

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
    wall: color(cssVar('--surface-2', dark ? '#161d22' : '#e8eef0'), dark ? '#161d22' : '#e8eef0').multiplyScalar(dark ? 0.9 : 1),
    accent: color(cssVar('--accent', dark ? '#7fd1bd' : '#0e6b5c'), '#0e6b5c'),
    wood: new THREE.Color(dark ? '#5b4636' : '#9a7a5a'),
    metal: new THREE.Color(dark ? '#3a4048' : '#c9ced3'),
    ink: new THREE.Color(dark ? '#1c2126' : '#2a3036'),
    paper: new THREE.Color(dark ? '#d9d4c7' : '#f1ece0'),
    hemiSky: new THREE.Color(dark ? '#2b3a4a' : '#ffffff'),
    hemiGround: new THREE.Color(dark ? '#0b0d10' : '#b7a58e'),
    hemi: dark ? 0.7 : 1.25,
    sun: dark ? 0 : 1.6,
    lamp: dark ? 22 : 0,
    bulb: dark ? 2.2 : 0.2,
    beam: dark ? 0.11 : 0.035,
    pool: dark ? 0.55 : 0,
    halo: dark ? 0.95 : 0,
    screenGlow: dark ? 1.15 : 0.8,
  }
}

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

function drawSlide(canvas, slide, accent) {
  const g = canvas.getContext('2d')
  const { width: W, height: H } = canvas
  const grad = g.createLinearGradient(0, 0, 0, H)
  grad.addColorStop(0, '#f6f1e6')
  grad.addColorStop(1, '#ece5d6')
  g.fillStyle = grad
  g.fillRect(0, 0, W, H)
  g.textBaseline = 'alphabetic'
  g.fillStyle = '#6b6457'
  g.font = '500 30px "Inter Variable", Inter, system-ui, sans-serif'
  g.fillText('Now showing', 64, 92)
  g.fillStyle = '#1b1d1f'
  g.font = '600 104px "Inter Variable", Inter, system-ui, sans-serif'
  g.fillText(slide.title, 60, 250, W - 120)
  g.fillStyle = '#3d4247'
  g.font = '400 40px "Inter Variable", Inter, system-ui, sans-serif'
  g.fillText(slide.role, 64, 320, W - 128)
  if (slide.metric) {
    g.font = '500 34px "JetBrains Mono Variable", ui-monospace, monospace'
    g.fillStyle = accent
    g.fillText(slide.metric, 64, 420, W - 128)
  }
  g.fillStyle = '#6b6457'
  g.font = '500 30px "Inter Variable", Inter, system-ui, sans-serif'
  g.fillText('Click to run the demo', 64, H - 64)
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

/**
 * @param {HTMLCanvasElement} canvas
 * @param {{
 *   theme: 'light'|'dark',
 *   terminal: [string, string][],
 *   slides: { slug: string, title: string, role: string, metric?: string }[],
 *   onHover?: (id: string|null, clientX: number, clientY: number) => void,
 *   onSelect?: (id: string, slide: object|null) => void,
 *   onSlide?: (slide: object) => void,
 * }} opts
 */
export function createDeskScene(canvas, opts) {
  const { terminal, slides, onHover = () => {}, onSelect = () => {}, onSlide = () => {} } = opts
  let pal = palette(opts.theme)

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' })
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5))
  renderer.outputColorSpace = THREE.SRGBColorSpace
  renderer.toneMapping = THREE.ACESFilmicToneMapping
  renderer.toneMappingExposure = 1.05
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = THREE.PCFSoftShadowMap

  const scene = new THREE.Scene()
  const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 30)
  const LOOK = new THREE.Vector3(0, 1.12, -0.4)
  const HOME = new THREE.Vector3(0.05, 1.72, 3.35)
  camera.position.copy(HOME)
  camera.lookAt(LOOK)

  // Room
  const wallMat = std(pal.wall, { roughness: 0.95 })
  const wall = mesh(new THREE.PlaneGeometry(9, 5), wallMat, { cast: false })
  wall.position.set(0, 1.6, -1.25)
  scene.add(wall)

  // Desk
  const woodMat = std(pal.wood, { roughness: 0.55 })
  const desk = mesh(new RoundedBoxGeometry(2.5, 0.07, 1.2, 3, 0.02), woodMat)
  desk.position.set(0, 0.745, -0.15)
  scene.add(desk)
  const TOP = 0.78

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

  const slideCanvas = textCanvas(1280, 720)
  const slideTex = new THREE.CanvasTexture(slideCanvas)
  slideTex.colorSpace = THREE.SRGBColorSpace
  slideTex.anisotropy = 4
  // Unlit, so the projected slide shows its own colours (lit + glowing washed the text out by day).
  const slideMat = new THREE.MeshBasicMaterial({ map: slideTex, transparent: true, toneMapped: false })
  const SW = 1.28
  const SH = 0.72
  const slidePlane = mesh(new THREE.PlaneGeometry(SW, SH), slideMat, { cast: false })
  slidePlane.position.set(-0.3, 1.86, -1.245)
  const wallHot = new THREE.Group()
  wallHot.add(slidePlane)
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
  ].map(([x, yy]) => new THREE.Vector3(slidePlane.position.x + x, slidePlane.position.y + yy, slidePlane.position.z + 0.002))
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
  const screenLight = new THREE.PointLight(0x9fd8ff, pal.dark ? 0.6 : 0, 1.4, 2)
  screenLight.position.set(0.12, TOP + 0.3, 0.05)
  scene.add(screenLight)
  // One shadow-casting light per theme: the window light by day, the desk lamp at night.
  const castShadows = () => {
    sun.castShadow = !pal.dark
    lampLight.castShadow = pal.dark
  }
  castShadows()

  // ---------- state ----------
  let slideIndex = 0
  const slideAt = () => slides[slideIndex] || null
  function paintSlide() {
    const s = slideAt()
    if (!s) return
    drawSlide(slideCanvas, s, `#${pal.accent.clone().multiplyScalar(pal.dark ? 0.75 : 1).getHexString()}`)
    slideTex.needsUpdate = true
    onSlide(s)
  }
  paintSlide()

  const targets = {
    cam: HOME.clone(),
    sway: new THREE.Vector2(0, 0),
    hemi: pal.hemi,
    sun: pal.sun,
    lamp: pal.lamp,
    bulb: pal.bulb,
    beam: pal.beam,
    glow: pal.screenGlow,
    pool: pal.pool,
    halo: pal.halo,
    slideFade: 1,
    wall: pal.wall.clone(),
  }
  let slideFade = 1
  let hovered = null
  let raf = 0
  let running = false
  let visible = true
  let disposed = false
  const highlight = new THREE.Color()

  function setHover(id) {
    if (hovered === id) return
    for (const [hid, g] of Object.entries(hot)) {
      g.traverse((o) => {
        if (!o.isMesh || !o.material?.emissive || o.material === screenMat || o.material === slideMat || o.material === bulbMat) return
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
    wake()
  }

  function resize() {
    const r = canvas.getBoundingClientRect()
    const w = Math.max(1, Math.round(r.width))
    const h = Math.max(1, Math.round(r.height))
    renderer.setSize(w, h, false)
    camera.aspect = w / h
    camera.updateProjectionMatrix()
    wake()
  }

  const near = (a, b) => Math.abs(a - b) < 0.002
  function step() {
    raf = 0
    if (disposed || !visible) {
      running = false
      return
    }
    let moving = false
    // camera: home + pointer sway
    const goal = targets.cam.clone().add(new THREE.Vector3(targets.sway.x * 0.22, targets.sway.y * 0.1, 0))
    if (camera.position.distanceTo(goal) > 0.0008) {
      camera.position.lerp(goal, EASE)
      moving = true
    }
    camera.lookAt(LOOK)
    // lights and materials
    const lerpNum = (obj, key, to) => {
      if (!near(obj[key], to)) {
        obj[key] += (to - obj[key]) * EASE
        moving = true
      }
    }
    lerpNum(hemi, 'intensity', targets.hemi)
    lerpNum(sun, 'intensity', targets.sun)
    lerpNum(lampLight, 'intensity', targets.lamp)
    lerpNum(bulbMat, 'emissiveIntensity', targets.bulb)
    lerpNum(beamMat, 'opacity', targets.beam)
    lerpNum(poolMat, 'opacity', targets.pool)
    lerpNum(haloMat, 'opacity', targets.halo)
    lerpNum(screenMat, 'emissiveIntensity', targets.glow)
    if (!near(slideFade, targets.slideFade)) {
      slideFade += (targets.slideFade - slideFade) * 0.2
      slideMat.opacity = slideFade
      moving = true
    }
    if (!wallMat.color.equals(targets.wall)) {
      wallMat.color.lerp(targets.wall, EASE)
      if (Math.abs(wallMat.color.r - targets.wall.r) < 0.002) wallMat.color.copy(targets.wall)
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
      targets.cam.set(0.14, 1.22, 0.95)
      wake()
      clearTimeout(pushTimer)
      pushTimer = setTimeout(() => {
        onSelect(id, slideAt())
        targets.cam.copy(HOME)
        wake()
      }, 520)
      return
    }
    onSelect(id, slideAt())
  }

  // slides
  let slideTimer = 0
  function scheduleSlide() {
    clearTimeout(slideTimer)
    if (slides.length < 2) return
    slideTimer = setTimeout(() => {
      if (!visible || document.hidden) return scheduleSlide()
      targets.slideFade = 0
      wake()
      setTimeout(() => {
        slideIndex = (slideIndex + 1) % slides.length
        paintSlide()
        targets.slideFade = 1
        wake()
        scheduleSlide()
      }, 260)
    }, SLIDE_MS)
  }
  scheduleSlide()

  // visibility
  const io = new IntersectionObserver((entries) => {
    visible = entries.some((en) => en.isIntersecting)
    if (visible) wake()
  })
  io.observe(canvas)
  const ro = new ResizeObserver(resize)
  ro.observe(canvas)
  const onVis = () => {
    if (!document.hidden) wake()
  }
  document.addEventListener('visibilitychange', onVis)

  resize()
  if (document.fonts?.ready) {
    document.fonts.ready.then(() => {
      if (disposed) return
      drawTerminal(termCanvas, terminal, `#${pal.accent.getHexString()}`)
      termTex.needsUpdate = true
      paintSlide()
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
    setTheme(theme) {
      pal = palette(theme)
      Object.assign(targets, { hemi: pal.hemi, sun: pal.sun, lamp: pal.lamp, bulb: pal.bulb, beam: pal.beam, glow: pal.screenGlow, pool: pal.pool, halo: pal.halo })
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
      paintSlide()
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
