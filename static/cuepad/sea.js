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
  const state = { volume: 0.6, scroll: 0, mode: 'Volume', zoom: 1, ball: null, code: '482913', fold: 0, foldAcross: true, music: 0 }

  /// How far a canvas reaches past the screen, above and below.
  const MARGIN = 300
  const N = 72, COUNT = N * N
  /// The last frame each key was drawn in.
  const seen = new Uint32Array(COUNT), H = new Float32Array(COUNT), V = new Float32Array(COUNT)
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
  /// The dial section's colours for each thing the dial does, and how far each is on, from 0 to 1.
  const dials = {
    Volume: { on: 1, bg: rgb('#F083BB'), side: rgb('#B5437F'), crest: rgb('#FFC4E0') },
    Scroll: { on: 0, bg: rgb('#45C9E3'), side: rgb('#1787A0'), crest: rgb('#B5F0FA') },
    Zoom: { on: 0, bg: rgb('#4CCB9A'), side: rgb('#178A5F'), crest: rgb('#B9F2DA') },
  }
  const crest = [...dials.Volume.crest]

  const kinds = {
    hero: { bg: '#FF4F79', top: '#FF4F79', side: '#C22650', cam: iso, moves: true,
      shape(x, z) { out.h = swell(x, z, time) } },
    smart: { bg: '#FFC93C', top: '#FFC93C', side: '#C4871A', cam: { yaw: -0.3, pitch: 0.82, cells: 27 },
      shape(x, z) { out.h = 0.4 + 0.25 * Math.sin(x * 0.38 - z * 0.22) } },
    try: { bg: '#DDE7FB', top: '#EDF3FF', side: '#A9BCE2', cam: { yaw: 0.42, pitch: 0.8, cells: 26 },
      shape(x, z) {
        out.h = 0.45 + 0.3 * Math.sin(x * 0.4 + z * 0.25)
        if (state.music) out.h += state.music * 1.3 * Math.abs(Math.sin(x * 1.7 + time * 3.1) * Math.sin(x * 0.6 - time * 4.3))
      } },
    dial: { bg: '#F083BB', top: '#F083BB', side: '#B5437F', cam: { yaw: -0.5, pitch: 0.72, cells: 26 },
      shape(x, z) {
        // Each thing the dial does has its own field, and changing it blends from one to the other.
        const dx = x - centre.x, dz = z - centre.z, d = Math.sqrt(dx * dx + dz * dz), { Volume, Scroll, Zoom } = dials
        let h = 0, p = 0
        if (Volume.on) {
          // Rings of sound.
          const wave = 0.5 + 0.5 * Math.sin(d * 0.85), loud = state.volume
          h += Volume.on * (0.14 + loud * 2.6 * wave * wave * smooth(26, 5, d))
          p += Volume.on * smooth(0.3, 0.95, wave) * smooth(0.02, 0.4, loud)
        }
        if (Scroll.on) {
          // Rows that roll up the screen, like a page.
          const wave = 0.5 + 0.5 * Math.sin((dx * cam.sin + dz * cam.cos) * 0.62 + state.scroll)
          h += Scroll.on * (0.16 + 1.3 * wave * wave); p += Scroll.on * smooth(0.3, 0.95, wave)
        }
        if (Zoom.on) {
          // A little city to look closer at.
          const r = R[out.i]
          h += Zoom.on * (0.25 + 1.9 * r * r * r); p += Zoom.on * smooth(0.45, 0.95, r)
        }
        out.h = h
        if (p > 0) { out.top = crest; out.side = kinds.dial.sideC; out.mix = p }
      } },
    track: { bg: '#45C9E3', top: '#45C9E3', side: '#1787A0', cam: { yaw: 0.6, pitch: 0.78, cells: 28 },
      shape(x, z) {
        out.h = 0.55
        if (state.ball) {
          const d = Math.sqrt((x - ball.x) ** 2 + (z - ball.z) ** 2)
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
        const digit = pixels.get((x - code.x) * 1024 + z - code.z)
        out.h = 0.3
        if (digit !== undefined) { out.h = 0.8; out.keep = true; out.top = lights[digit]; out.side = lightSides[digit]; out.mix = 1 }
      } },
    get: { bg: '#FF4F79', top: '#FF4F79', side: '#C22650', cam: iso, moves: true,
      shape(x, z) { out.h = swell(x, z, time) } },
  }
  for (const k of Object.values(kinds)) for (const c of ['bg', 'top', 'side']) k[c + 'C'] = rgb(k[c])
  /// Each section after dark: the background, a key's cap and its side. The code's field is dark either way.
  const nights = {
    hero: ['#140C11', '#1D1118', '#4A1A2C'], smart: ['#161003', '#211906', '#5E450B'], try: ['#0B1020', '#121A2F', '#26375F'], dial: ['#1D0E17', '#1D0E17', '#642749'],
    track: ['#07181E', '#0C232B', '#155666'], feel: ['#110D23', '#1A1435', '#3D2C80'], duo: ['#071A12', '#0D271C', '#17603F'],
    more: ['#170E12', '#21151B', '#4A2A36'], get: ['#140C11', '#1D1118', '#4A1A2C'],
  }
  const dialNights = { Volume: ['#1D0E17', '#642749', '#F083BB'], Scroll: ['#07181E', '#155666', '#45C9E3'], Zoom: ['#071A12', '#17603F', '#4CCB9A'] }
  const dialDays = Object.fromEntries(Object.entries(dials).map(([name, d]) => [name, [d.bg, d.side, d.crest]]))
  let dark = false

  /// Moves the dial section towards the colours of what the dial does now.
  function tintDial(dt, now) {
    if (dials[state.mode].on === 1 && !now) return
    const step = still.matches ? 1 : 1 - Math.exp(-dt * 9)
    let sum = 0
    for (const [name, d] of Object.entries(dials)) {
      d.on = mix(d.on, name === state.mode ? 1 : 0, step)
      if (d.on < 0.004) d.on = 0
      sum += d.on
    }
    for (const d of Object.values(dials)) d.on /= sum
    const { bgC, topC, sideC } = kinds.dial
    for (let c = 0; c < 3; c++) {
      bgC[c] = sideC[c] = crest[c] = 0
      for (const d of Object.values(dials)) { bgC[c] += d.bg[c] * d.on; sideC[c] += d.side[c] * d.on; crest[c] += d.crest[c] * d.on }
      topC[c] = bgC[c]
    }
    awake = Math.max(awake, 30)
  }

  /// Changes every colour at once; the page's theme change covers the join.
  function dress(night) {
    dark = night
    for (const [name, k] of Object.entries(kinds)) {
      if (!nights[name]) continue
      const colours = night ? nights[name] : [k.bg, k.top, k.side]
      ;['bgC', 'topC', 'sideC'].forEach((c, i) => { k[c] = rgb(colours[i]) })
    }
    for (const [name, d] of Object.entries(dials)) [d.bg, d.side, d.crest] = night ? dialNights[name].map(rgb) : dialDays[name]
    tintDial(0, true)
    theme = ''; themed = 0
    wake()
  }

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
        if (glyphs[state.code[d]][r] >> (2 - c) & 1) pixels.set((left + c) * 1024 + top + r, d)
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

  /// Where things are on the page. Asking the browser every frame is slow, so it is only asked when something changes size.
  const spots = new Map()
  let moved = true
  const watch = new ResizeObserver(() => { moved = true; awake = Math.max(awake, 2); ask() })
  for (const el of [document.body, ...sections.map(s => s.el), ...calm, ...bigs.map(b => b.el), digitsEl, knobEl, stageEl]) {
    spots.set(el, { left: 0, right: 0, top: 0, width: 0, height: 0 })
    watch.observe(el)
  }
  function measure(scrolled) {
    moved = false
    for (const [el, spot] of spots) {
      const r = el.getBoundingClientRect()
      spot.left = r.left; spot.right = r.right; spot.top = r.top + scrolled; spot.width = r.width; spot.height = r.height
    }
  }

  // As tall as the screen with the browser's bars away, so that showing and hiding them changes nothing here.
  const ruler = document.createElement('div')
  ruler.style.cssText = 'position:fixed;top:0;width:0;height:100vh;height:100lvh;visibility:hidden'
  document.body.append(ruler)
  // `sharp` is the pixels wanted for each of the page's, `drawn` what there is. A canvas on a big, sharp screen would have
  // some 17 million, each smoothed, which no graphics chip draws in time, so there is a limit. Laptops and phones are under it.
  const MOST = 9e6
  let strip = 0, sharp = Math.min(devicePixelRatio || 1, 2), drawn = sharp
  function resize() {
    const w = document.documentElement.clientWidth, h = ruler.offsetHeight || innerHeight
    if (w === W && h === HT) return
    W = w; HT = h
    moved = true
    drawn = Math.min(sharp, Math.max(Math.sqrt(MOST / (W * (HT + MARGIN * 2))), 1))
    for (const { canvas, gl } of panes) {
      canvas.style.height = HT + MARGIN * 2 + 'px'
      canvas.width = Math.round(W * drawn); canvas.height = Math.round((HT + MARGIN * 2) * drawn)
      gl?.viewport(0, 0, canvas.width, canvas.height)
    }
    // iPhone Duo's side bar covers a strip the page can't draw in.
    const full = innerWidth > innerHeight ? Math.max(screen.width, screen.height) : Math.min(screen.width, screen.height)
    strip = navigator.maxTouchPoints > 0 && full - W > 40 && full - W < 140
    seen.fill(0)
    layCode()
    awake = 60
  }

  // If frames keep coming late, draw with fewer pixels. If that doesn't help (Low Power Mode holds every page to
  // 30 frames a second), the pixels weren't to blame, so go back and leave it.
  const pace = { frames: 0, slow: 0, before: 0, settled: false }
  function keepPace(gap) {
    if (pace.settled || born < 2 || gap > 200) return
    pace.frames++
    if (gap > 22) pace.slow++
    if (pace.frames < 90) return
    const late = pace.slow / pace.frames
    pace.frames = pace.slow = 0
    if (pace.before && late > pace.before * 0.6) { sharp = pace.from; pace.settled = true } else if (late > 0.3 && drawn > 1.25) {
      pace.before = late; pace.from = sharp
      sharp = Math.max(drawn * 0.75, 1.25)
    } else { pace.before = 0; return }
    W = 0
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
  const FLOATS = 16, BIG = 40, data = new Float32Array((COUNT + BIG) * FLOATS)
  /// The big keys and their arrows take the first places in `data`, up to BIG. The field comes after.
  let used = 0
  function put(x, y, z, h, hx, hz, r, rot, top, lit, side, lip) {
    let o = used++ * FLOATS
    data[o++] = x - focus.x; data[o++] = y; data[o++] = z - focus.z; data[o++] = h
    data[o++] = hx; data[o++] = hz; data[o++] = r; data[o++] = rot
    data[o++] = top[0]; data[o++] = top[1]; data[o++] = top[2]; data[o++] = lit
    data[o++] = side[0]; data[o++] = side[1]; data[o++] = side[2]; data[o] = lip
  }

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

    const buffer = gl.createBuffer()
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer)
    gl.bufferData(gl.ARRAY_BUFFER, data.byteLength, gl.DYNAMIC_DRAW)
    /// A key with corners of so many steps: a ring for the cap, and one each for the top and bottom of the side.
    const shape = (steps, first) => {
      const mesh = [], order = [], n = 4 * (steps + 1)
      for (const z of [1, 0.998, 0]) [[1, 1], [-1, 1], [-1, -1], [1, -1]].forEach(([a, b], q) => {
        for (let i = 0; i <= steps; i++) {
          const t = (q + i / steps) * Math.PI / 2
          // The top of the side is a hair under 1, so the shader can tell it from the cap.
          mesh.push(a, b, Math.cos(t), Math.sin(t), z)
        }
      })
      for (let i = 0; i < n; i++) {
        const j = (i + 1) % n
        if (i > 1) order.push(0, i - 1, i)
        order.push(n + i, 2 * n + i, 2 * n + j, n + i, 2 * n + j, n + j)
      }
      const array = gl.createVertexArray()
      gl.bindVertexArray(array)
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(mesh), gl.STATIC_DRAW)
      gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 20, 0)
      gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 3, gl.FLOAT, false, 20, 8)
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer())
      gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(order), gl.STATIC_DRAW)
      gl.bindBuffer(gl.ARRAY_BUFFER, buffer)
      for (let i = 0; i < 4; i++) {
        gl.enableVertexAttribArray(2 + i)
        gl.vertexAttribPointer(2 + i, 4, gl.FLOAT, false, FLOATS * 4, (first * FLOATS + i * 4) * 4)
        gl.vertexAttribDivisor(2 + i, 1)
      }
      return { array, count: order.length }
    }
    const large = shape(7, 0), small = shape(5, BIG)
    gl.enable(gl.DEPTH_TEST)
    gl.useProgram(program)
    Object.assign(pane, { uniforms, large, small })
  }

  // MARK: Big key and arrow, straight from the icon
  const white = [1, 1, 1], whiteSide = rgb('#FFB3C6'), pink = rgb('#FF4F79'), pinkSide = rgb('#A02446'), gold = rgb('#FFC93C'), goldSide = rgb('#C4871A')
  function placeBig(big, dt, scrolled) {
    const r = spots.get(big.el), y = r.top - scrolled
    big.on = y + r.height > -300 && y < HT + 300
    if (!big.on) return
    big.q = r.width / cam.s / 3.05
    const q = big.q, rest = q * 0.95
    // Sprung in proportion to the key itself, so the camera zooming doesn't set it bobbing.
    const target = big.down ? 0.42 : big.arrow > 0.02 || big.shown ? 0.95 : 0.005
    big.v += (420 * (target - big.k) - 24 * big.v) * dt
    big.k += big.v * dt
    big.h = big.k * q
    ground(r.left + r.width / 2, y + r.height / 2, big, rest * 0.75)
    big.slide = still.matches ? 0 : (1 - big.arrow) * 34
    // It bends the arrow's height with it, as if they were one thing.
    big.ay = big.h * 0.32
  }
  function drawBig(big) {
    if (!big.on || big.h < 0.03) return
    const q = big.q, { x, z } = big
    put(x, 0, z, big.h, q, q, q * 0.55, 0, dark ? pink : white, clamp((q * 0.95 - big.h) / q * 2.4, 0, 1), dark ? pinkSide : whiteSide, 0.05 * q)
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
  const top = [0, 0, 0], side = [0, 0, 0], bg = [0, 0, 0], plainTop = [0, 0, 0], plainSide = [0, 0, 0]
  let last = 0, awake = 60, born = 0, lastY = -1, lastMiddle = null, theme = '', themed = 0, tick = 1, speed = 0, steady = false
  let started = false, asked = false, stepped = 0
  const before = [], rects = []

  /// Frames stop when nothing moves, so whatever sets something moving has to ask for one.
  function ask() {
    if (asked || !started) return
    asked = true
    requestAnimationFrame(frame)
  }

  function frame(now) {
    asked = false
    const since = Math.min((now - stepped) / 1000, 0.034)
    stepped = now
    before.forEach(f => f(since))
    tintDial(since)
    // 60 frames a second or a little more is plenty, however fast the screen. The slow swell alone looks the same at 30.
    const lively = awake > 0 || scrollY !== lastY || ripples.length > 0 || pointer.moved
    if (now - last < (lively ? 10.5 : 30)) return ask()
    resize()
    // Everything is read before anything is written, so the browser never has to lay the page out twice.
    const scrolled = scrollY
    if (moved) measure(scrolled)
    const gap = now - last, dt = Math.min((now - last) / 1000 || 0.016, 0.034)
    last = now

    // Where the page is: `from` turning into `to`.
    let at = 0, t = 0
    for (let i = 1; i < sections.length; i++) {
      const y = (spots.get(sections[i].el).top - scrolled) / HT
      const early = sections[i].kind === kinds.private ? 0.22 : 0
      const p = smooth(0.82 + early, 0.3 + early, y)
      if (p > 0) { at = p === 1 ? i : i - 1; t = p === 1 ? 0 : p }
    }
    const from = sections[at].kind, to = t ? sections[at + 1].kind : from
    const music = state.music > 0.01 && (from === kinds.try || to === kinds.try) && !still.matches
    const moving = music || ((from.moves || to.moves) && !still.matches)
    const dy = lastY < 0 ? 0 : scrolled - lastY
    speed = Math.max(Math.abs(dy), speed * 0.9)
    if (scrolled !== lastY || music || ripples.length || pointer.moved || born < 3) awake = 40
    lastY = scrolled; pointer.moved = false
    if (awake <= 0 && !moving) { steady = false; return }
    ask()
    // Only frames that were meant to follow straight on say anything about the pace.
    if (steady && awake > 0) keepPace(gap)
    steady = awake > 0
    // Finish handing over to the next canvas before resting.
    if (awake > 0 && (!warming || awake > 1)) awake--
    if (moving) time += dt
    born += dt

    const a = camera(from), b = t ? camera(to) : a
    for (const k of ['yaw', 'pitch', 's']) cam[k] = mix(a[k], b[k], t)
    cam.cx = W / 2; cam.cy = HT / 2
    cam.cos = Math.cos(cam.yaw); cam.sin = Math.sin(cam.yaw); cam.cp = Math.cos(cam.pitch); cam.sp = Math.sin(cam.pitch)
    const middleY = scrolled + HT / 2, by = (middleY - (lastMiddle ?? middleY)) / (cam.s * cam.sp)
    lastMiddle = middleY
    focus.x += by * cam.sin; focus.z += by * cam.cos
    const coded = from === kinds.private ? 1 - t : to === kinds.private ? t : 0
    if (coded) {
      // Slide the field so that whole keys land where the code goes.
      const r = spots.get(digitsEl), g = ground(r.left + r.width / 2, r.top - scrolled + r.height / 2, {}, 0.4)
      code.x = Math.round(g.x - middle.x); code.z = Math.round(g.z - middle.z)
      focus.x -= (g.x - middle.x - code.x) * coded; focus.z -= (g.z - middle.z - code.z) * coded
    }
    turn(scrolled, dy)
    for (let i = 0; i < 3; i++) bg[i] = mix(from.bgC[i], to.bgC[i], t)
    const css = `rgb(${bg.map(v => Math.round(v * 255))})`
    // Behind the canvases, so only seen past the ends of the page. Painting it is slow, so not on every frame of a change.
    if (css !== theme && (!t || now - themed > 120)) {
      theme = css; themed = now
      document.documentElement.style.backgroundColor = css
      if (!t) document.querySelector('meta[name=theme-color]').content = css
      // Text still on screen from the section before stays readable as the page turns dark.
      document.body.classList.toggle('dark', bg[0] * 0.3 + bg[1] * 0.59 + bg[2] * 0.11 < 0.45)
    }
    if (!working) return

    rects.length = 0
    for (const el of calm) {
      const r = spots.get(el), y = r.top - scrolled
      // Nothing pokes up in the narrow strip between text and the edge of the screen.
      if (y + r.height > -MARGIN && y < HT + MARGIN) rects.push({ left: r.left < W * 0.09 ? -1e4 : r.left, right: r.right > W * 0.91 ? 1e4 : r.right, top: y, bottom: y + r.height })
    }
    const k = spots.get(knobEl)
    ground(k.left + k.width / 2, k.top - scrolled + k.height / 2, centre)
    const s = spots.get(stageEl)
    ground(s.left + s.width / 2, s.top - scrolled + s.height / 2, fold)
    if (state.ball) ground(state.ball.x, state.ball.y, ball, 0.5)
    if (pointer.on) { const g = ground(pointer.x, pointer.y, {}, 0.7); pointer.gx = g.x; pointer.gz = g.z } else pointer.gx = 1e4
    for (const big of bigs) placeBig(big, dt, scrolled)
    for (let i = ripples.length; i--;) if ((ripples[i].age += dt) > 2.6) ripples.splice(i, 1)

    used = 0
    bigs.forEach(drawBig)
    const bigCount = used
    used = BIG
    for (let c = 0; c < 3; c++) { plainTop[c] = mix(from.topC[c], to.topC[c], t); plainSide[c] = mix(from.sideC[c], to.sideC[c], t) }
    const reach = cam.s * 2.4, fall = Math.pow(0.12, dt), tall = cam.cp * cam.s
    // Only the keys on the screen, and as far past it as the page could scroll before the next frame shows.
    const spare = 140 + speed * 5
    const first = Math.max(-spare, (warming ? Math.min(front.at, back.at) : front.at) - MARGIN - scrolled)
    const end = Math.min(HT + spare, (warming ? Math.max(front.at, back.at) : front.at) + MARGIN + HT - scrolled)
    const x0 = -cam.cx / cam.s - 1, x1 = (W - cam.cx) / cam.s + 1
    const z0 = ((first - cam.cy) / cam.s - 1) / cam.sp, z1 = ((end - cam.cy) / cam.s + 4) / cam.sp
    const previous = tick++
    for (let z = Math.ceil(focus.z - N / 2), zEnd = z + N; z < zEnd; z++) {
      // The part of this row that is in view.
      const fz = z - focus.z
      let lo = -N / 2, hi = N / 2 - 1e-6
      for (const [k, a, b] of [[cam.cos, x0 + fz * cam.sin, x1 + fz * cam.sin], [cam.sin, z0 - fz * cam.cos, z1 - fz * cam.cos]]) {
        if (Math.abs(k) < 1e-6) { if (a > 0 || b < 0) hi = -Infinity } else {
          lo = Math.max(lo, Math.min(a / k, b / k)); hi = Math.min(hi, Math.max(a / k, b / k))
        }
      }
      const row = ((z % N) + N) % N * N
      for (let x = Math.ceil(focus.x + lo), xEnd = focus.x + hi; x <= xEnd; x++) {
        // The field never ends: keys that leave on one side come back on the other.
        const i = row + ((x % N) + N) % N, fx = x - focus.x
        const sx = cam.cx + cam.s * (fx * cam.cos - fz * cam.sin), sy = cam.cy + cam.s * (fx * cam.sin + fz * cam.cos) * cam.sp

        out.i = i; out.keep = false; out.lit = 0; out.top = null; out.mix = 0
        from.shape(x, z, sx, sy)
        let h = out.h, lit = out.lit
        const own = out.top, ownSide = out.side, ownMix = out.mix
        if (t) {
          out.lit = 0; out.top = null; out.mix = 0
          to.shape(x, z, sx, sy)
          h = mix(h, out.h, t); lit = mix(lit, out.lit, t)
        }
        const next = t ? out.top : null
        for (let c = 0; c < 3; c++) {
          top[c] = plainTop[c]; side[c] = plainSide[c]
          if (own) { top[c] += (own[c] - from.topC[c]) * ownMix * (1 - t); side[c] += (ownSide[c] - from.sideC[c]) * ownMix * (1 - t) }
          if (next) { top[c] += (next[c] - to.topC[c]) * out.mix * t; side[c] += (out.side[c] - to.sideC[c]) * out.mix * t }
        }

        for (const w of ripples) {
          const d = Math.sqrt((x - w.x) ** 2 + (z - w.z) ** 2), e = d - w.age * 13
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
          if (dx >= reach || dy >= reach) continue
          const d = Math.sqrt(dx * dx + dy * dy)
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

        if (seen[i] !== previous) { H[i] = h; V[i] = 0; LIT[i] = 0 }
        seen[i] = tick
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
    }

    draw(front, scrolled, bigCount)
    if (warming) draw(back, scrolled, bigCount)
  }

  function draw({ gl, uniforms, at, large, small }, scrolled, bigCount) {
    gl.clearColor(bg[0], bg[1], bg[2], 1)
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT)
    gl.uniform4f(uniforms.view, cam.cos, cam.sin, cam.cp, cam.sp)
    gl.uniform3f(uniforms.place, cam.cx, cam.cy + scrolled - at + MARGIN, cam.s)
    gl.uniform2f(uniforms.size, W, HT + MARGIN * 2)
    gl.bufferSubData(gl.ARRAY_BUFFER, 0, data, 0, used * FLOATS)
    for (const [{ array, count }, n] of [[large, bigCount], [small, used - BIG]]) {
      if (!n) continue
      gl.bindVertexArray(array)
      gl.drawElementsInstanced(gl.TRIANGLES, count, gl.UNSIGNED_SHORT, 0, n)
    }
  }

  /// Decides which canvas is in front, and where the next one waits.
  function place(pane, at) {
    pane.at = Math.round(at)
    pane.canvas.style.transform = `translate3d(0, ${pane.at - MARGIN}px, 0)`
  }
  /// `by` is how far the page scrolled since the last frame.
  function turn(scrolled, by) {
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
    } else if (!warming && off > clamp(MARGIN - 80 - speed * 5, 60, 200)) {
      // Both are drawn while they hand over, so do it as seldom as the speed allows, and land further ahead when fast.
      place(back, scrolled + Math.sign(by) * clamp(60 + speed * 4, 100, 200))
      warming = 1
    }
  }

  /// A wave from a point on the screen.
  function ripple(sx, sy, power = 1, hex) {
    wake()
    if (still.matches) return
    const g = ground(sx, sy, {}, 0.5)
    ripples.push({ x: g.x, z: g.z, age: 0, power, color: hex && rgb(hex), deep: hex && rgb(hex).map(v => 0.72 * v ** 1.5) })
    if (ripples.length > 7) ripples.shift()
  }

  function wake() { awake = 60; ask() }

  function start() {
    if (working) panes.forEach(setUp)
    for (const pane of panes) place(pane, scrollY)
    front.canvas.style.zIndex = 1
    resize()
    for (const pane of panes) {
      pane.canvas.addEventListener('webglcontextlost', e => e.preventDefault())
      pane.canvas.addEventListener('webglcontextrestored', () => { setUp(pane); W = 0; wake() })
    }
    started = true
    addEventListener('scroll', ask, { passive: true })
    addEventListener('resize', ask)
    still.addEventListener('change', wake)
    ask()
  }

  return { flat: !working, state, ripple, start, bigs, pointer, before, still, clamp, layCode, ask, wake, dress }
})()
