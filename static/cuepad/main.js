const $ = id => document.getElementById(id)
const isApple = /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent)

// MARK: Icons, on a 24 grid
const icons = {
  copy: '<rect x="8" y="8" width="12" height="13" rx="3"/><path d="M4 15V6a3 3 0 0 1 3-3h8"/>',
  paste: '<rect x="5" y="5" width="14" height="16" rx="3"/><path d="M9 3h6v4H9zM9 12h6M9 16h4"/>',
  undo: '<path d="M8 4 4 8l4 4M4 8h10a5.5 5.5 0 0 1 0 11H9"/>',
  save: '<path d="M12 3v10m-4-4 4 4 4-4M3 14v4a3 3 0 0 0 3 3h12a3 3 0 0 0 3-3v-4"/>',
  newtab: '<rect x="7" y="7" width="14" height="14" rx="3"/><path d="M14 11v6m-3-3h6M3 14V6a3 3 0 0 1 3-3h8"/>',
  close: '<path d="m5 5 14 14M19 5 5 19"/>',
  find: '<circle cx="11" cy="11" r="7.5"/><path d="m17 17 4 4M8 9.5h6M8 13h4"/>',
  search: '<circle cx="11" cy="11" r="7.5"/><path d="m17 17 4 4"/>',
  switch: '<rect x="8" y="9" width="13" height="11" rx="3"/><path d="M4 15V7a3 3 0 0 1 3-3h9"/>',
  shot: '<path d="M3 8V6a3 3 0 0 1 3-3h2M16 3h2a3 3 0 0 1 3 3v2M21 16v2a3 3 0 0 1-3 3h-2M8 21H6a3 3 0 0 1-3-3v-2"/><circle cx="12" cy="12" r="3.6"/>',
  play: '<path d="M4 5v14l9-7zM17 5v14M21 5v14"/>',
  mute: '<path d="M4 9.5v5h3.500L12 19V5L7.500 9.500zM16 9l5 6M21 9l-5 6"/>',
  volume: '<path d="M4 9.500v5h3.500L12 19V5L7.500 9.500zM16 9a4.200 4.200 0 0 1 0 6M18.800 6a8.500 8.500 0 0 1 0 12"/>',
  scroll: '<path d="M12 3v18M8 7l4-4 4 4M8 17l4 4 4-4"/>',
  zoom: '<circle cx="11" cy="11" r="7.5"/><path d="m17 17 4 4M8 11h6M11 8v6"/>',
  plus: '<path d="M12 4v16M4 12h16"/>',
  hold: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  pages: '<rect x="3" y="5" width="11" height="14" rx="3"/><path d="M18 7v10M21.500 9v6"/>',
  scan: '<path d="M3 8V6a3 3 0 0 1 3-3h2M16 3h2a3 3 0 0 1 3 3v2M21 16v2a3 3 0 0 1-3 3h-2M8 21H6a3 3 0 0 1-3-3v-2M7 12h10"/>',
  keyboard: '<rect x="2" y="5" width="20" height="14" rx="3"/><path d="M6.500 9.500h0M12 9.500h0M17.500 9.500h0M8 14.500h8"/>',
  share: '<path d="M12 15V3M8 7l4-4 4 4M5 12v6a3 3 0 0 0 3 3h8a3 3 0 0 0 3-3v-6"/>',
}
icons.sound = icons.volume
const icon = name => `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true">${icons[name]}</svg>`
const setIcon = (el, name) => { el.innerHTML = icon(name) }
document.querySelectorAll('[data-i]').forEach(el => setIcon(el, el.dataset.i))

