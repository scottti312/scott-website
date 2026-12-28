// The demo's pretend computer, with real windows. pad.js is the pad that controls it.
// An action returns what to say and which key to ring next. Everything on the pad acts on the same few windows, so that anything
// can be mixed with anything.

const mod = isApple ? '⌘' : 'Ctrl', shift = isApple ? '⇧' : 'Shift', zoomKey = (mac, pc) => isApple ? mac : ['Alt', pc]
const wait = ms => new Promise(done => setTimeout(done, ms))
const make = (tag, className, html = '') => { const el = document.createElement(tag); el.className = className; el.innerHTML = html; if (tag === 'button') el.type = 'button'; return el }

Object.assign(icons, {
  write: '<path d="M4 20l1.200-5L16 4.200a2.500 2.500 0 0 1 3.800 3.800L9 18.800z"/>',
  globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c-5 5-5 13 0 18M12 3c5 5 5 13 0 18"/>',
  film: '<rect x="3" y="4" width="18" height="16" rx="3"/><path d="M8 4v16M16 4v16M3 12h5M16 12h5"/>',
  rocket: '<path d="M13 2 5 13.500h6L10 22l9-12h-6.500z"/>',
  desk: '<rect x="3" y="4" width="18" height="13" rx="3"/><path d="M8 21h8M12 17v4"/>',
  bold: '<path d="M7 4h6a4 4 0 0 1 0 8H7zM7 12h7a4 4 0 0 1 0 8H7z"/>',
  tabs: '<rect x="3" y="8" width="18" height="12" rx="3"/><path d="M6 4h12"/>',
  duck: '<path d="M4 13c4 1 6-1 6-4a4 4 0 0 1 8 0c0 1.500-.5 2-.5 3.500 2.500 3 0 7.500-5 7.500-5 0-8.500-2.500-8.500-7zM18 9h3.500"/>',
  keys: '<rect x="3" y="3" width="7.500" height="7.500" rx="2.400"/><rect x="13.500" y="3" width="7.500" height="7.500" rx="2.400"/><rect x="3" y="13.500" width="7.500" height="7.500" rx="2.400"/><rect x="13.500" y="13.500" width="7.500" height="7.500" rx="2.400"/>',
  dial: '<circle cx="12" cy="12" r="8.500"/><path d="M12 4v5"/>',
  track: '<rect x="3" y="4" width="18" height="16" rx="4"/><path d="M12 14.500v5M3 14.500h18"/>',
  send: '<path d="M8 20V5M3.500 9.500 8 5l4.500 4.500M16 4v15M11.500 14.500 16 19l4.500-4.500"/>',
  photo: '<rect x="3" y="4" width="18" height="16" rx="4"/><path d="m4 17 5-5 4 4 3-3 4 4"/><path d="M15.500 8.500h0"/>',
  file: '<path d="M6 3h8l5 5v10a3 3 0 0 1-3 3H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2zM8 13h7M8 17h5"/>',
  heart: '<path d="M12 20C5 15.500 3 12 3 9a4.500 4.500 0 0 1 9-1.500A4.500 4.500 0 0 1 21 9c0 3-2 6.500-9 11z"/>',
  split: '<rect x="3" y="4" width="18" height="16" rx="4"/><path d="M12 4v16"/>',
})

