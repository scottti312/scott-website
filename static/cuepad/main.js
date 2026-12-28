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
  send: '<path d="M7.500 20V5M3.500 9l4-4 4 4M16.500 4v15M12.500 15l4 4 4-4"/>',
  share: '<path d="M12 15V3M8 7l4-4 4 4M5 12v6a3 3 0 0 0 3 3h8a3 3 0 0 0 3-3v-6"/>',
}
Object.assign(icons, {
  bigger: '<rect x="3" y="3" width="18" height="18" rx="5"/><path d="M12 8v8M8 12h8"/>', smaller: '<rect x="6" y="6" width="12" height="12" rx="4"/><path d="M10 12h4"/>',
  all: '<path d="M3 7V6a3 3 0 0 1 3-3h1M17 3h1a3 3 0 0 1 3 3v1M21 17v1a3 3 0 0 1-3 3h-1M7 21H6a3 3 0 0 1-3-3v-1"/><rect x="8" y="8" width="8" height="8" rx="2.500"/>',
  prev: '<path d="M20 5v14l-9-7zM11 5v14l-8-7z"/>', next: '<path d="M4 5v14l9-7zM13 5v14l8-7z"/>',
  quieter: '<path d="M4 9.500v5h3.500L12 19V5L7.500 9.500zM16 12h5"/>', louder: '<path d="M4 9.500v5h3.500L12 19V5L7.500 9.500zM16 12h6M19 9v6"/>',
  mic: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>', micoff: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3M3 3l18 18"/>',
  camera: '<rect x="2" y="6" width="13" height="12" rx="3"/><path d="m15 11 6-4v10l-6-4"/>',
  hand: '<path d="M7 12V6.500a1.500 1.500 0 0 1 3 0V11 4.500a1.500 1.500 0 0 1 3 0V11 5.500a1.500 1.500 0 0 1 3 0V12 8.500a1.500 1.500 0 0 1 3 0V14a7 7 0 0 1-7 7c-3 0-4.500-1.500-6-4l-2.500-4a1.500 1.500 0 0 1 2.500-1.500z"/>',
  screen: '<rect x="2" y="4" width="20" height="13" rx="3"/><path d="M8 21h8M12 13.500V8m-2.500 2.200L12 7.700l2.500 2.500"/>',
  chat: '<path d="M4 5h16v11h-9l-4 4v-4H4z"/>', leave: '<path d="M3 13c5-5 13-5 18 0l-2 3.500-4-1.500v-2.500a10 10 0 0 0-6 0V15l-4 1.500z"/>',
  sticker: '<path d="M4 20 20 4M12.500 4H20v7.500"/>', note: '<circle cx="7" cy="18" r="3"/><circle cx="18" cy="16" r="3"/><path d="M10 18V6l11-2v12"/>',
})
Object.assign(icons, {
  moon: '<path d="M20 14.500A8.500 8.500 0 0 1 9.500 4a8.500 8.500 0 1 0 10.500 10.500z"/>',
  sun: '<circle cx="12" cy="12" r="4.500"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.500 1.500M17.500 17.500 19 19M5 19l1.500-1.500M17.500 6.500 19 5"/>',
})
icons.sound = icons.volume
const icon = name => `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true">${icons[name]}</svg>`
const setIcon = (el, name) => { el.innerHTML = icon(name) }
document.querySelectorAll('[data-i]').forEach(el => setIcon(el, el.dataset.i))