// MARK: Sound. The app's own knock: an impact on a damped body, worked out sample by sample.
const Sound = (() => {
  let context, on = true
  const made = {}
  function make({ pitch, damping, contact }) {
    const rate = context.sampleRate, count = rate * 0.12 | 0, buffer = context.createBuffer(1, count, rate)
    const data = buffer.getChannelData(0), push = new Float32Array(count)
    let grain = 0, peak = 0
    for (let i = 0; i / rate < contact; i++) {
      grain += 0.25 * (Math.random() * 2 - 1 - grain)
      push[i] = (0.5 - 0.5 * Math.cos(2 * Math.PI * i / rate / contact)) * (1 + 0.8 * grain)
    }
    for (const [ratio, gain, fade] of [[1, .7, 1], [2.37, .7, 1.5], [4.18, .45, 2.2], [6.71, .25, 3]]) {
      const angle = 2 * Math.PI * pitch * ratio / rate, keep = Math.exp(-damping * fade / rate)
      let last = 0, before = 0
      for (let i = 0; i < count; i++) {
        const next = push[i] * Math.sin(angle) * gain + 2 * keep * Math.cos(angle) * last - keep * keep * before
        before = last; last = next; data[i] += next
      }
    }
    for (const v of data) peak = Math.max(peak, Math.abs(v))
    for (let i = 0; i < count; i++) data[i] /= peak
    return buffer
  }
  const knocks = {
    tactile: { pitch: 260, damping: 190, contact: .0008 }, clicky: { pitch: 340, damping: 250, contact: .0006 },
    thock: { pitch: 180, damping: 130, contact: .0011 }, glass: { pitch: 420, damping: 280, contact: .0006 },
    bubble: { pitch: 220, damping: 170, contact: .0014 }, big: { pitch: 110, damping: 85, contact: .0018 },
  }
  function play(feel, up) {
    if (!on) return
    context ??= new (window.AudioContext || window.webkitAudioContext)()
    context.resume()
    const source = context.createBufferSource(), gain = context.createGain()
    source.buffer = made[feel] ??= make(knocks[feel])
    source.playbackRate.value = (up ? 1.3 : 1) * (0.97 + Math.random() * 0.06)
    gain.gain.value = up ? 0.12 : 0.34
    source.connect(gain).connect(context.destination)
    source.start()
  }
  return { play, get on() { return on }, set(value) {
    on = value
    $('sound').setAttribute('aria-pressed', on)
    setIcon($('sound'), on ? 'volume' : 'mute')
  } }
})()
$('sound').onclick = () => Sound.set(!Sound.on)

/// Sinks, knocks and sends a wave through the sea.
function pressable(el, feel, tint, power = 0.8) {
  const down = () => {
    if (el.classList.contains('down')) return
    el.classList.add('down')
    Sound.play(feel)
    const r = el.getBoundingClientRect()
    Sea.ripple(r.left + r.width / 2, r.top + r.height / 2, power, tint)
  }
  const up = () => { if (el.classList.contains('down')) { el.classList.remove('down'); Sound.play(feel, true) } }
  el.addEventListener('pointerdown', e => { if (e.button === 0) down() })
  for (const type of ['pointerup', 'pointercancel', 'pointerleave', 'blur']) el.addEventListener(type, up)
  el.addEventListener('keydown', e => { if (!e.repeat && (e.key === 'Enter' || e.key === ' ')) down() })
  el.addEventListener('keyup', up)
}
document.querySelectorAll('.wide-key, .gets .key').forEach(el => pressable(el, 'tactile'))

// MARK: The big key and the open field
const { state, bigs, pointer, still, clamp } = Sea
bigs.forEach((big, i) => {
  const press = down => {
    if (big.down === down) return
    big.down = down
    Sea.wake()
    Sound.play('big', !down)
    if (!down) return
    const r = big.el.getBoundingClientRect()
    Sea.ripple(r.left + r.width / 2, r.top + r.height * 0.65, 1.9, ['#FFC93C', '#FFFFFF'][i])
  }
  big.el.addEventListener('pointerdown', () => press(true))
  addEventListener('pointerup', () => press(false))
  addEventListener('pointercancel', () => press(false))
  big.el.addEventListener('keydown', e => { if (!e.repeat && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); press(true) } })
  big.el.addEventListener('keyup', () => press(false))
  big.el.addEventListener('blur', () => press(false))
  // The arrow flies in when its key first comes into view.
  new IntersectionObserver((entries, watch) => {
    if (!entries[0].isIntersecting) return
    watch.disconnect()
    setTimeout(() => { big.shown = true; Sea.wake() }, i ? 0 : 350)
    setTimeout(() => {
      const start = performance.now(), length = still.matches ? 1 : 620
      Sea.before.push(function fly() {
        if (big.arrow === 1) return
        const t = Math.min((performance.now() - start) / length, 1)
        big.arrow = Math.max(1 - (1 - t) ** 2.2, 0.001)
        Sea.wake()
        if (t < 1) return
        big.arrow = 1
        big.v = -6
        const r = big.el.getBoundingClientRect()
        Sea.ripple(r.left + r.width / 2, r.top + r.height * 0.65, 1.5)
      })
    }, i ? 450 : 1150)
  }, { threshold: 0.4 }).observe(big.el)
})
addEventListener('pointermove', e => {
  const over = e.target.closest?.('.key, .big, .knob, .surface, .mac, .pad, .stage, .pills')
  pointer.on = e.pointerType === 'mouse' && !over
  pointer.x = e.clientX; pointer.y = e.clientY; pointer.moved = true
})
document.documentElement.addEventListener('pointerleave', () => { pointer.on = false; pointer.moved = true })
addEventListener('pointerdown', e => {
  if (e.pointerType !== 'mouse' || e.button || e.target.closest('a, button, .knob, .surface, .mac, .pad, .stage, h1, h2, p, dl')) return
  pointer.down = pointer.moved = true
  Sound.play('thock')
  Sea.ripple(e.clientX, e.clientY, 1)
})
addEventListener('pointerup', () => { if (pointer.down) Sound.play('thock', true); pointer.down = false; pointer.moved = true })

