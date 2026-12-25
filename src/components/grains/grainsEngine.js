// A few thousand rice-like grains that form a figure and re-form when it changes; the pointer pushes them aside.
// Adapted from the Stoop website's grain motion (apps/site/src/client/grains.ts): the same instanced grain,
// stretched in the vertex shader and lit in the fragment shader, the same sorted matching and spring with a
// swirl. Cut for this page: no shadow pass, no floor, no pour, kick, regions or sway. Colours come from the
// site's tokens. No library: WebGL 2 only. Loaded lazily by MetricGrains.jsx; nothing here runs on import.
import { chance, figure, Pile } from './shapes.js'

export { figure }

const VERTEX = `#version 300 es
precision highp float;
in vec3 aV;
in vec4 aP;
in vec4 aA;
in vec4 aN;
uniform mat3 uTurn;
uniform mat4 uEye;
uniform vec2 uAt;
out vec3 vFace,vSkin,vPlace;
out vec2 vLook;
void main(){
  vec3 d=aA.xyz;
  vec3 s=normalize(cross(d,abs(d.y)<.9?vec3(0.,1.,0.):vec3(1.,0.,0.))),t=cross(d,s);
  vec3 p=uTurn*(aP.xyz+(d*aV.y+(s*aV.x+t*aV.z)*.4)*aA.w);
  vFace=uTurn*normalize(d*aV.y*.4+s*aV.x+t*aV.z);
  vSkin=uTurn*aN.xyz;vPlace=p;vLook=vec2(aP.w,aN.w);
  gl_Position=uEye*vec4(p,1.);
  gl_Position.xy+=uAt*gl_Position.w;
}`
const FRAGMENT = `#version 300 es
precision highp float;
in vec3 vFace,vSkin,vPlace;
in vec2 vLook;
uniform vec3 uFrom,uInk,uMuted,uAccent;
uniform float uDark;
out vec4 color;
void main(){
  vec3 n=normalize(vFace),s=normalize(vSkin+n*.001),m=normalize(n*.42+s*.85);
  vec3 toEye=normalize(uFrom-vPlace),sun=normalize(vec3(-.6,.58,.8));
  float key=clamp(dot(m,sun)*1.05+.06,0.,1.);
  float sky=.5+.5*m.y;
  float edge=pow(1.-clamp(dot(m,toEye),0.,1.),3.);
  float shine=pow(clamp(dot(n,normalize(sun+toEye)),0.,1.),36.);
  vec3 base=mix(uMuted,uInk,vLook.x);
  base=mix(base,uAccent,vLook.y*.7);
  vec3 lit=base*(.5+.4*key+.16*sky)+edge*.06*uDark;
  vec3 relief=base+vec3(.16)*key*key+edge*.05;
  vec3 c=mix(relief,lit,uDark)+shine*.22;
  float gap=smoothstep(.05,-.25,dot(s,toEye));
  c=mix(c,base*.7,gap*.5);
  color=vec4(c,1.);
}`

export const LENS = Math.tan((13 * Math.PI) / 180)
const STRIDE = 12 // floats sent per grain: place + motion tint, way + size, skin + tone

/** "#rgb", "#rrggbb" or "rgb(r, g, b)" as [r, g, b] from 0 to 1; null when it cannot be read. */
export function cssColorToVec3(text) {
  const s = String(text || '').trim()
  let m = s.match(/^#([0-9a-f]{3}|[0-9a-f]{6})$/i)
  if (m) {
    const h = m[1].length === 3 ? [...m[1]].map((c) => c + c).join('') : m[1]
    return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16) / 255)
  }
  m = s.match(/^rgba?\(\s*([\d.]+)[\s,]+([\d.]+)[\s,]+([\d.]+)/i)
  if (m) return [m[1], m[2], m[3]].map((v) => Math.min(1, Number(v) / 255))
  return null
}

/** Perceived lightness, 0 to 1, to tell a dark page from a light one. */
export const lightness = ([r, g, b]) => 0.2126 * r + 0.7152 * g + 0.0722 * b

/**
 * Sort keys that put grains (or places) in the same order across the page: a band of x, then y.
 * The low 16 bits hold the index, so `key % 65536` gives it back.
 */
export function orderKeys(points, count) {
  const keys = new Float64Array(count)
  for (let i = 0; i < count; i++) {
    const band = Math.max(0, Math.min(999, Math.floor(points[i * 3] * 14 + 400)))
    const up = Math.max(0, Math.min(8191, Math.floor((points[i * 3 + 1] + 2) * 1000)))
    keys[i] = (band * 8192 + up) * 65536 + i
  }
  return keys.sort()
}