/// Three little tunes on plucked strings, worked out like the key sounds: a burst of noise going round a damped string.
const Tune = (() => {
  const songs = [
    { name: 'Key of C', color: '#F083BB', step: .21, root: 261.63, notes: [0, null, 4, 7, 12, null, 7, 4, 9, null, 7, 4, 2, null, 4, null], bass: [-12, null, null, null, -5, null, null, null, -3, null, null, null, -5, null, null, null] },
    { name: 'Cupid’s Shuffle Key', color: '#FFC93C', step: .17, root: 220, notes: [0, 3, 7, null, 10, 7, 12, null, 10, 7, 5, 3, 5, null, 3, null], bass: [-12, null, null, -12, null, null, -5, null, -7, null, null, -7, null, null, -5, null] },
    { name: 'Return Waltz', color: '#4CCB9A', step: .24, root: 293.66, notes: [7, null, 4, 9, null, 4, 11, null, 7, 12, 11, 7], bass: [-12, null, null, -7, null, null, -5, null, null, -12, null, null] },
  ]
  const strings = {}
  let changed = () => {}, index = 0, playing = false, muted = false, volume = 0.6, gain, timer, step = 0, due = 0
  function pluck(frequency, at, strength) {
    const context = Sound.output(), rate = context.sampleRate, period = Math.round(rate / frequency - 0.5)
    const buffer = strings[period] ??= (() => {
      const made = context.createBuffer(1, rate * 1.5 | 0, rate), data = made.getChannelData(0)
      let soft = 0, peak = 0
      // Softened noise is a fingertip; raw noise would be a harsh pick.
      for (let i = 0; i < period; i++) data[i] = soft += 0.35 * (Math.random() * 2 - 1 - soft)
      for (let i = period + 1; i < data.length; i++) data[i] = 0.497 * (data[i - period] + data[i - period - 1])
      for (const v of data) peak = Math.max(peak, Math.abs(v))
      for (let i = 0; i < data.length; i++) data[i] *= Math.min(1, (data.length - i) / 2000) / peak
      return made
    })()
    const source = context.createBufferSource(), level = context.createGain()
    source.buffer = buffer; source.playbackRate.value = frequency * (period + 0.5) / rate
    level.gain.value = strength
    source.connect(level).connect(gain)
    source.start(at)
  }
  function level() {
    const loud = Sound.on && !muted ? volume : 0
    if (gain) gain.gain.setTargetAtTime(loud * loud * 0.28, gain.context.currentTime, 0.03)
    state.music = playing && !muted ? volume : 0
    Sea.wake()
  }
  function ahead() {
    const context = Sound.output(), song = songs[index]
    // After a pause of the timers, carry on from now rather than rushing to catch up.
    if (due < context.currentTime) due = context.currentTime + 0.05
    while (due < context.currentTime + 0.25) {
      const n = step % song.notes.length, note = song.notes[n], bass = song.bass[n]
      if (note !== null) pluck(song.root * 2 ** (note / 12), due, 0.7)
      if (bass !== null) {
        pluck(song.root * 2 ** (bass / 12), due, 0.9)
        setTimeout(() => {
          if (!playing || muted) return
          const r = document.querySelector('.disc').getBoundingClientRect()
          if (r.width) Sea.ripple(r.left + r.width / 2, r.top + r.height / 2, 0.3 + volume * 0.5, song.color)
        }, (due - context.currentTime) * 1000)
      }
      step++; due += song.step
    }
  }
  function play(on) {
    playing = on
    clearInterval(timer)
    if (on) {
      const context = Sound.output()
      if (!gain) { gain = context.createGain(); gain.gain.value = 0; gain.connect(context.destination) }
      step = 0; due = 0
      timer = setInterval(ahead, 60)
      ahead()
    }
    level()
    show()
  }
  function show() {
    $('song').textContent = songs[index].name
    $('music').style.setProperty('--c', songs[index].color)
    $('music').classList.toggle('playing', playing)
    $('songstate').textContent = playing ? 'Playing' : 'Paused'
    $('level').style.width = (muted ? 0 : volume * 100) + '%'
    setIcon($('spk'), muted ? 'mute' : 'volume')
    document.querySelectorAll('.pad [data-mutes]').forEach(el => el.classList.toggle('muted', muted))
    changed()
  }
  return {
    level, show, play, get playing() { return playing }, get muted() { return muted }, get name() { return songs[index].name },
    get color() { return songs[index].color }, get volume() { return muted ? 0 : volume }, set changed(f) { changed = f },
    /// Any level, from the dial.
    set(to) { volume = clamp(to, 0, 1); muted = false; level(); show() },
    skip(by) { index = (index + by + songs.length) % songs.length; play(true) },
    mute() { muted = !muted; level(); show() },
    /// False at the end of the scale.
    turn(by) { const to = clamp(Math.round((volume + by) * 5) / 5, 0, 1), moved = to !== volume || muted; volume = to; muted = false; level(); show(); return moved },
  }
})()

const Music = {
  Previous() { Tune.skip(-1); return [`Back to ${Tune.name}.`, 'Louder'] },
  Play() { Tune.play(!Tune.playing); return Tune.playing ? [`Playing ${Tune.name}. Watch the keys.`, 'Next'] : ['Paused.', 'Play'] },
  Next() { Tune.skip(1); return [`Skipped to ${Tune.name}.`, 'Louder'] },
  Quieter() { return [Tune.turn(-0.2) ? 'Turned it down.' : 'That’s as quiet as it gets. Try Mute.', 'Mute'] },
  Mute() { Tune.mute(); return Tune.muted ? ['Muted. The key wears a badge until it’s back.', 'Mute'] : ['Sound’s back on.', Tune.playing ? 'Next' : 'Play'] },
  Louder() { return [Tune.turn(0.2) ? 'Turned it up.' : 'That’s as loud as it gets.', 'Mute'] },
}