// MARK: Try it
const tints = {
  blue: ['#4C93FF', '#1F5CBD', '#0D1C33'], gold: ['#F9C64E', '#B98112', '#332400'], green: ['#4CCB9A', '#1C8A62', '#0A2A1E'],
  red: ['#FB6C7A', '#B32E3E', '#33090F'], violet: ['#9479FF', '#5437C9', '#170E38'], orange: ['#FA8A54', '#B34F1D', '#331304'], pink: ['#F083BB', '#AB3E79', '#330D22'],
}
const paint = (el, name) => { const [t, s, k] = tints[name]; el.style.cssText = `--t:${t};--s:${s};--k:${k}` }

const drawings = [
  ['#FF4F79', '<path d="M4 20 20 4M12.500 4H20v7.500" stroke="#FFC93C"/>'],
  ['#FFC93C', '<path d="M12 4v16M4 12h16M6.500 6.500l11 11M17.500 6.500l-11 11" stroke="#3D2600"/>'],
  ['#4CCB9A', '<path d="M4 13c2.500-7 5.500-7 8 0s5.500 7 8 0" stroke="#0A2A1E"/>'],
]
const Desk = (() => {
  let tabs = [{ name: 'Stickers', items: [{ d: 0, x: 27, y: 42 }, { d: 1, x: 55, y: 62 }] }], tab = 0, id = 1
  let clipboard = null, past = [], app = 0, playing = false, muted = false, saved = true
  const mac = $('mac'), paper = $('paper')
  const items = () => tabs[tab].items
  function draw(fresh) {
    $('tabs').innerHTML = ''
    tabs.forEach((t, i) => {
      const el = document.createElement('span')
      el.textContent = t.name + (i === tab && !saved ? ' •' : '')
      el.className = i === tab ? 'on' : ''
      if (!fresh || i !== tab) el.style.animation = 'none'
      $('tabs').append(el)
    })
    paper.innerHTML = items().length ? '' : '<div class="empty">Nothing here yet. Try Paste.</div>'
    items().forEach((s, i) => {
      const el = document.createElement('div'), last = i === items().length - 1
      el.className = 'stick' + (last ? ' sel' : '')
      el.style.cssText = `left:${s.x}%;top:${s.y}%;background:${drawings[s.d][0]}`
      el.innerHTML = `<svg class="icon" viewBox="0 0 24 24">${drawings[s.d][1]}</svg>`
      if (fresh !== 'item' || !last) el.style.animation = 'none'
      paper.append(el)
    })
  }
  const remember = () => { past.push(JSON.stringify({ tabs, tab, saved })); if (past.length > 40) past.shift() }
  const show = (el, ms) => { el.classList.add('on'); clearTimeout(el.timer); el.timer = setTimeout(() => el.classList.remove('on'), ms) }
  const front = n => {
    app = n
    $('editor').classList.toggle('front', !n); $('music').classList.toggle('front', !!n)
    $('front').textContent = n ? 'Music' : 'Stickers'
  }
  const sound = () => { state.music = playing && !muted ? 1 : 0; Sea.wake() }
  const actions = {
    Copy() { front(0); clipboard = items().at(-1)?.d ?? clipboard; paper.lastChild.classList.add('hit') },
    Paste() {
      front(0); remember()
      const n = items().length, d = clipboard ?? n % 3
      items().push({ d, x: 16 + (n * 37 + 11) % 70, y: 20 + (n * 29 + 22) % 60 })
      if (items().length > 14) items().shift()
      saved = false; draw('item')
    },
    Undo() { front(0); const p = past.pop(); if (p) { ({ tabs, tab, saved } = JSON.parse(p)); draw() } },
    Save() { front(0); saved = true; draw() },
    'New Tab'() { front(0); remember(); if (tabs.length > 3) tabs.shift(); tabs.push({ name: `Page ${++id}`, items: [] }); tab = tabs.length - 1; draw('tab') },
    'Close Tab'() { front(0); remember(); tabs.splice(tab, 1); if (!tabs.length) tabs.push({ name: `Page ${++id}`, items: [] }); tab = tabs.length - 1; draw() },
    Find() {
      front(0)
      const n = items().length
      $('find').textContent = n === 1 ? '1 sticker found' : `${n} stickers found`
      show($('find'), 1800)
      paper.querySelectorAll('.stick').forEach((el, i) => { el.style.animation = 'none'; setTimeout(() => { el.style.animation = ''; el.classList.add('hit') }, 40 + i * 70) })
    },
    Search() { show($('spot'), 1800) },
    'Switch App'() { front(1 - app) },
    Screenshot() {
      $('flash').classList.remove('on'); $('shot').classList.remove('on'); void mac.offsetWidth
      $('flash').classList.add('on'); show($('shot'), 2600)
    },
    Play() { playing = !playing; mac.classList.toggle('playing', playing); $('songstate').textContent = playing ? 'Playing' : 'Paused'; sound() },
    Mute() { muted = !muted; setIcon($('spk'), muted ? 'mute' : 'volume'); $('keys').querySelector('[data-k=Mute]').classList.toggle('muted', muted); sound() },
  }
  draw()
  return actions
})()

