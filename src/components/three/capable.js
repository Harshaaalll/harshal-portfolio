// Who gets the 3D desk: capable desktops only. Everyone else keeps the 2D hero card.
// Pure and injectable so it can be tested without a browser.

const SOFTWARE_GL = /swiftshader|llvmpipe|software|basic render/i

/** Name of the WebGL renderer, or '' when it cannot be read. */
export function glRenderer(gl) {
  try {
    const ext = gl.getExtension('WEBGL_debug_renderer_info')
    return String(gl.getParameter(ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER) || '')
  } catch {
    return ''
  }
}

/**
 * @param {Window | undefined} w
 * @returns {{ ok: boolean, reason: string }}
 */
export function check3D(w = typeof window === 'undefined' ? undefined : window) {
  if (!w || typeof w.matchMedia !== 'function') return { ok: false, reason: 'no window' }
  const search = w.location?.search || ''
  if (/[?&]3d=off\b/.test(search)) return { ok: false, reason: 'turned off in the URL' }
  const forced = /[?&]3d=on\b/.test(search)
  if (w.matchMedia('(prefers-reduced-motion: reduce)').matches) return { ok: false, reason: 'reduced motion' }
  if (!forced && !w.matchMedia('(min-width: 900px) and (hover: hover) and (pointer: fine)').matches) {
    return { ok: false, reason: 'not a desktop' }
  }
  const nav = w.navigator || {}
  if (!forced && typeof nav.deviceMemory === 'number' && nav.deviceMemory < 4) return { ok: false, reason: 'low memory' }
  if (!forced && typeof nav.hardwareConcurrency === 'number' && nav.hardwareConcurrency < 4) return { ok: false, reason: 'few cores' }
  if (nav.connection?.saveData) return { ok: false, reason: 'data saver' }
  let gl = null
  try {
    const c = w.document.createElement('canvas')
    gl = c.getContext('webgl2') || c.getContext('webgl')
  } catch {
    gl = null
  }
  if (!gl) return { ok: false, reason: 'no WebGL' }
  if (!forced && SOFTWARE_GL.test(glRenderer(gl))) return { ok: false, reason: 'software graphics' }
  return { ok: true, reason: forced ? 'forced on' : 'capable' }
}

export const canShow3D = (w) => check3D(w).ok