const Call = (() => {
  const box = $('call')
  box.innerHTML = [['Ada', '#FFC93C'], ['Kit', '#F083BB'], ['Bo', '#4CCB9A'], ['You', '#9479FF']].map(([name, color], i) =>
    `<div class="tile${i === 3 ? ' you' : ''}" style="--c:${color}"><div class="who"><s></s><s></s><u></u></div><em>${name}</em>${i === 3 ? `<i class="off">${icon('micoff')}</i><i class="up">${icon('hand')}</i>` : ''}<q></q></div>`).join('')
    + `<div class="slide"><b>The plan</b><s></s><s></s><s></s><s></s></div><div class="gone"><b>You left the call</b><span>Any call key hops back in</span></div>`
  const is = name => box.classList.contains(name), turn = name => box.classList.toggle(name), tiles = box.querySelectorAll('.tile')
  let timers = []
  const speak = (i, text, after) => timers.push(setTimeout(() => {
    const q = tiles[i].querySelector('q')
    q.textContent = text; q.classList.add('on')
    timers.push(setTimeout(() => q.classList.remove('on'), 2600))
  }, after))
  const quiet = () => { timers.forEach(clearTimeout); timers = []; tiles.forEach(t => t.querySelector('q').classList.remove('on')) }
  const actions = {
    Mute() { return turn('muted') ? ['Your microphone is off.', 'Mute'] : ['They can hear you again.', 'Raise Hand'] },
    Camera() { return turn('hidden') ? ['Your camera is off.', 'Camera'] : ['There you are!', 'Share Screen'] },
    'Raise Hand'() {
      quiet()
      if (!turn('hand')) return ['Hand down.', 'Share Screen']
      speak(0, 'Yes, go ahead!', 700)
      return ['Your hand is up.', 'On My Way']
    },
    'Share Screen'() {
      quiet()
      if (!turn('sharing')) return ['Stopped sharing.', 'Leave']
      speak(2, 'Ooh, nice!', 800)
      return ['Everyone can see your screen.', 'Share Screen']
    },
    'On My Way'() { quiet(); speak(3, 'On my way!', 0); speak(1, 'See you soon!', 1000); return ['One key can type a whole message.', 'Share Screen'] },
    Leave() { quiet(); box.className = 'app left'; return ['You left the call.', 'Leave'] },
  }
  // From an ended call, any key joins again and then does its job.
  return Object.fromEntries(Object.entries(actions).map(([name, act]) => [name, () => {
    if (!is('left')) return act()
    turn('left')
    return name === 'Leave' ? ['Back in the call.', 'Raise Hand'] : act()
  }]))
})()