const c = isApple ? '⌘' : 'Ctrl'
const pad = [
  ['Copy', 'copy', 'blue', 'tactile', [c, 'C']], ['Paste', 'paste', 'blue', 'tactile', [c, 'V']],
  ['Undo', 'undo', 'gold', 'bubble', [c, 'Z']], ['Save', 'save', 'green', 'thock', [c, 'S']],
  ['New Tab', 'newtab', 'green', 'tactile', [c, 'T']], ['Close Tab', 'close', 'red', 'clicky', [c, 'W']],
  ['Find', 'find', 'violet', 'glass', [c, 'F']], ['Search', 'search', 'violet', 'glass', isApple ? ['⌘', 'Space'] : ['Search']],
  ['Switch App', 'switch', 'orange', 'tactile', [isApple ? '⌘' : 'Alt', 'Tab']], ['Screenshot', 'shot', 'pink', 'clicky', ['Screenshot']],
  ['Play', 'play', 'pink', 'thock', ['Play/Pause']], ['Mute', 'mute', 'red', 'clicky', ['Mute']],
]
for (const [name, symbol, tint, feel, keys] of pad) {
  const el = document.createElement('button')
  el.type = 'button'; el.className = 'key'; el.dataset.k = name
  paint(el, tint)
  el.innerHTML = `<span class="cap">${icon(symbol)}<span>${name}</span>${name === 'Mute' ? `<i class="badge">${icon('mute')}</i>` : ''}</span>`
  pressable(el, feel, tints[tint][0], 0.9)
  el.onclick = () => {
    Desk[name]()
    $('sent').innerHTML = `<span>${name}</span>${keys.map(k => `<kbd>${k}</kbd>`).join('')}`
  }
  $('keys').append(el)
}

