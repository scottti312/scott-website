// The sea of keys behind the page: one field of solid, flat-coloured keys, drawn with plain WebGL.
// Every key is on its own spring. Each section gives the field a shape, colours and a camera, and scrolling
// blends from one to the next. The field is part of the page and scrolls with it, so that nothing lags behind
// when the browser scrolls ahead of this script, as iOS does. Keys lie flat (and vanish into the background) wherever there is text: [data-calm].
const Sea = (() => {
  // Safari doesn't show a canvas's new picture and its new position in the same frame, so a canvas that moved while
  // scrolling would shake. Instead each stays put on the page, reaching past the screen, and the two take turns:
  // the next one is drawn further along, under the first, and comes to the front once it is ready.
  const wrap = document.querySelector('.sea')
  const panes = [0, 1].map(() => {
    const canvas = wrap.appendChild(document.createElement('canvas'))
    return { canvas, at: 0, gl: canvas.getContext('webgl2', { antialias: true, alpha: false, powerPreference: 'high-performance' }) }
  })
  const working = panes.every(p => p.gl)
  let front = panes[0], back = panes[1], warming = 0
  const still = matchMedia('(prefers-reduced-motion: reduce)')
  const rgb = hex => [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255)
  const mix = (a, b, t) => a + (b - a) * t
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v
  const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t) }

  /// What the rest of the page can change.
  const state = { volume: 0.45, scroll: 0, zoom: 1, ball: null, code: '482913', fold: 0, foldAcross: true, music: 0 }

  /// How far a canvas reaches past the screen, above and below, and how far the page may scroll before the next takes over.
  const MARGIN = 300, TURN = 110
  const N = 72, COUNT = N * N
  const seen = new Uint8Array(COUNT), H = new Float32Array(COUNT), V = new Float32Array(COUNT)
  const LIT = new Float32Array(COUNT), R = new Float32Array(COUNT)
  for (let i = 0; i < COUNT; i++) {
    R[i] = Math.abs(Math.sin(i * 127.1) * 43758.5453) % 1
  }

  // MARK: Shapes. Each sets `out`: height, how lit, and optionally a colour of its own.
  const out = { h: 0, lit: 0, top: null, side: null }
  let W = 1, HT = 1, time = 0
  const swell = (x, z, t) => 0.8 + 0.5 * Math.sin(x * 0.34 + t * 0.55) + 0.4 * Math.sin(z * 0.29 - t * 0.42 + x * 0.13)
  const iso = { yaw: Math.PI / 4, pitch: 0.66, cells: 24 }
  const lights = ['#FF5C6C', '#FB7A3C', '#FBBF24', '#34D399', '#22D3EE', '#8B6CFF'].map(rgb)
  const lightSides = ['#8E1F2C', '#8A3710', '#8F5F00', '#0E6B49', '#0A6B7D', '#3B2494'].map(rgb)
  const pinkTop = rgb('#FF86A3'), pinkSide = rgb('#C42F56')

  const kinds = {
    hero: { bg: '#FF4F79', top: '#FF4F79', side: '#C22650', cam: iso, moves: true,
      shape(x, z) { out.h = swell(x, z, time) } },
    try: { bg: '#DDE7FB', top: '#EDF3FF', side: '#A9BCE2', cam: { yaw: 0.42, pitch: 0.8, cells: 26 },
      shape(x, z) {
        out.h = 0.45 + 0.3 * Math.sin(x * 0.4 + z * 0.25)
        if (state.music) out.h += state.music * 1.3 * Math.abs(Math.sin(x * 1.7 + time * 3.1) * Math.sin(x * 0.6 - time * 4.3))
      } },
    dial: { bg: '#F9C64E', top: '#F9C64E', side: '#C08713', cam: { yaw: -0.5, pitch: 0.72, cells: 26 },
      shape(x, z, sx, sy) {
        // Rings of sound around the dial.
        const d = Math.hypot(x - centre.x, z - centre.z), wave = 0.5 + 0.5 * Math.sin(d * 0.85 - state.scroll)
        out.h = 0.12 + state.volume * 3.4 * wave * wave * smooth(24, 5, d)
        const p = smooth(0.35, 0.8, wave) * smooth(0.04, 0.4, state.volume)
        if (p > 0) { out.top = pinkTop; out.side = pinkSide; out.mix = p }
      } },
    track: { bg: '#45C9E3', top: '#45C9E3', side: '#1787A0', cam: { yaw: 0.6, pitch: 0.78, cells: 28 },
      shape(x, z) {
        out.h = 0.55
        if (state.ball) {
          const d = Math.hypot(x - ball.x, z - ball.z)
          out.h += 1.5 * Math.exp(-((d - 2.6) ** 2) / 1.1) - 0.5 * Math.exp(-d * d / 2)
          if (d < 1.1) out.lit = 1
        }
      } },
    feel: { bg: '#9479FF', top: '#9479FF', side: '#5B3FD0', cam: { yaw: -0.785, pitch: 0.62, cells: 25 },
      shape(x, z) { out.h = 0.35 + 0.35 * Math.sin(x * 0.5) * Math.sin(z * 0.5) + 0.2 } },
    duo: { bg: '#4CCB9A', top: '#4CCB9A', side: '#178A5F', cam: { yaw: 0, pitch: 1.05, cells: 24 },
      shape(x, z) {
        // The field folds with the phone.
        const d = Math.abs(state.foldAcross ? x - fold.x : z - fold.z)
        out.h = 0.3 + 0.1 * R[out.i] + state.fold * d * 0.13
      } },
    more: { bg: '#FBE3E9', top: '#FFF1F4', side: '#E9B3C1', cam: { yaw: 0.785, pitch: 0.7, cells: 22 },
      shape(x, z) { out.h = 0.5 + 0.35 * Math.sin(x * 0.45 - z * 0.3) } },
    private: { bg: '#0C0C10', top: '#1D1D25', side: '#111116', cam: { yaw: 0, pitch: 1.08, cells: 0 },
      shape(x, z) {
        const digit = pixels.get((x - code.x) + ',' + (z - code.z))
        out.h = 0.3
        if (digit !== undefined) { out.h = 0.8; out.keep = true; out.top = lights[digit]; out.side = lightSides[digit]; out.mix = 1 }
      } },
    get: { bg: '#FF4F79', top: '#FF4F79', side: '#C22650', cam: iso, moves: true,
      shape(x, z) { out.h = swell(x, z, time) } },
  }
  for (const k of Object.values(kinds)) for (const c of ['bg', 'top', 'side']) k[c + 'C'] = rgb(k[c])

  // MARK: Code, in keys
  const glyphs = { 0: '75557', 1: '26227', 2: '71747', 3: '71717', 4: '55711', 5: '74717', 6: '74757', 7: '71122', 8: '75757', 9: '75717' }
  const pixels = new Map()
  let columns = 24
  /// Where the code sits in the field, and the middle of it, in keys.
  const code = { x: 0, z: 0 }, middle = { x: 0, z: 0 }
  function layCode() {
    pixels.clear()
    const twoRows = W < 560
    columns = twoRows ? 11 : 24
    middle.x = twoRows ? 0 : -0.5; middle.z = twoRows ? -0.5 : 0
    for (let d = 0; d < 6; d++) {
      const left = twoRows ? (d % 3) * 4 - 5 : d * 4 + (d > 2 ? 1 : 0) - 12
      const top = twoRows ? (d < 3 ? -6 : 1) : -2
      for (let r = 0; r < 5; r++) for (let c = 0; c < 3; c++) {
        if (glyphs[state.code[d]][r] >> (2 - c) & 1) pixels.set((left + c) + ',' + (top + r), d)
      }
    }
  }

  // MARK: Page
  const sections = [...document.querySelectorAll('[data-sec]')].map(el => ({ el, kind: kinds[el.dataset.sec] }))
  const calm = [...document.querySelectorAll('[data-calm]')]
  const bigs = ['big1', 'big2'].map(id => ({ el: document.getElementById(id), h: 0, k: 0, v: 0, down: false, arrow: 0, on: false }))
  const digitsEl = document.getElementById('digits'), knobEl = document.getElementById('knob'), stageEl = document.getElementById('stage')
  /// The ground at the middle of the screen. It moves as the page scrolls.
  const focus = { x: 0, z: 0 }
  const cam = { yaw: 0, pitch: 1, s: 50, cx: 0, cy: 0, cos: 1, sin: 0, cp: 0, sp: 1 }
  const centre = { x: 0, z: 0 }, ball = { x: 0, z: 0 }, fold = { x: 0, z: 0 }
  const pointer = { x: -1e4, y: -1e4, gx: 1e4, gz: 1e4, on: false }
  const ripples = []

  // As tall as the screen with the browser's bars away, so that showing and hiding them changes nothing here.
  const ruler = document.createElement('div')
  ruler.style.cssText = 'position:fixed;top:0;width:0;height:100vh;height:100lvh;visibility:hidden'
  document.body.append(ruler)
  let strip = 0
  function resize() {
    const w = document.documentElement.clientWidth, h = ruler.offsetHeight || innerHeight
    if (w === W && h === HT) return
    const dpr = Math.min(devicePixelRatio || 1, 2)
    W = w; HT = h
    for (const { canvas, gl } of panes) {
      canvas.style.height = HT + MARGIN * 2 + 'px'
      canvas.width = Math.round(W * dpr); canvas.height = Math.round((HT + MARGIN * 2) * dpr)
      gl?.viewport(0, 0, canvas.width, canvas.height)
    }
    // iPhone Duo's side bar covers a strip the page can't draw in.
    const full = innerWidth > innerHeight ? Math.max(screen.width, screen.height) : Math.min(screen.width, screen.height)
    strip = navigator.maxTouchPoints > 0 && full - W > 40 && full - W < 140
    seen.fill(0)
    layCode()
    awake = 60
  }

  /// The ground under a point on the screen, for something `y` above it.
  function ground(sx, sy, to, y = 0) {
    const rx = (sx - cam.cx) / cam.s, rz = ((sy - cam.cy) / cam.s + y * cam.cp) / cam.sp
    to.x = focus.x + rx * cam.cos + rz * cam.sin
    to.z = focus.z - rx * cam.sin + rz * cam.cos
    return to
  }

  function camera(kind) {
    const c = kind.cam, wide = Math.max(W, HT * 1.35)
    let s = c.cells ? wide / c.cells : Math.min(W * 0.94 / (columns + 1), 64)
    if (kind === kinds.dial) s *= state.zoom
    return { yaw: c.yaw, pitch: c.pitch, s }
  }

  // MARK: Drawing
  const FLOATS = 16, data = new Float32Array((COUNT + 40) * FLOATS)
  let used = 0
  function put(x, y, z, h, hx, hz, r, rot, top, lit, side, lip) {
    let o = used++ * FLOATS
    data[o++] = x - focus.x; data[o++] = y; data[o++] = z - focus.z; data[o++] = h
    data[o++] = hx; data[o++] = hz; data[o++] = r; data[o++] = rot
    data[o++] = top[0]; data[o++] = top[1]; data[o++] = top[2]; data[o++] = lit
    data[o++] = side[0]; data[o++] = side[1]; data[o++] = side[2]; data[o] = lip
  }

  let vertices
  function setUp(pane) {
    const { gl } = pane
    const shader = (type, text) => {
      const s = gl.createShader(type)
      gl.shaderSource(s, '#version 300 es\nprecision highp float;\n' + text)
      gl.compileShader(s)
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(s))
      return s
    }
    const program = gl.createProgram()
    gl.attachShader(program, shader(gl.VERTEX_SHADER, `
      layout(location=0) in vec2 corner; layout(location=1) in vec3 dir;
      layout(location=2) in vec4 iPos; layout(location=3) in vec4 iBox;
      layout(location=4) in vec4 iTop; layout(location=5) in vec4 iSide;
      uniform vec4 view; uniform vec3 place; uniform vec2 size;
      out vec2 p; flat out vec4 box; flat out vec4 top; flat out vec4 side; flat out vec2 near; out vec3 n; 
      void main() {
        vec2 l = corner * (iBox.xy - iBox.z) + dir.xy * iBox.z;
        float c = cos(iBox.w), s = sin(iBox.w);
        vec2 g = vec2(l.x * c - l.y * s, l.x * s + l.y * c) + iPos.xz;
        float y = iPos.y + dir.z * iPos.w;
        vec2 r = vec2(g.x * view.x - g.y * view.y, g.x * view.y + g.y * view.x);
        vec2 px = place.xy + place.z * vec2(r.x, r.y * view.w - y * view.z);
        gl_Position = vec4(px / size * 2. - 1., -(r.y * view.z + y * view.w) / 200., 1.);
        gl_Position.y *= -1.;
        // Towards the viewer, in the key's own directions.
        vec2 t = vec2(view.y, view.x);
        near = vec2(t.x * c + t.y * s, -t.x * s + t.y * c);
        vec2 d = vec2(dir.x * c - dir.y * s, dir.x * s + dir.y * c);
        n = vec3(d.x * view.x - d.y * view.y, 0., dir.z);
        p = l; box = iBox; top = iTop; side = iSide;
      }`))
    gl.attachShader(program, shader(gl.FRAGMENT_SHADER, `
      in vec2 p; flat in vec4 box; flat in vec4 top; flat in vec4 side; flat in vec2 near; in vec3 n;
      out vec4 color;
      float outline(vec2 q) { vec2 d = abs(q) - box.xy + box.z; return length(max(d, 0.)) + min(max(d.x, d.y), 0.) - box.z; }
      void main() {
        // Flat colours only: a cap with a lit top edge, a dish when pressed, and two tones of side.
        if (n.z > .999) {
          float d = outline(p - near * side.w), w = fwidth(d);
          vec3 c = mix(top.rgb, mix(top.rgb, vec3(1), .5), side.w > 0. ? smoothstep(-w, w, d) : 0.);
          float dish = 1. - smoothstep(-w, w, d + .11 * min(box.x, box.y) * 2.);
          color = vec4(mix(c, mix(top.rgb, vec3(1), .45), dish * top.a), 1.);
        } else {
          color = vec4(n.x < -.45 ? pow(side.rgb, vec3(1.4)) : side.rgb, 1.);
        }
      }`))
    gl.linkProgram(program)
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(program))
    const uniforms = Object.fromEntries(['view', 'place', 'size'].map(u => [u, gl.getUniformLocation(program, u)]))

    const ring = [], mesh = [], steps = 7
    ;[[1, 1], [-1, 1], [-1, -1], [1, -1]].forEach(([a, b], q) => {
      for (let i = 0; i <= steps; i++) {
        const t = (q + i / steps) * Math.PI / 2
        ring.push([a, b, Math.cos(t), Math.sin(t)])
      }
    })
    ring.forEach((a, i) => {
      const b = ring[(i + 1) % ring.length]
      mesh.push(0, 0, 0, 0, 1, ...a, 1, ...b, 1)
      // The top of the side is a hair under 1, so the shader can tell it from the cap.
      mesh.push(...a, 0.998, ...a, 0, ...b, 0, ...a, 0.998, ...b, 0, ...b, 0.998)
    })
    vertices = mesh.length / 5
    gl.bindVertexArray(gl.createVertexArray())
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(mesh), gl.STATIC_DRAW)
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 20, 0)
    gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 3, gl.FLOAT, false, 20, 8)
    const buffer = gl.createBuffer()
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer)
    gl.bufferData(gl.ARRAY_BUFFER, data.byteLength, gl.DYNAMIC_DRAW)
    for (let i = 0; i < 4; i++) {
      gl.enableVertexAttribArray(2 + i)
      gl.vertexAttribPointer(2 + i, 4, gl.FLOAT, false, FLOATS * 4, i * 16)
      gl.vertexAttribDivisor(2 + i, 1)
    }
    gl.enable(gl.DEPTH_TEST)
    gl.useProgram(program)
    Object.assign(pane, { uniforms, buffer })
  }

  // MARK: Big key and arrow, straight from the icon
  const white = [1, 1, 1], whiteSide = rgb('#FFB3C6'), gold = rgb('#FFC93C'), goldSide = rgb('#C4871A')
  function placeBig(big, dt) {
    const r = big.el.getBoundingClientRect()
    big.on = r.bottom > -300 && r.top < HT + 300
    if (!big.on) return
    big.q = r.width / cam.s / 3.05
    const q = big.q, rest = q * 0.95
    // Sprung in proportion to the key itself, so the camera zooming doesn't set it bobbing.
    const target = big.down ? 0.42 : big.arrow > 0.02 || big.shown ? 0.95 : 0.005
    big.v += (420 * (target - big.k) - 24 * big.v) * dt
    big.k += big.v * dt
    big.h = big.k * q
    ground(r.left + r.width / 2, r.top + r.height / 2, big, rest * 0.75)
    big.slide = still.matches ? 0 : (1 - big.arrow) * 34
    // It bends the arrow's height with it, as if they were one thing.
    big.ay = big.h * 0.32
  }
  function drawBig(big) {
    if (!big.on || big.h < 0.03) return
    const q = big.q, { x, z } = big
    put(x, 0, z, big.h, q, q, q * 0.55, 0, white, clamp((q * 0.95 - big.h) / q * 2.4, 0, 1), whiteSide, 0.05 * q)
    if (big.arrow <= 0) return
    const w = q * 0.17, y = big.ay, t = q * 0.26
    const stroke = (ax, az, bx, bz) => {
      const dx = bx - ax, dz = bz - az, l = Math.hypot(dx, dz)
      put(x + (ax + bx) / 2, y, z + big.slide + (az + bz) / 2, t, w, l / 2 + w, w, Math.atan2(-dx, dz), gold, 0, goldSide, 0)
    }
    const head = -2.95 * q, tail = 2.5 * q, barb = 0.72 * q, feather = 0.5 * q
    stroke(0, tail, 0, head)
    stroke(0, head, barb, head + barb); stroke(0, head, -barb, head + barb)
    for (const f of [tail, tail - 0.52 * q]) { stroke(0, f, feather, f + feather); stroke(0, f, -feather, f + feather) }
  }

  // MARK: Every frame
  const HALF = 0.45, RADIUS = 0.24
  const top = [0, 0, 0], side = [0, 0, 0], bg = [0, 0, 0]
  let last = 0, awake = 60, born = 0, lastY = -1, lastMiddle = null, theme = ''
  const before = [], rects = []

  function frame(now) {
    requestAnimationFrame(frame)
    resize()
    const dt = Math.min((now - last) / 1000 || 0.016, 0.034)
    last = now
    before.forEach(f => f(dt))

    // Where the page is: `from` turning into `to`.
    let at = 0, t = 0
    for (let i = 1; i < sections.length; i++) {
      const y = sections[i].el.getBoundingClientRect().top / HT
      const early = sections[i].kind === kinds.private ? 0.22 : 0
      const p = smooth(0.82 + early, 0.3 + early, y)
      if (p > 0) { at = p === 1 ? i : i - 1; t = p === 1 ? 0 : p }
    }
    const from = sections[at].kind, to = t ? sections[at + 1].kind : from
    const moving = (from.moves || to.moves || (state.music > 0.01 && (from === kinds.try || to === kinds.try))) && !still.matches
    if (scrollY !== lastY || moving || ripples.length || pointer.moved || born < 3) awake = 40
    lastY = scrollY; pointer.moved = false
    if (awake <= 0 || document.hidden) return
    // Finish handing over to the next canvas before resting.
    if (!warming || awake > 1) awake--
    if (moving) time += dt
    born += dt

    const a = camera(from), b = t ? camera(to) : a
    for (const k of ['yaw', 'pitch', 's']) cam[k] = mix(a[k], b[k], t)
    cam.cx = W / 2; cam.cy = HT / 2
    cam.cos = Math.cos(cam.yaw); cam.sin = Math.sin(cam.yaw); cam.cp = Math.cos(cam.pitch); cam.sp = Math.sin(cam.pitch)
    const scrolled = scrollY, middleY = scrolled + HT / 2, by = (middleY - (lastMiddle ?? middleY)) / (cam.s * cam.sp)
    lastMiddle = middleY
    focus.x += by * cam.sin; focus.z += by * cam.cos
    const dark = from === kinds.private ? 1 - t : to === kinds.private ? t : 0
    if (dark) {
      // Slide the field so that whole keys land where the code goes.
      const r = digitsEl.getBoundingClientRect(), g = ground(r.left + r.width / 2, r.top + r.height / 2, {}, 0.4)
      code.x = Math.round(g.x - middle.x); code.z = Math.round(g.z - middle.z)
      focus.x -= (g.x - middle.x - code.x) * dark; focus.z -= (g.z - middle.z - code.z) * dark
    }
    turn(scrolled, by)
    for (let i = 0; i < 3; i++) bg[i] = mix(from.bgC[i], to.bgC[i], t)
    const css = `rgb(${bg.map(v => Math.round(v * 255))})`
    if (css !== theme) {
      theme = css
      document.documentElement.style.backgroundColor = css
      if (!t) document.querySelector('meta[name=theme-color]').content = css
      // Text still on screen from the section before stays readable as the page turns dark.
      document.body.classList.toggle('dark', bg[0] * 0.3 + bg[1] * 0.59 + bg[2] * 0.11 < 0.45)
    }
    if (!working) return

    rects.length = 0
    for (const el of calm) {
      const r = el.getBoundingClientRect()
      // Nothing pokes up in the narrow strip between text and the edge of the screen.
      if (r.bottom > -100 && r.top < HT + 100) rects.push({ left: r.left < W * 0.09 ? -1e4 : r.left, right: r.right > W * 0.91 ? 1e4 : r.right, top: r.top, bottom: r.bottom })
    }
    const k = knobEl.getBoundingClientRect()
    ground(k.left + k.width / 2, k.top + k.height / 2, centre)
    const s = stageEl.getBoundingClientRect()
    ground(s.left + s.width / 2, s.top + s.height / 2, fold)
    if (state.ball) ground(state.ball.x, state.ball.y, ball, 0.5)
    if (pointer.on) { const g = ground(pointer.x, pointer.y, {}, 0.7); pointer.gx = g.x; pointer.gz = g.z } else pointer.gx = 1e4
    for (const big of bigs) placeBig(big, dt)
    for (let i = ripples.length; i--;) if ((ripples[i].age += dt) > 2.6) ripples.splice(i, 1)

    used = 0
    const reach = cam.s * 2.4, fall = Math.pow(0.12, dt), tall = cam.cp * cam.s
    for (let i = 0; i < COUNT; i++) {
      // The field never ends: keys that leave on one side come back on the other.
      const u = i % N, v = Math.floor(i / N)
      const x = u + N * Math.round((focus.x - u) / N), z = v + N * Math.round((focus.z - v) / N)
      const fx = x - focus.x, fz = z - focus.z
      const rx = fx * cam.cos - fz * cam.sin, rz = fx * cam.sin + fz * cam.cos
      const sx = cam.cx + cam.s * rx, sy = cam.cy + cam.s * rz * cam.sp
      if (sx < -cam.s || sx > W + cam.s || sy < -MARGIN - TURN - cam.s || sy > HT + MARGIN + TURN + cam.s * 4) { seen[i] = 0; continue }

      out.i = i; out.keep = false; out.lit = 0; out.top = null; out.mix = 0
      from.shape(x, z, sx, sy)
      let h = out.h, lit = out.lit
      for (let c = 0; c < 3; c++) {
        top[c] = out.top ? mix(from.topC[c], out.top[c], out.mix) : from.topC[c]
        side[c] = out.top ? mix(from.sideC[c], out.side[c], out.mix) : from.sideC[c]
      }
      if (t) {
        out.lit = 0; out.top = null; out.mix = 0
        to.shape(x, z, sx, sy)
        h = mix(h, out.h, t); lit = mix(lit, out.lit, t)
        for (let c = 0; c < 3; c++) {
          top[c] = mix(top[c], out.top ? mix(to.topC[c], out.top[c], out.mix) : to.topC[c], t)
          side[c] = mix(side[c], out.top ? mix(to.sideC[c], out.side[c], out.mix) : to.sideC[c], t)
        }
      }

      for (const w of ripples) {
        const d = Math.hypot(x - w.x, z - w.z), e = d - w.age * 13
        if (e > 3 || e < -5) continue
        const f = w.power * Math.exp(-e * e / 2.2) / (1 + d * 0.09) * (1 - w.age / 2.6)
        h += f * 1.5
        if (w.color) { const m = Math.min(f * 1.3, 1); for (let c = 0; c < 3; c++) { top[c] = mix(top[c], w.color[c], m); side[c] = mix(side[c], w.deep[c], m) } }
      }

      // A finger on the field: keys give way under the pointer.
      const pd = (x - pointer.gx) ** 2 + (z - pointer.gz) ** 2
      if (pd < 16) {
        h *= 1 - (pointer.down ? 0.9 : 0.6) * Math.exp(-pd / 1.6)
        if (pd < 0.42) lit = 1
      }

      // The digits have room of their own, so text beside them must not flatten them.
      if (!out.keep) for (const r of rects) {
        const dx = Math.max(r.left - sx, sx - r.right, 0), dy = Math.max(r.top - sy, sy - r.bottom - tall * Math.max(h, 0), 0)
        const d = Math.hypot(dx, dy)
        if (d < reach) { h *= smooth(cam.s * 0.55, reach, d); if (d < cam.s * 0.6) lit = 0 }
      }
      for (const g of bigs) {
        if (!g.on || (g.arrow <= 0 && !g.shown)) continue
        const dx = Math.abs(x - g.x), dz = z - g.z
        const box = Math.max(dx, Math.abs(dz)) - g.q - 0.45
        h *= smooth(0, 1.8, box)
        // Keys duck under the arrow as it flies past.
        const az = dz - g.slide
        if (g.arrow > 0 && dx < g.q * 1.5 && az > -3.6 * g.q && az < 3.6 * g.q) h = Math.min(h, Math.max(g.ay - 0.15, 0.1) * mix(0.6, 2, smooth(g.q * 0.7, g.q * 1.5, dx)))
      }
      if (strip) h *= smooth(W + cam.s * 0.2, W - cam.s * 1.8, sx)
      if (born < 3) h *= smooth(0, 0.6, born * 1.5 - Math.hypot(sx - W * 0.7, sy - HT / 2) / 900)

      if (!seen[i]) { seen[i] = 1; H[i] = h; V[i] = 0; LIT[i] = 0 }
      const stiff = 150 + 90 * R[i]
      V[i] += (stiff * (h - H[i]) - 15 * V[i]) * dt
      H[i] += V[i] * dt
      if (still.matches) { H[i] = h; V[i] = 0 }
      LIT[i] = lit > LIT[i] ? lit : Math.max(LIT[i] * fall, lit)
      const y = H[i]
      if (y < 0.025) continue
      const show = Math.min(y / 0.3, 1)
      for (let c = 0; c < 3; c++) { top[c] = mix(bg[c], top[c], show); side[c] = mix(bg[c], side[c], show) }
      put(x, 0, z, y, HALF, HALF, RADIUS, 0, top, LIT[i], side, 0.04 * show)
    }
    bigs.forEach(drawBig)

    draw(front, scrolled)
    if (warming) draw(back, scrolled)
  }

  function draw({ gl, uniforms, at }, scrolled) {
    gl.clearColor(bg[0], bg[1], bg[2], 1)
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT)
    gl.uniform4f(uniforms.view, cam.cos, cam.sin, cam.cp, cam.sp)
    gl.uniform3f(uniforms.place, cam.cx, cam.cy + scrolled - at + MARGIN, cam.s)
    gl.uniform2f(uniforms.size, W, HT + MARGIN * 2)
    gl.bufferSubData(gl.ARRAY_BUFFER, 0, data, 0, used * FLOATS)
    gl.drawArraysInstanced(gl.TRIANGLES, 0, vertices, used)
  }

  /// Decides which canvas is in front, and where the next one waits.
  function place(pane, at) {
    pane.at = Math.round(at)
    pane.canvas.style.transform = `translate3d(0, ${pane.at - MARGIN}px, 0)`
  }
  function turn(scrolled, direction) {
    const swap = () => {
      [front, back] = [back, front]
      front.canvas.style.zIndex = 1; back.canvas.style.zIndex = 0
      warming = 0
    }
    if (warming && ++warming > 4) swap()
    const off = Math.abs(scrolled - front.at)
    if (off > MARGIN - 20) {
      // A jump: there is nothing on the screen to keep steady.
      place(back, scrolled)
      swap()
    } else if (off > TURN && !warming) {
      place(back, scrolled + Math.sign(direction) * TURN * 0.8)
      warming = 1
    }
  }

  /// A wave from a point on the screen.
  function ripple(sx, sy, power = 1, hex) {
    awake = 60
    if (still.matches) return
    const g = ground(sx, sy, {}, 0.5)
    ripples.push({ x: g.x, z: g.z, age: 0, power, color: hex && rgb(hex), deep: hex && rgb(hex).map(v => 0.72 * v ** 1.5) })
    if (ripples.length > 7) ripples.shift()
  }

  function start() {
    if (working) panes.forEach(setUp)
    for (const pane of panes) place(pane, scrollY)
    front.canvas.style.zIndex = 1
    resize()
    for (const pane of panes) {
      pane.canvas.addEventListener('webglcontextlost', e => e.preventDefault())
      pane.canvas.addEventListener('webglcontextrestored', () => { setUp(pane); W = 0 })
    }
    requestAnimationFrame(frame)
  }

  return { flat: !working, state, ripple, start, bigs, pointer, before, still, clamp, layCode, wake: () => { awake = 60 } }
})()
