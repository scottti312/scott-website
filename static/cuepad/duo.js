// The folding phone: one solid mesh, bent along its hinge, so the screen curves through the fold without a seam.
// It draws only while something is moving. Without WebGL the stage shows a plain picture instead (.stage.plain).
const Duo = (() => {
  const stage = document.getElementById('stage'), canvas = stage.querySelector('canvas')
  const still = matchMedia('(prefers-reduced-motion: reduce)')
  // One unit is half the screen's width.
  const SCREEN = [1, 704 / 1001], BEZEL = 0.03, W = 1 + BEZEL, H = SCREEN[1] + BEZEL, CORNER = 0.155, THICK = 0.075, ROUND = 0.03
  const BEND = 0.11, FAR = 5.6, ROOM = 1.25
  const rad = d => d * Math.PI / 180
  // How far each half is folded, then how the whole phone is held.
  const poses = {
    open: { fold: 0, yaw: rad(-16), pitch: rad(12), roll: 0, size: 0.97, y: 0 },
    book: { fold: rad(33), yaw: rad(-13), pitch: rad(14), roll: 0, size: 1.02, y: 0 },
    laptop: { fold: rad(34), yaw: rad(-9), pitch: rad(-25), roll: rad(-90), size: 0.85, y: -0.04 },
  }
  const names = Object.keys(poses), keys = Object.keys(poses.open)
  let pose = 'open', gl, u, count, running = false, last = 0
  const now = { ...poses.open }, speed = Object.fromEntries(keys.map(k => [k, 0])), shown = [1, 0, 0]
  const turn = { x: 0, y: 0, vx: 0, vy: 0, held: null }

  const VERTEX = `#version 300 es
  precision highp float;
  layout(location=0) in vec3 p; layout(location=1) in vec3 n; layout(location=2) in float kind;
  uniform float fold, size, lift; uniform mat3 hold; uniform vec2 aspect; uniform float shadow;
  out vec3 N, V; out vec2 at; flat out float what;
  const float B = ${BEND};
  void main() {
    float f = max(fold, 0.0005), k = f / B, side = p.x < 0.0 ? -1.0 : 1.0, s = abs(p.x), a = min(s, B) * k, over = max(s - B, 0.0);
    vec3 q = vec3(side * (sin(a) / k + over * cos(f)), p.y, (1.0 - cos(a)) / k + over * sin(f));
    mat3 bend = mat3(cos(a), 0.0, side * sin(a), 0.0, 1.0, 0.0, -side * sin(a), 0.0, cos(a));
    q += bend[2] * p.z;
    q.z -= 0.45 * sin(f);
    q = hold * q * size;
    N = hold * (bend * n); V = q; at = p.xy; what = kind;
    q.y += lift;
    // The shadow is the phone pressed flat against the page behind it.
    if (shadow > 0.5) q = vec3(q.xy * 0.985 + vec2(0.05, -0.13), -1.5) ;
    float w = shadow > 0.5 ? 1.0 : (${FAR.toFixed(1)} - q.z) / ${FAR.toFixed(1)};
    gl_Position = vec4(q.xy * aspect, (shadow > 0.5 ? 0.9 : -q.z * 0.2) * w, w);
  }`
  const FRAGMENT = `#version 300 es
  precision highp float;
  in vec3 N, V; in vec2 at; flat in float what; out vec4 color;
  uniform sampler2D open, book, laptop; uniform vec3 shown; uniform float shadow;
  const vec2 SCREEN = vec2(1.0, ${SCREEN[1]});
  void main() {
    if (shadow > 0.5) { color = vec4(0.0, 0.07, 0.045, 1.0) * 0.26; return; }
    vec3 n = normalize(N), eye = normalize(vec3(0.0, 0.0, ${FAR.toFixed(1)}) - V), r = reflect(-eye, n);
    float light = dot(n, normalize(vec3(-0.35, 0.75, 0.6)));
    if (what < 0.5) {
      vec2 uv = at / SCREEN * 0.5 + 0.5;
      vec2 flat_ = vec2(uv.x, 1.0 - uv.y), tall = vec2(uv.y, uv.x);
      vec3 c = texture(open, flat_).rgb * shown.x + texture(book, flat_).rgb * shown.y + texture(laptop, tall).rgb * shown.z;
      vec2 d = abs(at) - SCREEN + 0.122;
      float edge = length(max(d, 0.0)) + min(max(d.x, d.y), 0.0) - 0.122, soft = fwidth(edge);
      c = mix(c * 1.12, vec3(0.012, 0.014, 0.018), smoothstep(-soft, soft, edge));
      // Glass: a half turned from the light is a little darker, and a wide lamp overhead glides along the fold.
      c *= 0.8 + 0.27 * clamp(light + 0.1, 0.0, 1.0);
      c += vec3(0.8, 0.92, 1.0) * 0.07 * smoothstep(0.25, 0.75, r.y * 0.8 - r.x * 0.6);
      color = vec4(c, 1.0);
    } else {
      float lamp = smoothstep(0.1, 0.9, r.y * 0.75 - r.x * 0.35 + 0.2);
      vec3 c = mix(vec3(0.36, 0.41, 0.43), vec3(0.97, 0.99, 1.0), clamp(0.5 * light + 0.3 + 0.45 * lamp, 0.0, 1.0));
      // Where the two halves of the frame meet the hinge.
      float line = abs(abs(at.x) - 0.05), w = fwidth(at.x);
      c *= mix(0.45, 1.0, smoothstep(0.004, 0.004 + w * 1.5, line));
      color = vec4(c, 1.0);
    }
  }`

  function mesh() {
    // The top edge from left to right, as points and the way they face; the bottom is its mirror image.
    const top = [], across = 48, round = 14, cx = W - CORNER, cy = H - CORNER
    for (let i = 0; i <= round; i++) { const a = Math.PI * (1 - i / round / 2); top.push([-cx + CORNER * Math.cos(a), cy + CORNER * Math.sin(a), Math.cos(a), Math.sin(a)]) }
    const bend = BEND * 1.15
    for (let i = 0; i <= across; i++) top.push([-bend + 2 * bend * i / across, H, 0, 1])
    for (let i = 0; i <= round; i++) { const a = Math.PI / 2 * (1 - i / round); top.push([cx + CORNER * Math.cos(a), cy + CORNER * Math.sin(a), Math.cos(a), Math.sin(a)]) }
    const ring = [...top, ...top.map(([x, y, a, b]) => [x, -y, a, -b]).reverse()]
    const out = [], put = (p, inset, z, flat, up, kind) => out.push(p[0] - p[2] * inset, p[1] - p[3] * inset, z, p[2] * flat, p[3] * flat, up, kind)
    const quad = (a, b, c, d) => { a(); b(); c(); a(); c(); d() }
    for (const [z, up, kind] of [[0, 1, 0], [-THICK, -1, 1]]) for (let i = 0; i + 1 < top.length; i++) {
      const a = top[i], b = top[i + 1], c = ring[ring.length - 2 - i], d = ring[ring.length - 1 - i]
      quad(...[a, b, c, d].map(p => () => put(p, ROUND, z, 0, up, kind)))
    }
    // The rounded metal edge, from the glass round to the back.
    const profile = []
    for (let i = 0; i <= 8; i++) { const a = Math.PI / 2 * i / 8; profile.push([ROUND * (1 - Math.sin(a)), -ROUND * (1 - Math.cos(a)), Math.sin(a), Math.cos(a)]) }
    for (let i = 8; i >= 0; i--) { const [inset, z, flat, up] = profile[i]; profile.push([inset, -THICK - z, flat, -up]) }
    ring.forEach((a, i) => {
      const b = ring[(i + 1) % ring.length]
      for (let j = 0; j + 1 < profile.length; j++) quad(...[[a, j], [b, j], [b, j + 1], [a, j + 1]].map(([p, k]) => () => put(p, ...profile[k], 1)))
    })
    return new Float32Array(out)
  }

  function setup() {
    gl = canvas.getContext('webgl2', { antialias: true, alpha: true })
    if (!gl) return false
    const program = gl.createProgram()
    for (const [type, source] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENT]]) {
      const shader = gl.createShader(type)
      gl.shaderSource(shader, source); gl.compileShader(shader); gl.attachShader(program, shader)
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) console.warn(gl.getShaderInfoLog(shader))
    }
    gl.linkProgram(program)
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return false
    gl.useProgram(program)
    u = Object.fromEntries(['fold', 'size', 'lift', 'hold', 'aspect', 'shadow', 'shown', ...names].map(k => [k, gl.getUniformLocation(program, k)]))
    const data = mesh()
    count = data.length / 7
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
    gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW)
    ;[[3, 0], [3, 12], [1, 24]].forEach(([n, at], i) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, gl.FLOAT, false, 28, at) })
    gl.enable(gl.DEPTH_TEST)
    const sharp = gl.getExtension('EXT_texture_filter_anisotropic')
    names.forEach((name, i) => {
      const texture = gl.createTexture()
      const fill = (...pixels) => {
        gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, texture)
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, ...pixels)
      }
      fill(1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([15, 22, 38, 255]))
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
      gl.uniform1i(u[name], i)
      const image = new Image()
      image.onload = () => {
        fill(gl.RGBA, gl.UNSIGNED_BYTE, image)
        gl.generateMipmap(gl.TEXTURE_2D)
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR)
        if (sharp) gl.texParameteri(gl.TEXTURE_2D, sharp.TEXTURE_MAX_ANISOTROPY_EXT, 8)
        draw()
      }
      image.src = stage.dataset[name]
    })
    return true
  }

  /// Roll, then yaw, then pitch, as the columns of a matrix.
  function hold() {
    const [cr, sr] = [Math.cos(now.roll), Math.sin(now.roll)], yaw = now.yaw + turn.x, pitch = now.pitch + turn.y
    const [cy, sy, cp, sp] = [Math.cos(yaw), Math.sin(yaw), Math.cos(pitch), Math.sin(pitch)]
    return [[1, 0, 0], [0, 1, 0], [0, 0, 1]].flatMap(([a, b, c]) => {
      const x = cr * a - sr * b, y = sr * a + cr * b
      const x2 = cy * x + sy * c, z = -sy * x + cy * c
      return [x2, cp * y - sp * z, sp * y + cp * z]
    })
  }

  /// Twice the page's pixels is plenty with smoothed edges; three times made phones fall behind.
  function resize() {
    const dpr = Math.min(devicePixelRatio || 1, 2), w = Math.round(canvas.clientWidth * dpr), h = Math.round(canvas.clientHeight * dpr)
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h }
    draw()
  }

  function draw() {
    const w = canvas.width, h = canvas.height
    if (!w || !h) return
    gl.viewport(0, 0, w, h)
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT)
    gl.uniform1f(u.fold, now.fold); gl.uniform1f(u.size, now.size); gl.uniform1f(u.lift, now.y)
    gl.uniformMatrix3fv(u.hold, false, hold())
    // The open phone is as wide as the stage; the canvas has room around it.
    gl.uniform2f(u.aspect, 1 / (ROOM * W), w / h / (ROOM * W))
    gl.uniform3fv(u.shown, shown)
    for (const shadow of [1, 0]) { gl.uniform1f(u.shadow, shadow); gl.drawArrays(gl.TRIANGLES, 0, count) }
  }

  function step(time) {
    // Late frames skip ahead rather than slowing the movement down.
    const dt = last ? Math.min((time - last) / 1000, 0.1) : 0.016, parts = Math.ceil(dt / 0.004), to = poses[pose]
    last = time
    let moving = !!turn.held
    const spring = (at, v, target, pull, damp) => {
      for (let i = 0; i < parts; i++) { v += (pull * (target - at) - damp * v) * dt / parts; at += v * dt / parts }
      if (Math.abs(target - at) < 0.0004 && Math.abs(v) < 0.004) return [target, 0]
      moving = true
      return [at, v]
    }
    for (const k of keys) {
      if (still.matches) now[k] = to[k]
      else [now[k], speed[k]] = spring(now[k], speed[k], to[k], 240, 26)
    }
    if (!turn.held) {
      [turn.x, turn.vx] = spring(turn.x, turn.vx, 0, 150, 16);
      [turn.y, turn.vy] = spring(turn.y, turn.vy, 0, 150, 16)
    }
    names.forEach((name, i) => {
      const target = name === pose ? 1 : 0, gap = target - shown[i], most = still.matches ? 1 : dt / 0.12
      if (gap) { shown[i] += Math.max(-most, Math.min(most, gap)); moving = true }
    })
    draw()
    running = moving
    if (moving) requestAnimationFrame(step)
  }
  const wake = () => { if (!running && gl) { running = true; last = 0; requestAnimationFrame(step) } }

  if (setup()) {
    canvas.addEventListener('webglcontextlost', e => e.preventDefault())
    canvas.addEventListener('webglcontextrestored', () => { setup(); draw() })
    new ResizeObserver(resize).observe(canvas)
    // Drag to turn it; it springs back.
    const soft = v => 0.75 * Math.tanh(v / 0.75)
    stage.onpointerdown = e => { stage.setPointerCapture(e.pointerId); turn.held = { x: e.clientX, y: e.clientY, tx: turn.x, ty: turn.y }; turn.vx = turn.vy = 0; wake() }
    stage.onpointermove = e => {
      const h = turn.held
      if (!h) return
      const size = stage.clientWidth
      turn.x = soft(h.tx + (e.clientX - h.x) / size * 1.8); turn.y = soft(h.ty + (e.clientY - h.y) / size * 1.8)
    }
    stage.onpointerup = stage.onpointercancel = () => { turn.held = null; wake() }
  } else stage.classList.add('plain')

  return { pose(name) { pose = name; wake() } }
})()