// MARK: Feels
// Each key shows the beats it plays, press then release, as [place, strength] from the app's own patterns.
for (const [name, blurb, tint, beats] of [
  ['Tactile', 'A firm bump, soft landing', 'gold', [[0, .9], [1.6, .35], [6, .45]]],
  ['Clicky', 'Sharp double click, snappy return', 'red', [[0, .7], [1, 1], [6, .65]]],
  ['Thock', 'Deep and weighty with a low tail', 'blue', [[0, 1], [1, .7], [2, .5], [3, .28], [6, .5]]],
  ['Glass', 'Tiny, crisp, precise', 'green', [[0, .55], [6, .3]]],
  ['Bubble', 'Soft swell that pops on release', 'pink', [[0, .2], [1, .35], [2, .65], [6, .7], [7, .25]]],
]) {
  const el = document.createElement('button')
  el.type = 'button'; el.className = 'key'
  paint(el, tint)
  el.innerHTML = `<span class="cap"><svg class="wave" viewBox="0 0 120 70" aria-hidden="true">${beats.map(([x, v]) =>
    `<path d="M${8 + x * 14} ${35 - v * 30}V${35 + v * 30}"/>`).join('')}</svg><b>${name}</b><span>${blurb}</span></span>`
  pressable(el, name.toLowerCase(), tints[tint][0], name === 'Thock' ? 1.8 : name === 'Glass' ? 0.7 : 1.2)
  $('feels').append(el)
}

/// Pills that work as one radio group, with the arrow keys too.
function radios(group, change) {
  const all = [...group.querySelectorAll('button')]
  const pick = el => { all.forEach(b => { b.setAttribute('aria-checked', b === el); b.tabIndex = b === el ? 0 : -1 }); change(el) }
  all.forEach((b, i) => {
    b.tabIndex = i ? -1 : 0
    b.onclick = () => pick(b)
    b.onkeydown = e => {
      const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]
      if (step) { e.preventDefault(); const next = all[(i + step + all.length) % all.length]; next.focus(); pick(next) }
    }
  })
  return name => pick(all.find(b => b.dataset.pose === name))
}

// MARK: Dial
{
  const knob = $('knob'), ticks = []
  let mode = 'Volume', angle = 0, spin = 0, held = false, last = 0
  for (let i = 0; i < 60; i++) {
    const a = (i / 60) * Math.PI * 2 - Math.PI / 2, line = document.createElementNS('http://www.w3.org/2000/svg', 'line')
    for (const [k, v] of Object.entries({ x1: Math.cos(a) * 168, y1: Math.sin(a) * 168, x2: Math.cos(a) * 186, y2: Math.sin(a) * 186 })) line.setAttribute(k, v)
    $('ticks').append(line); ticks.push(line)
  }
  const level = () => mode === 'Volume' ? state.volume : mode === 'Zoom' ? (state.zoom - 0.6) / 1.4 : ((state.scroll / (Math.PI * 4)) % 1 + 1) % 1
  function show() {
    const n = Math.round(level() * 100)
    $('mark').style.rotate = angle + 'rad'
    ticks.forEach((l, i) => l.classList.toggle('on', i / 60 < level()))
    knob.setAttribute('aria-valuenow', n)
    knob.setAttribute('aria-valuetext', n + '%')
    Sea.wake()
  }
  function turn(by) {
    angle += by
    if (mode === 'Volume') state.volume = clamp(state.volume + by / (Math.PI * 2), 0, 1)
    else if (mode === 'Zoom') state.zoom = clamp(state.zoom + by * 0.22, 0.6, 2)
    else state.scroll += by * 2
    show()
  }
  const at = e => { const r = knob.getBoundingClientRect(); return Math.atan2(e.clientY - r.top - r.height / 2, e.clientX - r.left - r.width / 2) }
  knob.onpointerdown = e => { knob.setPointerCapture(e.pointerId); held = true; spin = 0; last = at(e); knob.classList.add('down') }
  knob.onpointermove = e => {
    if (!held) return
    const now = at(e), by = Math.atan2(Math.sin(now - last), Math.cos(now - last))
    last = now
    spin = spin * 0.6 + by * 0.4
    turn(by)
  }
  knob.onpointerup = knob.onpointercancel = () => { held = false; knob.classList.remove('down') }
  knob.onkeydown = e => {
    const by = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[e.key]
    if (by) { e.preventDefault(); turn(by * 0.3) }
  }
  // Holding still before letting go stops the spin.
  Sea.before.push(() => { spin *= held ? 0.8 : 0.95; if (!held && Math.abs(spin) > 0.002) turn(spin) })
  radios(document.querySelector('.dialbox .pills'), el => {
    mode = el.dataset.mode; spin = 0
    setIcon($('knobicon'), mode.toLowerCase()); $('knobname').textContent = mode
    knob.setAttribute('aria-label', mode)
    show()
  })
  angle = state.volume * Math.PI * 2
  show()
}