/** For every grain i, the place j in `to` it goes to: each grain goes to a place near it, none shared. */
export function matchPlaces(from, to, count) {
  const a = orderKeys(from, count)
  const b = orderKeys(to, count)
  const out = new Uint32Array(count)
  for (let k = 0; k < count; k++) out[a[k] % 65536] = b[k] % 65536
  return out
}

/** The grains' own state, apart from any drawing. */
export function createSim(count, start) {
  const three = () => new Float32Array(count * 3)
  const one = () => new Float32Array(count)
  const sim = {
    count,
    p: three(),
    v: three(),
    a: three(),
    n: three(),
    size: one(),
    tone: one(),
    lit: one(),
    wait: one(),
    pull: one(),
    aim: { p: three(), a: three(), n: three(), size: one(), tone: one() },
  }
  for (let i = 0; i < count; i++) {
    sim.pull[i] = 0.72 + chance() * 0.6
    sim.a[i * 3 + 1] = 1
    sim.n[i * 3 + 1] = 1
  }
  if (start) {
    sim.p.set(start.p)
    sim.a.set(start.a)
    sim.n.set(start.n)
    sim.aim.p.set(start.p)
    sim.aim.a.set(start.a)
    sim.aim.n.set(start.n)
    sim.aim.size.set(start.size)
    sim.aim.tone.set(start.tone)
    sim.size.set(start.size)
    sim.tone.set(start.tone)
  }
  return sim
}

/** Sends every grain to its place in `shape`. `spread`: how many seconds the last ones wait. */
export function aimAt(sim, shape, spread = 0.5, instant = false) {
  const { count, a, aim } = sim
  const to = matchPlaces(sim.p, shape.p, count)
  for (let i = 0; i < count; i++) {
    const j = to[i]
    for (let axis = 0; axis < 3; axis++) {
      aim.p[i * 3 + axis] = shape.p[j * 3 + axis]
      aim.n[i * 3 + axis] = shape.n[j * 3 + axis]
    }
    // A grain has no front: it turns the short way.
    const same = a[i * 3] * shape.a[j * 3] + a[i * 3 + 1] * shape.a[j * 3 + 1] + a[i * 3 + 2] * shape.a[j * 3 + 2]
    for (let axis = 0; axis < 3; axis++) aim.a[i * 3 + axis] = shape.a[j * 3 + axis] * (same < 0 ? -1 : 1)
    aim.size[i] = shape.size[j]
    aim.tone[i] = shape.tone[j]
    sim.wait[i] = instant ? 0 : chance() * spread
  }
  if (instant) {
    sim.p.set(aim.p)
    sim.a.set(aim.a)
    sim.n.set(aim.n)
    sim.size.set(aim.size)
    sim.tone.set(aim.tone)
    sim.v.fill(0)
  }
}

/**
 * One step of the springs. `ray` is [ox, oy, oz, dx, dy, dz] (the line from the eye through the pointer, in
 * the grains' own space) or null; `wide` is how far from that line a grain is pushed.
 * Returns how restless the grains still are: the largest speed squared and whether any is still waiting.
 */