// MARK: Light and dark. Follows the computer until the button is pressed.
{
  const root = document.documentElement, button = $('theme'), night = matchMedia('(prefers-color-scheme: dark)')
  let chosen = false, turns = 0
  try { chosen = !!localStorage.getItem('theme') } catch {}
  const wear = name => {
    root.dataset.theme = name
    const dark = name === 'dark'
    button.setAttribute('aria-pressed', dark)
    setIcon(button.firstElementChild, dark ? 'sun' : 'moon')
    Sea.dress(dark)
    dispatchEvent(new Event('themechange'))
  }
  /// The new theme grows out of the button in the shape of a key, and a wave runs through the field with it.
  function change(name) {
    const r = button.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2
    button.classList.remove('turned'); button.offsetWidth; button.classList.add('turned')
    if (!document.startViewTransition || Sea.still.matches) { wear(name); Sea.ripple(x, y, 1.6); return }
    const turn = ++turns, w = root.clientWidth, h = innerHeight
    root.classList.add('switching')
    const transition = document.startViewTransition(() => wear(name))
    transition.ready.then(() => {
      // A square with round corners has to be a quarter bigger than the furthest edge to cover it.
      const shape = half => `inset(${y - half}px ${w - x - half}px ${h - y - half}px ${x - half}px round ${half * 0.6}px)`
      const far = Math.max(x, w - x, y, h - y) * 1.25
      root.animate({ clipPath: [shape(0), shape(far)] }, { duration: 750, easing: 'cubic-bezier(.65, 0, .25, 1)', fill: 'both', pseudoElement: '::view-transition-new(root)' })
      Sea.ripple(x, y, 1.8)
    }, () => {})
    transition.finished.finally(() => { if (turn === turns) root.classList.remove('switching') })
  }
  button.onclick = () => {
    const name = root.dataset.theme === 'dark' ? 'light' : 'dark'
    chosen = true
    try { localStorage.setItem('theme', name) } catch {}
    change(name)
  }
  night.addEventListener('change', () => { if (!chosen) change(night.matches ? 'dark' : 'light') })
  wear(root.dataset.theme)
}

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
    // As loud as the app's knock at the 60% it starts on. Squared, as ears hear it.
    gain.gain.value = (up ? 0.12 : 0.34) * (Tune.volume / 0.6) ** 2
    source.connect(gain).connect(context.destination)
    source.start()
  }
  const output = () => { context ??= new (window.AudioContext || window.webkitAudioContext)(); context.resume(); return context }
  return { play, output, get on() { return on }, set(value) {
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
      Sea.wake()
    }, i ? 450 : 1150)
  }, { threshold: 0.4 }).observe(big.el)
})
/// The field only needs drawing again if the pointer is on it, or just left.
const nudge = () => { pointer.moved = true; Sea.ask() }
addEventListener('pointermove', e => {
  const was = pointer.on, over = e.target.closest?.('.key, .big, .dialbox, .surface, .mac, .pad, .stage, .pills')
  pointer.on = e.pointerType === 'mouse' && !over
  pointer.x = e.clientX; pointer.y = e.clientY
  if (was || pointer.on) nudge()
})
document.documentElement.addEventListener('pointerleave', () => { pointer.on = false; nudge() })
addEventListener('pointerdown', e => {
  if (e.pointerType !== 'mouse' || e.button || e.target.closest('a, button, .dialbox, .surface, .mac, .pad, .stage, h1, h2, p, dl')) return
  pointer.down = true
  nudge()
  Sound.play('thock')
  Sea.ripple(e.clientX, e.clientY, 1)
})
addEventListener('pointerup', () => { if (!pointer.down) return; Sound.play('thock', true); pointer.down = false; nudge() })

// MARK: Key colours
const tints = {
  blue: ['#4C93FF', '#1F5CBD', '#0D1C33'], gold: ['#F9C64E', '#B98112', '#332400'], green: ['#4CCB9A', '#1C8A62', '#0A2A1E'],
  red: ['#FB6C7A', '#B32E3E', '#33090F'], violet: ['#9479FF', '#5437C9', '#170E38'], orange: ['#FA8A54', '#B34F1D', '#331304'], pink: ['#F083BB', '#AB3E79', '#330D22'],
}
const paint = (el, name) => { const [t, s, k] = tints[name]; el.style.cssText = `--t:${t};--s:${s};--k:${k}` }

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