/// What the pad can do to the computer. The pad fills in `hint`, `done` and `fronted`.
const Computer = { hint() {}, done() {}, fronted() {} }
{
  const desktop = $('desktop'), screen = desktop.parentElement
  // The pad's side of things.
  const hint = name => Computer.hint(name), done = id => Computer.done(id), followFront = () => Computer.fronted()

  // MARK: Windows
  const apps = {
    notes: { name: 'Notes', icon: 'write', tint: 'gold', at: [4, 5, 74, 86] },
    browser: { name: 'Browser', icon: 'globe', tint: 'green', at: [14, 9, 82, 86] },
    music: { name: 'Music', icon: 'note', tint: 'pink', at: [20, 14, 72, 74] },
    call: { name: 'Call', icon: 'camera', tint: 'violet', at: [7, 6, 86, 88] },
    film: { name: 'Film', icon: 'film', tint: 'red', at: [10, 8, 80, 82], loose: true },
    viewer: { name: 'Viewer', icon: 'photo', tint: 'blue', at: [24, 12, 56, 78], loose: true },
  }
  /// Open windows, the front one last.
  let stack = []
  const front = () => stack[stack.length - 1]
  for (const [id, app] of Object.entries(apps)) {
    app.win = make('div', 'win', `<div class="title"><button type="button" class="x" aria-label="Close ${app.name}"></button><b>${app.name}</b></div><div class="body"></div>`)
    app.win.hidden = true
    app.win.dataset.win = id
    app.body = app.win.querySelector('.body')
    app.body.append($(id))
    app.win.style.setProperty('--on', tints[app.tint][0])
    app.win.querySelector('.x').onclick = e => { e.stopPropagation(); close(id); say([], `Closed ${app.name}.`) }
    app.win.addEventListener('click', () => { if (front() !== id && stack.includes(id)) open(id) })
    desktop.append(app.win)
    if (app.loose) continue
    const button = make('button', '', icon(app.icon))
    button.setAttribute('aria-label', `Open ${app.name} on the computer`)
    button.dataset.open = id
    button.style.setProperty('--on', tints[app.tint][0])
    button.onclick = () => { halt(); open(id); say([], `${app.name} came to the front, and the pad followed.`) }
    $('apps').append(button)
  }
  const place = (id, [x, y, w, h]) => Object.assign(apps[id].win.style, { left: x + '%', top: y + '%', width: w + '%', height: h + '%' })
  function arrange() {
    stack.forEach((id, i) => { apps[id].win.style.zIndex = i + 1 })
    for (const [id, app] of Object.entries(apps)) { app.win.hidden = !stack.includes(id); app.win.classList.toggle('front', id === front()) }
    $('front').textContent = front() ? apps[front()].name : 'Desktop'
    for (const b of $('apps').children) b.classList.toggle('on', b.dataset.open === front())
  }
  /// Brings an app to the front. The pad goes to its page, as the app does for a linked one.
  function open(id, { at, follow = true } = {}) {
    desktop.classList.remove('bare')
    hideSearch()
    // Nothing should be left behind a full screen film.
    if (id !== 'film' && stack.includes('film')) { stack = stack.filter(i => i !== 'film'); apps.film.win.classList.remove('full') }
    if (at || !stack.includes(id)) place(id, at || apps[id].at)
    stack = [...stack.filter(i => i !== id), id]
    arrange()
    if (follow) followFront()
  }
  function close(id) {
    stack = stack.filter(i => i !== id)
    apps[id].win.classList.remove('full')
    arrange(); followFront()
  }

  // MARK: What's on the computer
  const Notes = (() => {
    const box = $('notes')
    let next = 4, past = [], future = [], clipboard = 'Something crunchy', live = null, typing = false
    let lines = [{ id: 1, t: 'Hi all! Dinner’s at mine on Friday, from eight.' }, { id: 2, t: 'Bring something crunchy.', s: true }, { id: 3, t: 'The dog is friendly. The cat is not.' }]
    const chosen = () => lines.filter(l => l.s), copyOf = () => JSON.stringify(lines)
    const remember = () => { past.push(copyOf()); if (past.length > 80) past.shift(); future = []; typing = false }
    const count = n => n === 1 ? 'a line' : `${n} lines`
    function draw(show) {
      box.innerHTML = '<h4>Friday dinner</h4>'
      for (const line of lines) {
        const el = make('p', (line.b ? 'bold ' : '') + (line.i ? 'italic ' : '') + (line.u ? 'lined ' : '') + (line.s ? 'sel' : ''))
        el.textContent = line.t
        el.dataset.tap = ''
        el.onclick = () => { finish(); lines.forEach(l => { l.s = l === line }); draw(); say([], 'Chose that line. Now try Bold or Copy.'); hint('Bold') }
        if (line === lines[lines.length - 1]) el.append(make('i', 'caret'))
        box.append(el)
      }
      if (show) box.scrollTop = box.scrollHeight
    }
    /// Completes what's being typed at once, so another key never waits for it.
    function finish() { if (live) { clearInterval(live.timer); live.line.t = live.text; live = null; draw(true) } }
    const room = () => lines.length < 24
    function write(text) {
      finish(); remember()
      lines.forEach(l => { l.s = false })
      const line = { id: next++, t: '' }
      lines.push(line)
      let n = 0
      live = { line, text, timer: setInterval(() => { line.t = [...text].slice(0, ++n).join(''); draw(true); if (line.t === text) finish() }, 24) }
    }
    draw()
    return {
      finish, write, set clipboard(t) { clipboard = t },
      Reply() { if (!room()) return full(); write('Can’t wait! I’ll bring the good crisps.'); return ['A whole reply from one key.', 'Undo'] },
      Copy() {
        finish()
        const list = chosen().length ? chosen() : lines.slice(-1)
        clipboard = list.map(l => l.t).join('\n')
        list.forEach(l => { l.s = true }); draw()
        box.querySelectorAll('.sel').forEach(el => el.animate([{ scale: 1 }, { scale: 1.03 }, { scale: 1 }], 260))
        return [`Copied ${count(list.length)}.`, 'Paste']
      },
      Paste() {
        finish()
        if (!room()) return full()
        remember()
        const added = clipboard.split('\n').slice(0, 8).map(t => ({ id: next++, t, s: true }))
        lines.forEach(l => { l.s = false }); lines.push(...added); draw(true)
        return [`Pasted ${count(added.length)}.`, 'Undo']
      },
      Bold: () => style('b', 'Bold.', 'Not so bold.', 'Italic'), Italic: () => style('i', 'Italic.', 'Upright again.', 'Underline'), Underline: () => style('u', 'Underlined.', 'No line.', 'Select All'),
      Save() { finish(); box.animate([{ opacity: .4 }, { opacity: 1 }], 350); return ['Saved.', 'Copy'] },
      'Select All'() { finish(); lines.forEach(l => { l.s = true }); draw(); return ['Chose everything.', 'Bold'] },
      Undo() {
        finish()
        if (!past.length) return ['Nothing to undo yet. Try Reply first.', 'Reply']
        future.push(copyOf()); lines = JSON.parse(past.pop()); typing = false; draw()
        return ['Took that back. Now hold the key to redo.', 'Undo']
      },
      Redo() {
        finish()
        if (!future.length) return ['Nothing to redo. Tap the key to undo something first.', 'Undo']
        past.push(copyOf()); lines = JSON.parse(future.pop()); draw()
        return ['Redone. One key, two actions.', 'Bold']
      },
      type(key) {
        finish()
        const fresh = !typing
        if (fresh) { remember(); typing = true }
        let last = lines[lines.length - 1]
        if (key === '⌫') {
          if (chosen().length) lines = lines.filter(l => !l.s)
          else if (last?.t) last.t = [...last.t].slice(0, -1).join('')
          else lines.pop()
          if (!lines.length) lines = [{ id: next++, t: '' }]
        } else if (key === '↵') { if (room()) lines.push({ id: next++, t: '' }) }
        else {
          if (!last || last.s || (fresh && last.t)) { last = { id: next++, t: '' }; if (room()) lines.push(last) }
          if (last.t.length < 200) last.t += key
        }
        lines.forEach(l => { l.s = false }); draw(true)
      },
    }
    function style(which, on, off, next) {
      finish()
      const list = chosen().length ? chosen() : lines.slice(-1), set = !list.every(l => l[which])
      remember(); list.forEach(l => { l[which] = set; l.s = true }); draw()
      return [set ? on : off, next]
    }
    function full() { return ['That’s a full page. Undo a few.', 'Undo'] }
  })()

  const Browser = (() => {
    const box = $('browser')
    box.innerHTML = '<div class="tabs"></div><div class="page-in"></div><div class="finder"></div>'
    const [strip, view, finder] = box.children
    const sites = [
      { name: 'The Daily Duck', icon: 'duck', color: '#4CCB9A', text: ['Local duck refuses to move', 'Traffic on Mill Lane stood still this morning as one duck considered its options.', '“We tried bread,” said a driver. “The duck had already eaten.”', 'By noon a second duck had arrived, apparently to offer support.', 'The road reopened at three. The duck declined to comment.', 'Tomorrow: is your pond big enough?'] },
      { name: 'Snack Atlas', icon: 'heart', color: '#F9C64E', text: ['Crisps, ranked by crunch', 'We ate forty bags so that you don’t have to. You’re welcome, and we’re thirsty.', 'Loudest of all was the thick-cut sea salt, heard from two rooms away.', 'The roast duck flavour divided the office. The office is now two offices.', 'Quietest: anything left open since Tuesday.', 'Next week: dips, and who double dipped.'] },
      { name: 'Slow Weather', icon: 'globe', color: '#4C93FF', text: ['Mostly sky', 'Expect a morning, followed by an afternoon. Clouds will come and go as they please.', 'Lovely weather for a duck by Thursday, less so for a picnic.', 'Wind: some. It will be behind you on the way there and in front on the way back.', 'Sunset is at the usual place.', 'Outlook: look out.'] },
    ]
    let tabs = [{ site: 0 }, { site: 1 }], now = 0, closed = [], zoom = 1, finding = false, match = -1
    function draw() {
      strip.innerHTML = ''
      tabs.forEach((tab, i) => {
        const el = make('button', i === now ? 'on' : '')
        el.textContent = tab.site === null ? 'New tab' : sites[tab.site].name
        el.onclick = () => { now = i; stopFinding(); draw(); say([], `Opened ${el.textContent}.`) }
        strip.append(el)
      })
      const { site } = tabs[now]
      view.scrollTop = 0
      view.innerHTML = ''
      if (site === null) {
        view.append(make('div', 'picks', '<b>Where to?</b>'))
        sites.forEach((s, i) => {
          const el = make('button', '', icon(s.icon) + `<span>${s.name}</span>`)
          el.style.background = s.color
          el.onclick = () => { tabs[now].site = i; draw(); say([], `Opened ${s.name}. Try Find.`); hint('Find') }
          view.firstChild.append(el)
        })
        return
      }
      const { color, icon: symbol, text: [title, ...text] } = sites[site]
      view.append(make('div', 'hero-in', icon(symbol)), make('h4', '', title), ...text.map(t => make('p', '', t)))
      view.firstChild.style.background = color
    }
    function stopFinding() { finding = false; match = -1; finder.classList.remove('on') }
    draw()
    return {
      view,
      zoomBy(by) { zoom = clamp(zoom + by, 0.7, 2); view.style.setProperty('--z', zoom); return (zoom - 0.7) / 1.3 },
      get zoom() { return (zoom - 0.7) / 1.3 },
      'New Tab'() {
        if (tabs.length > 4) return ['Five tabs is plenty. Close one.', 'Close Tab']
        stopFinding(); tabs.push({ site: null }); now = tabs.length - 1; draw()
        return ['A fresh tab.', 'Daily Duck']
      },
      'Close Tab'() {
        stopFinding()
        closed.push(tabs.splice(now, 1)[0])
        if (!tabs.length) tabs = [{ site: null }]
        now = Math.min(now, tabs.length - 1); draw()
        return ['Closed it. Didn’t mean to? Hold the key.', 'Close Tab']
      },
      reopen() {
        if (!closed.length) return ['No tabs to bring back. Tap the key to close one.', 'Close Tab']
        if (tabs.length > 4) return ['Five tabs is plenty.', 'Close Tab']
        stopFinding(); tabs.push(closed.pop()); now = tabs.length - 1; draw()
        return ['And it’s back.', 'Find']
      },
      'Next Tab'() {
        if (tabs.length < 2) return ['There’s only one tab. Open another.', 'New Tab']
        stopFinding(); now = (now + 1) % tabs.length; draw()
        return ['Next tab.', 'Bigger']
      },
      Find() {
        if (tabs[now].site === null) return ['A blank tab has no ducks. Open a site first.', 'Daily Duck']
        if (!finding) {
          finding = true
          view.querySelectorAll('h4, p').forEach(el => { el.innerHTML = el.textContent.replace(/duck/gi, '<mark>$&</mark>') })
        }
        const all = [...view.querySelectorAll('mark')]
        match = (match + 1) % all.length
        all.forEach((el, i) => el.classList.toggle('on', i === match))
        finder.innerHTML = `<b>duck</b> ${match + 1} of ${all.length}`; finder.classList.add('on')
        scrollIn(view, all[match].offsetTop - view.clientHeight / 2)
        return [`Found ${all.length === 1 ? 'one duck' : all.length + ' ducks'}.`, all.length > 1 && match < 2 ? 'Find' : 'Next Tab']
      },
      'Daily Duck'() {
        stopFinding()
        const there = tabs.findIndex(t => t.site === 0)
        if (tabs[now].site === null) tabs[now].site = 0
        else if (there >= 0) now = there
        else if (tabs.length < 5) { tabs.push({ site: 0 }); now = tabs.length - 1 } else tabs[now].site = 0
        draw()
        return ['Straight to your favourite site.', 'Find']
      },
      'Bigger'() { if (zoom >= 2) return ['That’s as close as it gets. Hold to zoom out.', 'Bigger']; this.zoomBy(0.25); return ['Closer. Hold the key to go back out.', 'Bigger'] },
      zoomOut() { this.zoomBy(-2); this.zoomBy(0.3); return ['Back to normal size.', 'New Tab'] },
    }
  })()
  const scrollIn = (el, top) => el.scrollTo({ top, behavior: still.matches ? 'auto' : 'smooth' })

  const filming = () => { const el = $('film').querySelector('.hero-key'); return el.getAnimations() }
  const Film = {
    Play() { const list = filming(), on = list.some(a => a.playState === 'running'); list.forEach(a => on ? a.pause() : a.play()); return [on ? 'Paused the film.' : 'And… action.', 'Full Screen'] },
    'Full Screen'() { const full = apps.film.win.classList.toggle('full'); place('film', full ? [0, 0, 100, 100] : apps.film.at); return [full ? 'Full screen.' : 'Back in its window.', 'Forward'] },
    Back() { filming().forEach(a => { a.currentTime = Math.max(0, a.currentTime - 1400) }); return ['Back a bit.', 'Play'] },
    Forward() { filming().forEach(a => { a.currentTime += 1400 }); return ['Skipped ahead.', 'Play'] },
  }
  $('film').innerHTML = '<div class="moon"></div><div class="hill"></div><div class="hill near"></div><div class="hero-key"></div><b>The Long Press</b>'

  let heard
  /// The computer's own volume display.
  function showVolume() {
    const el = $('hud')
    el.innerHTML = icon(Tune.volume ? 'volume' : 'mute') + `<div><span style="width:${Tune.volume * 100}%"></span></div>`
    el.classList.add('on')
    clearTimeout(heard); heard = setTimeout(() => el.classList.remove('on'), 1300)
  }

  // Files on the desktop
  const files = []
  let toasted
  function save(name, kind, tint, from = 'Received from your iPad') {
    const el = make('button', 'file', `<i style="background:${tints[tint][0]};color:${tints[tint][2]}">${icon(kind)}</i><span>${name}</span>`)
    el.setAttribute('aria-label', 'Open ' + name)
    el.onclick = () => look(name, kind, tint)
    $('files').append(el); files.push(el)
    if (files.length > 3) files.shift().remove()
    const toast = $('toast')
    toast.innerHTML = el.querySelector('i').outerHTML + `<span><b>${name}</b>${kind === 'shot' ? 'Saved to the desktop' : from}</span>`
    toast.onclick = () => { look(name, kind, tint); toast.classList.remove('on') }
    toast.classList.add('on')
    clearTimeout(toasted); toasted = setTimeout(() => toast.classList.remove('on'), 4500)
  }
  function look(name, kind, tint) {
    $('viewer').innerHTML = kind === 'file' ? '<div class="sheet-in"><h4>Guest list</h4><p>Ada</p><p>Kit</p><p>Bo</p><p>A duck (maybe)</p></div>' : `<div class="pic ${kind}" style="background:${tints[tint][0]};color:${tints[tint][2]}">${icon(kind === 'photo' ? 'duck' : 'shot')}</div>`
    apps.viewer.win.querySelector('b').textContent = name
    open('viewer')
    say([], `Opened ${name}.`)
  }

  // Search
  let query = null
  function hideSearch() { query = null; $('search').classList.remove('on') }
  function drawSearch() {
    const found = Object.entries(apps).filter(([, a]) => a.name !== 'Viewer' && a.name.toLowerCase().includes(query.trim().toLowerCase()))
    $('search').innerHTML = `<div>${icon('search')}<span></span><i class="caret"></i></div>`
    $('search').querySelector('span').textContent = query || 'Search'
    $('search').querySelector('span').className = query ? '' : 'faint'
    for (const [id, app] of found.slice(0, 4)) {
      const el = make('button', '', icon(app.icon) + app.name)
      el.onclick = () => { open(id); say([], `Found ${app.name}.`) }
      $('search').append(el)
    }
    if (!found.length) $('search').append(make('p', '', 'Nothing by that name'))
    $('search').classList.add('on')
  }

  // MARK: Whole-computer actions
  /// Counts up whenever something else is pressed, which stops a routine that's still running.
  let run = 0
  function halt() { run++; Notes.finish(); hideSwitcher() }
  const hideSwitcher = () => $('switcher').classList.remove('on')
  /// Several steps from one key, one after another.
  async function routine(steps, text, next) {
    const mine = ++run
    done('routine')
    hint()
    for (const [i, [name, act]] of steps.entries()) {
      say([`${i + 1} of ${steps.length}`], name)
      act()
      await wait(620)
      if (run !== mine) return
    }
    say([], text); followFront()
    if (next) setTimeout(() => { if (run === mine) hint(next) }, 460)
  }
  const Desk = {
    'Start Work': () => routine([
      ['Open Browser', () => open('browser', { at: [51, 4, 46, 92], follow: false })],
      ['Open Notes', () => open('notes', { at: [3, 4, 46, 92], follow: false })],
      ['Play some music', () => { if (!Tune.playing) Tune.play(true) }],
      ['Turn it down a bit', () => { Tune.set(0.35); showVolume() }],
    ], 'Four steps, one key. Notes is in front, so here are its keys.', 'Reply'),
    'Movie Night': () => routine([
      ['Pause the music', () => { if (Tune.playing) Tune.play(false) }],
      ['Open Film', () => open('film', { follow: false })],
      ['Fill the screen', () => { place('film', [0, 0, 100, 100]); apps.film.win.classList.add('full') }],
      ['Turn it up', () => { Tune.set(0.8); showVolume() }],
    ], 'Lights down. Press Switch App when it’s over.', 'Switch App'),
    'Switch App'() {
      const list = ['notes', 'browser', 'music', 'call'], to = list[(list.indexOf(front()) + 1) % list.length], mine = run
      $('switcher').innerHTML = list.map(id => `<i class="${id === to ? 'on' : ''}" style="--on:${tints[apps[id].tint][0]}">${icon(apps[id].icon)}</i>`).join('')
      $('switcher').classList.add('on')
      setTimeout(() => { if (run === mine) { hideSwitcher(); open(to); say([], `Now in ${apps[to].name}, and the pad followed.`) } }, 650)
      return ['Switching…']
    },
    Search() {
      if (query !== null) { hideSearch(); return ['Closed Search.', 'Screenshot'] }
      query = ''; drawSearch()
      return ['Search is open. Type with the pad’s keyboard.', 'Keyboard']
    },
    Screenshot() {
      const flash = $('flash')
      flash.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 420, easing: 'ease-out' })
      save('Screenshot', 'shot', front() ? apps[front()].tint : 'blue')
      return ['Snap! It’s on the desktop.', 'Desktop']
    },
    Desktop() {
      const bare = desktop.classList.toggle('bare')
      $('toast').classList.remove('on')
      $('front').textContent = bare || !front() ? 'Desktop' : apps[front()].name
      return [bare ? files.length ? 'Everything moved aside. There are your files.' : 'Everything moved aside. Press again to bring it back.' : 'And back.', bare ? 'Desktop' : 'Movie Night']
    },
  }
  for (const name of ['Quieter', 'Mute', 'Louder']) { const act = Music[name]; Music[name] = () => { const said = act(); showVolume(); return said } }

  function say(keys, text) {
    $('combo').innerHTML = keys.map(k => `<kbd>${k}</kbd>`).join('')
    $('combo').hidden = !keys.length
    $('said').textContent = text
  }
  /// Brings an app up for a control that needs it, without fuss if it's already there.
  const ready = id => { if (front() !== id || desktop.classList.contains('bare')) open(id) }
  /// Typing, wherever it would go: into Search, or into Notes. ⌫, ↵ and esc are keys.
  function type(key) {
    if (query !== null) {
      if (key === 'esc') { hideSearch(); say([], 'Closed Search.') }
      else if (key === '↵') $('search').querySelector('button')?.click()
      else { query = key === '⌫' ? query.slice(0, -1) : (query + key).slice(0, 18); drawSearch() }
      return
    }
    if (key === 'esc') { if (front() === 'film') close('film'); return }
    ready('notes'); Notes.type(key)
  }
  Object.assign(Computer, { screen, desktop, apps, open, close, front, say, halt, ready, routine, save, showVolume, type, hideSearch, Notes, Browser, Music, Call, Desk, Film,
    get searching() { return query !== null } })

  place('browser', apps.browser.at); place('notes', apps.notes.at)
  stack = ['browser', 'notes']
  arrange()
  say([], 'Press any key on the pad.')
  // Music never plays on where it can't be seen.
  const stop = () => { if (Tune.playing) { Tune.play(false); say([], 'Paused while you were away.') } }
  new IntersectionObserver(e => { if (!e[0].isIntersecting) stop() }).observe($('mac'))
  document.addEventListener('visibilitychange', () => { if (document.hidden) stop() })
}