export function stepSim(sim, dt, ray = null, wide = 0.15) {
  const { count, p, v, a, n, size, tone, lit, wait, pull, aim } = sim
  const soft = Math.min(1, dt * 7)
  let fastest = 0
  let waiting = false
  for (let i = 0, j = 0; i < count; i++, j += 3) {
    let px = p[j]
    let py = p[j + 1]
    let pz = p[j + 2]
    let vx = v[j]
    let vy = v[j + 1]
    let vz = v[j + 2]
    if (wait[i] > 0) {
      wait[i] -= dt
      waiting = true
      vx *= 0.9
      vy *= 0.9
      vz *= 0.9
    } else {
      const dx = aim.p[j] - px
      const dy = aim.p[j + 1] - py
      const dz = aim.p[j + 2] - pz
      const k = 46 * pull[i]
      const drag = 1.66 * Math.sqrt(k)
      const far = dx * dx + dy * dy + dz * dz
      // Far from home they swing round on their way.
      const swing = far > 0.03 ? k * 0.55 * (i & 1 ? 1 : -1) : 0
      vx += (k * dx - drag * vx + swing * dz) * dt
      vy += (k * dy - drag * vy) * dt
      vz += (k * dz - drag * vz - swing * dx) * dt
    }
    if (ray) {
      const ox = px - ray[0]
      const oy = py - ray[1]
      const oz = pz - ray[2]
      const along = ox * ray[3] + oy * ray[4] + oz * ray[5]
      const sx = ox - ray[3] * along
      const sy = oy - ray[4] * along
      const sz = oz - ray[5] * along
      const off = Math.sqrt(sx * sx + sy * sy + sz * sz)
      if (off < wide) {
        const push = ((1 - off / wide) * 46 * dt * pull[i]) / (off + 0.02)
        vx += sx * push
        vy += sy * push
        vz += sz * push
      }
    }
    px += vx * dt
    py += vy * dt
    pz += vz * dt
    p[j] = px
    p[j + 1] = py
    p[j + 2] = pz
    v[j] = vx
    v[j + 1] = vy
    v[j + 2] = vz
    // In flight a grain points where it goes; at home it lies as its shape says.
    const speed = vx * vx + vy * vy + vz * vz
    if (speed > fastest) fastest = speed
    let wx = aim.a[j]
    let wy = aim.a[j + 1]
    let wz = aim.a[j + 2]
    if (speed > 0.25) {
      const s = Math.sqrt(speed)
      const sign = a[j] * vx + a[j + 1] * vy + a[j + 2] * vz < 0 ? -1 : 1
      wx = (vx / s) * sign
      wy = (vy / s) * sign
      wz = (vz / s) * sign
    }
    const ax = a[j] + (wx - a[j]) * soft
    const ay = a[j + 1] + (wy - a[j + 1]) * soft
    const az = a[j + 2] + (wz - a[j + 2]) * soft
    const long = Math.sqrt(ax * ax + ay * ay + az * az) || 1
    a[j] = ax / long
    a[j + 1] = ay / long
    a[j + 2] = az / long
    n[j] += (aim.n[j] - n[j]) * soft
    n[j + 1] += (aim.n[j + 1] - n[j + 1]) * soft
    n[j + 2] += (aim.n[j + 2] - n[j + 2]) * soft
    size[i] += (aim.size[i] - size[i]) * soft
    tone[i] += (aim.tone[i] - tone[i]) * soft
    // A grain on the move takes a little of the accent; at rest it is ink again.
    lit[i] += (Math.min(1, speed * 0.15) - lit[i]) * soft
  }
  return { fastest, waiting }
}

/** Settled: nothing moves enough to see, and nobody is waiting to set off. */
export const SETTLED = 1e-5
export const isSettled = ({ fastest, waiting }) => !waiting && fastest < SETTLED

function program(gl, vertex, fragment) {
  const made = gl.createProgram()
  for (const [kind, source] of [
    [gl.VERTEX_SHADER, vertex],
    [gl.FRAGMENT_SHADER, fragment],
  ]) {
    const shader = gl.createShader(kind)
    gl.shaderSource(shader, source)
    gl.compileShader(shader)
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(shader) || 'A shader did not compile')
    gl.attachShader(made, shader)
  }
  ;['aV', 'aP', 'aA', 'aN'].forEach((name, i) => gl.bindAttribLocation(made, i, name))
  gl.linkProgram(made)
  if (!gl.getProgramParameter(made, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(made) || 'A program did not link')
  return made
}

/** A ball of a few flat sides; the shader draws it out into a grain. */
export function ball(rings, around) {
  const points = [0, 1, 0]
  const faces = []
  for (let r = 1; r < rings; r++) {
    const up = Math.cos((r / rings) * Math.PI)
    const out = Math.sin((r / rings) * Math.PI)
    for (let k = 0; k < around; k++) {
      const turn = ((k + (r % 2) / 2) / around) * 6.2832
      points.push(Math.cos(turn) * out, up, Math.sin(turn) * out)
    }
  }
  const last = points.length / 3
  points.push(0, -1, 0)
  const at = (r, k) => 1 + (r - 1) * around + (k % around)
  for (let k = 0; k < around; k++) {
    faces.push(0, at(1, k + 1), at(1, k), last, at(rings - 1, k), at(rings - 1, k + 1))
    for (let r = 1; r < rings - 1; r++) faces.push(at(r, k), at(r, k + 1), at(r + 1, k), at(r, k + 1), at(r + 1, k + 1), at(r + 1, k))
  }
  return { points: new Float32Array(points), faces: new Uint16Array(faces) }
}

/** The zoom that fits `shape` into a band of this aspect, with room round it. */
export const fitZoom = (shape, aspect) => Math.max(0.4, (shape.halfH + 0.05) / 0.8, (shape.halfW + 0.05) / (Math.max(0.5, aspect) * 0.94))

/** A loose drift of grains for the very first frame, so the first figure arrives rather than appears. */
function drift(count) {
  return new Pile(count).spill(0.02, 2.6, -0.85)
}