// MARK: Smart page
// The app's own keys for each, from AppKeys.swift: the first six.
{
  Object.assign(icons, {
    pause: '<path d="M8 5v14M16 5v14"/>', playpause: '<path d="M4 5v14l9-7zM17 5v14M21 5v14"/>', heart: '<path d="M12 20C5 15.500 3 12 3 8.800A4.600 4.600 0 0 1 12 7a4.600 4.600 0 0 1 9 1.800C21 12 19 15.500 12 20z"/>',
    shuffle: '<path d="M3 7h3c5 0 6 10 12 10h3M3 17h3c2 0 3-1.500 4-3M14 10c1-1.700 2-3 4-3h3M18 4l3 3-3 3M18 14l3 3-3 3"/>', repeat: '<path d="M4 12V10a3 3 0 0 1 3-3h13M17 4l3 3-3 3M20 12v2a3 3 0 0 1-3 3H4M7 20l-3-3 3-3"/>',
    brush: '<path d="m20 4-9 9M11 13c-4-1-4 3-4 4s-1 2-3 2c3 3 10 1 9-4z"/>', eraser: '<path d="m9 20-5-5 11-11 6 6-10 10zM9 20h12M8 11l6 6"/>',
    less: '<circle cx="12" cy="12" r="9"/><path d="M8 12h8"/>', more: '<circle cx="12" cy="12" r="9"/><path d="M8 12h8M12 8v8"/>', swap: '<path d="M4 8h15M15 4l4 4-4 4M20 16H5M9 12l-4 4 4 4"/>',
    link: '<path d="M10 14a4 4 0 0 0 6 0l3-3a4.200 4.200 0 0 0-6-6l-1 1M14 10a4 4 0 0 0-6 0l-3 3a4.200 4.200 0 0 0 6 6l1-1"/>', reader: '<circle cx="6.500" cy="15" r="3.500"/><circle cx="17.500" cy="15" r="3.500"/><path d="M10 15h4M3 15l2-9h2M21 15l-2-9h-2"/>',
    popout: '<path d="M10 5H6a3 3 0 0 0-3 3v10a3 3 0 0 0 3 3h10a3 3 0 0 0 3-3v-4M14 3h7v7M21 3l-9 9"/>',
  })
  const apps = {
    spotify: ['Music', 'green', [['Play', 'playpause', 'pink'], ['Previous', 'prev', 'violet'], ['Next', 'next', 'violet'], ['Like', 'heart', 'green'], ['Shuffle', 'shuffle', 'cyan'], ['Repeat', 'repeat', 'cyan']]],
    photoshop: ['Photo Editor', 'blue', [['Brush', 'brush', 'cyan'], ['Eraser', 'eraser', 'pink'], ['Smaller', 'less', 'gold'], ['Bigger', 'more', 'gold'], ['Swap Colors', 'swap', 'orange'], ['Undo', 'undo', 'gold']]],
    chrome: ['Browser', 'gold', [['Copy Link', 'link', 'cyan'], ['Duplicate Tab', 'switch', 'pink'], ['Reopen Tab', 'undo', 'gold'], ['Search Tabs', 'search', 'violet'], ['Mute Site', 'mute', 'red'], ['Tab to Window', 'popout', 'blue']]],
    zoom: ['Video Call', 'violet', [['Mute', 'micoff', 'red'], ['Camera', 'camera', 'blue'], ['Raise Hand', 'hand', 'gold'], ['Share Screen', 'screen', 'green'], ['Pause Share', 'pause', 'orange'], ['Chat', 'chat', 'cyan']]],
  }
  const art = { spotify: [40, 70, 55, 90, 65, 100, 50, 75, 35], photoshop: 2, chrome: 4, zoom: 4 }
  const section = $('smart'), win = $('smartwin'), group = $('smartapps'), pad = $('smartkeys')
  const colours = name => name === 'cyan' ? ['#45C9E3', '#1787A0', '#04323D'] : tints[name]
  const keys = Array.from({ length: 6 }, (_, i) => {
    const el = document.createElement('button')
    el.type = 'button'; el.className = 'key'
    el.innerHTML = '<span class="cap"></span>'
    pressable(el, 'tactile')
    pad.append(el)
    return el
  })
  /// Keys change their faces where they are, as in the app.
  function wearApp(id) {
    const [name, tint, faces] = apps[id], [on, , ink] = colours(tint)
    keys.forEach((el, i) => {
      const [title, symbol, colour] = faces[i], [t, s, k] = colours(colour), cap = el.firstChild
      el.style.cssText = `--t:${t};--s:${s};--k:${k}`
      cap.innerHTML = icon(symbol) + `<span>${title}</span>`
    })
    win.style.cssText = `--on:${on};--on-ink:${ink}`
    win.innerHTML = `<header><s></s>${name}</header><div class="art-${id}">${Array.from({ length: art[id].length ?? art[id] }, (_, i) => `<b style="--h:${art[id][i]}%"></b>`).join('')}</div>`
  }
  let current = 'spotify', timer, chosen = false
  /// Plays the little bounce and sends a wave from the pad.
  function arrive() {
    for (const el of [win, ...keys.map(k => k.firstChild)]) { el.classList.remove('new'); el.offsetWidth; el.classList.add('new') }
    const r = pad.getBoundingClientRect()
    Sea.ripple(r.left + r.width / 2, r.top + r.height / 2, 1.3)
  }
  for (const [id, [name, tint]] of Object.entries(apps)) {
    const el = document.createElement('button')
    el.type = 'button'; el.textContent = name; el.dataset.pose = id
    el.setAttribute('role', 'radio'); el.setAttribute('aria-checked', id === current)
    el.style.setProperty('--on', colours(tint)[0])
    group.append(el)
  }
  const pick = radios(group, el => {
    // A click, rather than the next app taking its turn.
    if (el.dataset.pose === current) return
    current = el.dataset.pose
    wearApp(current); arrive()
  })
  wearApp(current)
  const stop = () => { chosen = true; clearInterval(timer) }
  for (const type of ['pointerdown', 'keydown']) section.querySelector('.smart').addEventListener(type, stop)
  // Until someone takes over, the apps take turns, to show what it does.
  new IntersectionObserver(([e]) => {
    clearInterval(timer)
    if (!e.isIntersecting || chosen || still.matches) return
    const ids = Object.keys(apps)
    timer = setInterval(() => { if (!document.hidden) pick(ids[(ids.indexOf(current) + 1) % ids.length]) }, 2400)
  }, { threshold: 0.4 }).observe(section.querySelector('.smart'))
}