// MARK: Trackpad
{
  const surface = $('surface'), cursor = $('cursor'), section = $('track')
  // Within the section, so the pointer scrolls with it.
  let drawn = ''
  let x = innerWidth * 0.06, y = section.offsetHeight * 0.84, vx = 0, vy = 0, held = false, last, visible = false
  new IntersectionObserver(e => {
    visible = e[0].isIntersecting
    cursor.classList.toggle('on', visible)
    if (!visible) state.ball = null
    // A first flick, to show what it does.
    if (visible && !surface.classList.contains('used') && !still.matches) { vx = innerWidth * 1.15; vy = innerHeight * 0.1 }
  }, { threshold: 0.55 }).observe(section)
  const move = (dx, dy) => {
    x += dx; y += dy
    if (x < 10 || x > innerWidth - 40) { vx *= -0.6; x = clamp(x, 10, innerWidth - 40) }
    const bottom = section.offsetHeight - 50
    if (y < 10 || y > bottom) { vy *= -0.6; y = clamp(y, 10, bottom) }
  }
  const finger = e => {
    const r = surface.getBoundingClientRect()
    surface.style.setProperty('--x', e.clientX - r.left + 'px'); surface.style.setProperty('--y', e.clientY - r.top + 'px')
  }
  surface.onpointerdown = e => { surface.setPointerCapture(e.pointerId); held = true; vx = vy = 0; last = e; finger(e); surface.classList.add('down', 'used') }
  surface.onpointermove = e => {
    if (!held) return
    const dt = Math.max(e.timeStamp - last.timeStamp, 1) / 1000, dx = (e.clientX - last.clientX) * 2, dy = (e.clientY - last.clientY) * 2
    vx = vx * 0.6 + dx / dt * 0.4; vy = vy * 0.6 + dy / dt * 0.4
    last = e; finger(e); move(dx, dy); Sea.wake()
  }
  surface.onpointerup = surface.onpointercancel = e => {
    held = false; surface.classList.remove('down')
    if (e.timeStamp - last.timeStamp > 80) vx = vy = 0
  }
  Sea.before.push(dt => {
    if (!visible) return
    if (!held && Math.hypot(vx, vy) > 8) {
      const keep = Math.pow(0.12, dt)
      vx *= keep; vy *= keep
      move(vx * dt, vy * dt)
      Sea.wake()
    }
    state.ball = { x, y: y + section.getBoundingClientRect().top }
    const spot = `translate3d(${x}px, ${y}px, 0)`
    if (spot !== drawn) cursor.style.transform = drawn = spot
  })
}

// MARK: Duo
{
  const stage = $('stage')
  let target = 0
  const pose = radios(document.querySelector('#duo .pills'), el => {
    stage.dataset.pose = el.dataset.pose
    Duo.pose(el.dataset.pose)
    target = el.dataset.pose === 'open' ? 0 : 1
    if (target) state.foldAcross = el.dataset.pose === 'book'
    Sea.wake()
  })
  Sea.before.push(dt => {
    if (Math.abs(target - state.fold) < 0.002) return
    state.fold += (target - state.fold) * Math.min(dt * 14, 1)
    Sea.wake()
  })
  new IntersectionObserver((e, watch) => {
    if (e[0].isIntersecting) { watch.disconnect(); setTimeout(() => { if (stage.dataset.pose === 'open') pose('book') }, 150) }
  }, { threshold: 0.6 }).observe(stage)
}

// MARK: Pairing code
function newCode() {
  state.code = String(100000 + (crypto.getRandomValues(new Uint32Array(1))[0] % 900000))
  $('digits').setAttribute('aria-label', 'Pairing code ' + [...state.code].join(' '))
  if (Sea.flat) $('digits').textContent = state.code.slice(0, 3) + ' ' + state.code.slice(3)
  Sea.layCode(); Sea.wake()
}
$('newcode').onclick = newCode
newCode()

// MARK: This computer's download first
const os = /Win/.test(navigator.platform) ? 'win' : /Mac|iPhone|iPad/.test(navigator.platform) ? 'mac' : 'linux'
document.querySelector(`[data-os=${os}]`).classList.add('mine')

Sea.start()