/**
 * Starts the grains on a canvas. Throws when WebGL 2 is missing (the caller falls back to text).
 * @param {HTMLCanvasElement} canvas
 * @param {{ count?: number, colors: { ink: number[], muted: number[], accent: number[], page: number[] },
 *   onLost?: () => void, maxDpr?: number }} opts
 */
export function startGrains(canvas, { count = 7000, colors, onLost, maxDpr = 1.5 }) {
  const gl = canvas.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: true, powerPreference: 'default' })
  if (!gl) throw new Error('no WebGL 2')
  const main = program(gl, VERTEX, FRAGMENT)
  const u = {}
  for (const name of ['uTurn', 'uEye', 'uAt', 'uFrom', 'uInk', 'uMuted', 'uAccent', 'uDark']) u[name] = gl.getUniformLocation(main, name)

  // One buffer, sized once; every frame overwrites it in place.
  const sent = new Float32Array(count * STRIDE)
  const moving = gl.createBuffer()
  gl.bindBuffer(gl.ARRAY_BUFFER, moving)
  gl.bufferData(gl.ARRAY_BUFFER, sent.byteLength, gl.DYNAMIC_DRAW)
  const { points, faces } = ball(4, 6)
  const vao = gl.createVertexArray()
  gl.bindVertexArray(vao)
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
  gl.bufferData(gl.ARRAY_BUFFER, points, gl.STATIC_DRAW)
  gl.enableVertexAttribArray(0)
  gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 0, 0)
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer())
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, faces, gl.STATIC_DRAW)
  gl.bindBuffer(gl.ARRAY_BUFFER, moving)
  for (const i of [1, 2, 3]) {
    gl.enableVertexAttribArray(i)
    gl.vertexAttribPointer(i, 4, gl.FLOAT, false, STRIDE * 4, (i - 1) * 16)
    gl.vertexAttribDivisor(i, 1)
  }
  const sides = faces.length

  const sim = createSim(count, drift(count))
  let shape = null
  let palette = colors
  // Seen a little from above and to the left; it never sways by itself.
  const yaw = -0.08
  const pitch = 0.12
  const [cy, sy, cp, sp] = [Math.cos(yaw), Math.sin(yaw), Math.cos(pitch), Math.sin(pitch)]
  const turn = new Float32Array([cy, sp * sy, -cp * sy, 0, cp, sp, sy, -sp * cy, cp * cy])
  const stage = { x: 0, y: 0.1 }
  let zoom = 1.2
  let touching = null
  let moved = false
  let seen = true
  let disposed = false
  let cleaned = false
  let sharp = Math.min(window.devicePixelRatio || 1, maxDpr)

  const aspect = () => canvas.clientWidth / Math.max(1, canvas.clientHeight)
  const ray = () => {
    if (!touching) return null
    const eye = [0, 0, zoom / LENS]
    const way = [(touching[0] - stage.x) * aspect() * LENS, (touching[1] - stage.y) * LENS, -1]
    const long = Math.hypot(...way)
    const back = (w) => [0, 1, 2].map((c) => turn[c * 3] * w[0] + turn[c * 3 + 1] * w[1] + turn[c * 3 + 2] * w[2])
    return [...back(eye), ...back(way.map((w) => w / long))]
  }

  /** Draws the grains where they are now. Returns false when the canvas has no size. */
  const paint = () => {
    const w = Math.round(canvas.clientWidth * sharp)
    const h = Math.round(canvas.clientHeight * sharp)
    if (!w || !h) return false
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w
      canvas.height = h
    }
    const { p, a, n, size, tone, lit } = sim
    for (let i = 0, j = 0, o = 0; i < count; i++, j += 3, o += STRIDE) {
      sent[o] = p[j]
      sent[o + 1] = p[j + 1]
      sent[o + 2] = p[j + 2]
      sent[o + 3] = tone[i]
      sent[o + 4] = a[j]
      sent[o + 5] = a[j + 1]
      sent[o + 6] = a[j + 2]
      sent[o + 7] = size[i]
      sent[o + 8] = n[j]
      sent[o + 9] = n[j + 1]
      sent[o + 10] = n[j + 2]
      sent[o + 11] = lit[i]
    }
    gl.bindBuffer(gl.ARRAY_BUFFER, moving)
    gl.bufferSubData(gl.ARRAY_BUFFER, 0, sent)

    const away = zoom / LENS
    const [close, far] = [Math.max(0.2, away - 5), away + 6]
    const eye = new Float32Array([h / w / LENS, 0, 0, 0, 0, 1 / LENS, 0, 0, 0, 0, -(far + close) / (far - close), -1, 0, 0, (away * (far + close) - 2 * far * close) / (far - close), away])
    gl.viewport(0, 0, w, h)
    gl.disable(gl.BLEND)
    gl.enable(gl.DEPTH_TEST)
    gl.enable(gl.CULL_FACE)
    gl.clearColor(0, 0, 0, 0)
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT)
    gl.useProgram(main)
    gl.uniformMatrix3fv(u.uTurn, false, turn)
    gl.uniformMatrix4fv(u.uEye, false, eye)
    gl.uniform2f(u.uAt, stage.x, stage.y)
    gl.uniform3f(u.uFrom, 0, 0, away)
    gl.uniform3fv(u.uInk, palette.ink)
    gl.uniform3fv(u.uMuted, palette.muted)
    gl.uniform3fv(u.uAccent, palette.accent)
    gl.uniform1f(u.uDark, lightness(palette.page) < 0.5 ? 1 : 0)
    gl.bindVertexArray(vao)
    gl.drawElementsInstanced(gl.TRIANGLES, sides, gl.UNSIGNED_SHORT, 0, count)
    return true
  }

  let frame = 0
  let last = 0
  let slow = 0
  /** One frame: move, draw, then either ask for the next or sleep until something wakes the grains. */
  const run = (time) => {
    frame = 0
    if (disposed) return
    const took = last ? time - last : 16
    last = time
    // Forty slow frames in a row: fewer pixels.
    slow = took > 24 && took < 200 ? slow + 1 : Math.max(0, slow - 2)
    if (slow > 40 && sharp > 1) {
      sharp = Math.max(1, sharp - 0.25)
      slow = 0
    }
    const dt = Math.min(0.1, took / 1000)
    const target = shape ? fitZoom(shape, aspect()) : zoom
    zoom += (target - zoom) * (1 - Math.exp(-dt * 3.4))
    const line = ray()
    let state = { fastest: 0, waiting: false }
    for (let left = dt; left > 0.001; left -= 0.034) {
      const s = stepSim(sim, Math.min(left, 0.034), line, 0.15 * zoom)
      state = { fastest: Math.max(state.fastest, s.fastest), waiting: state.waiting || s.waiting }
    }
    const sized = paint()
    const restless = !isSettled(state) || moved || Math.abs(target - zoom) > 1e-4
    moved = false
    if (sized && restless) wake()
    else last = 0
  }
  function wake() {
    if (disposed || frame || document.hidden || !seen) return
    frame = requestAnimationFrame(run)
  }
  const onVisibility = () => {
    if (document.hidden) {
      cancelAnimationFrame(frame)
      frame = 0
      last = 0
    } else wake()
  }
  const onLostContext = (event) => {
    event.preventDefault?.()
    disposed = true
    cancelAnimationFrame(frame)
    frame = 0
    onLost?.()
  }
  document.addEventListener('visibilitychange', onVisibility)
  canvas.addEventListener('webglcontextlost', onLostContext)
  const resize = typeof ResizeObserver === 'function' ? new ResizeObserver(() => wake()) : null
  resize?.observe(canvas)

  return {
    /** Sends the grains to a new shape; the first one also sets the zoom. */
    show(next, spread = 0.35) {
      if (disposed) return
      if (!shape) zoom = fitZoom(next, aspect())
      shape = next
      aimAt(sim, next, spread)
      wake()
    },
    /** Where the pointer is over the canvas, -1 to 1 across and up; null when it has gone. */
    touch(at) {
      touching = at
      moved = true
      wake()
    },
    setColors(next) {
      palette = next
      if (!frame) paint()
    },
    /** Pauses the frames while the band is off screen. */
    setVisible(on) {
      seen = on
      if (on) wake()
      else {
        cancelAnimationFrame(frame)
        frame = 0
        last = 0
      }
    },
    /** Median time in ms to draw one frame, forcing the GPU to finish with a one-pixel read. */
    benchmark(n = 9) {
      const px = new Uint8Array(4)
      const once = () => {
        const t = performance.now()
        stepSim(sim, 0.016, null)
        paint()
        gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px)
        return performance.now() - t
      }
      once() // warm-up: shader compile and first upload
      const times = Array.from({ length: n }, once).sort((x, y) => x - y)
      return times[Math.floor(n / 2)]
    },
    lowerResolution() {
      sharp = 1
    },
    get sleeping() {
      return !frame
    },
    dispose() {
      if (cleaned) return
      cleaned = true
      disposed = true
      cancelAnimationFrame(frame)
      frame = 0
      document.removeEventListener('visibilitychange', onVisibility)
      canvas.removeEventListener('webglcontextlost', onLostContext)
      resize?.disconnect()
      gl.getExtension('WEBGL_lose_context')?.loseContext()
    },
  }
}