// MARK: Dial
/// Like the app's: 72 ticks, 5 degrees apart. Volume and zoom go from one stop to the other over 300 degrees, with the ticks lit up
/// to the pointer. Scrolling goes round for ever, with only the ticks near the pointer lit.
{
  const section = $('dial'), knob = $('knob'), mark = knob.querySelector('.mark'), group = section.querySelector('.pills')
  const REACH = 150, ticks = []
  const modes = {
    Volume: { get: () => Tune.volume, set: v => Tune.set(v), says: () => Math.round(Tune.volume * 100) + '%' },
    Scroll: {},
    Zoom: { get: () => (state.zoom - 0.6) / 1.4, set: v => { state.zoom = 0.6 + v * 1.4 }, says: () => Math.round(state.zoom * 100) + '%' },
  }
  let name = 'Volume', mode = modes.Volume, angle = 0, spin = 0, held = false, last = 0, used = false
  for (let i = 0; i < 72; i++) {
    const line = document.createElementNS('http://www.w3.org/2000/svg', 'line')
    for (const [k, v] of Object.entries({ y1: -174, y2: -192, transform: `rotate(${i * 5})` })) line.setAttribute(k, v)
    knob.querySelector('svg').append(line); ticks.push(line)
  }
  const around = a => ((a + 180) % 360 + 360) % 360 - 180
  function show() {
    mark.style.rotate = angle + 'deg'
    ticks.forEach((line, i) => {
      const place = around(i * 5)
      const o = mode.get ? Math.abs(place) > REACH ? 0 : place <= angle + 0.5 && angle > 0.5 - REACH ? 1 : 0.2
        : 0.2 + 0.8 * Math.max(0, 1 - Math.abs(around(place - angle)) / 40)
      line.style.setProperty('--o', o.toFixed(2))
    })
    const says = mode.says?.() ?? '', n = Math.round((mode.get ? mode.get() : (around(angle) + 180) / 360) * 100)
    $('knobvalue').textContent = says
    knob.setAttribute('aria-label', name)
    knob.setAttribute('aria-valuenow', n)
    knob.setAttribute('aria-valuetext', says || name)
    Sea.wake()
  }
  /// Turns it by so many degrees.
  function turn(by) {
    used = true
    mark.classList.remove('glide')
    if (mode.get) {
      const to = clamp(angle + by, -REACH, REACH)
      if (to !== angle + by) spin = 0
      angle = to
      mode.set((angle / REACH + 1) / 2)
    } else { angle += by; state.scroll += by * Math.PI / 90 }
    show()
  }
  const point = () => { if (mode.get) angle = (mode.get() * 2 - 1) * REACH }
  const at = e => { const r = knob.getBoundingClientRect(); return Math.atan2(e.clientY - r.top - r.height / 2, e.clientX - r.left - r.width / 2) * 180 / Math.PI }
  knob.onpointerdown = e => { if (e.button) return; knob.setPointerCapture(e.pointerId); held = used = true; spin = 0; last = at(e); knob.classList.add('down') }
  knob.onpointermove = e => {
    if (!held) return
    const now = at(e), by = around(now - last)
    last = now
    spin = spin * 0.6 + by * 0.4
    turn(by)
  }
  knob.onpointerup = knob.onpointercancel = () => { held = false; knob.classList.remove('down'); Sea.wake() }
  knob.onkeydown = e => {
    const by = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[e.key]
    if (by) { e.preventDefault(); spin = 0; turn(by * 15) }
  }
  // Holding still before letting go stops the spin.
  Sea.before.push(dt => {
    // `spin` is for a 60th of a second, whatever the screen's own pace.
    const frames = dt * 60
    spin *= (held ? 0.8 : 0.95) ** frames
    if (!held && Math.abs(spin) > 0.12) turn(spin * frames)
  })

  const blob = document.createElement('span')
  blob.className = 'blob'
  group.prepend(blob)
  const settle = () => { const on = group.querySelector('[aria-checked=true]'); blob.style.left = on.offsetLeft + 'px'; blob.style.width = on.offsetWidth + 'px' }
  new ResizeObserver(settle).observe(group)
  radios(group, el => {
    used = true
    name = section.dataset.mode = state.mode = el.dataset.mode; mode = modes[name]; spin = 0
    setIcon($('knobicon'), name.toLowerCase()); $('knobname').textContent = name
    // The short way round, from wherever scrolling left it.
    angle = around(angle); mark.classList.remove('glide'); mark.style.rotate = angle + 'deg'; mark.offsetWidth
    mark.classList.add('glide')
    point(); settle(); show()
  })
  // demo.js, which has the volume, comes after this, and says when it changes.
  addEventListener('loudness', () => { if (name === 'Volume') { point(); show() } })
  angle = (state.volume * 2 - 1) * REACH; mark.style.rotate = angle + 'deg'
  addEventListener('DOMContentLoaded', () => { point(); show() })

  // The first time it is seen, it turns itself up.
  new IntersectionObserver((entries, watch) => {
    if (!entries[0].isIntersecting) return
    watch.disconnect()
    if (used || still.matches) return
    const start = performance.now(), to = state.volume
    Sea.before.push(function rise() {
      if (used) return
      const t = clamp((performance.now() - start) / 1100, 0, 1)
      state.volume = to * (1 - (1 - t) ** 3)
      if (t === 1) used = true
      point(); show()
    })
    Sea.wake()
  }, { threshold: 0.5 }).observe(knob)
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
    Sea.wake()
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
