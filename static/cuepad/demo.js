// The demo: a pretend computer with real windows, and a pad with most of what the app can do.
// An action returns what to say and which key to ring next. Hold actions, routines, the dial, the trackpad, the keyboard, sending
// and new keys all act on the same few windows, so that anything can be mixed with anything.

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

{
  document.querySelectorAll('[data-d]').forEach(el => setIcon(el, el.dataset.d))
  const pad = $('keys'), desktop = $('desktop'), screen = desktop.parentElement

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
  let stack = [], followed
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
  function followFront() {
    clearTimeout(followed)
    const n = pages.findIndex(p => p.app && p.app === front())
    if (n >= 0 && n !== current) followed = setTimeout(() => { turnTo(n); if (!pad.querySelector('.next')) hint(pages[n].start) }, 420)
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
        const el = make('p', (line.b ? 'bold ' : '') + (line.s ? 'sel' : ''))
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
      Bold() {
        finish()
        const list = chosen().length ? chosen() : lines.slice(-1), on = !list.every(l => l.b)
        remember(); list.forEach(l => { l.b = on; l.s = true }); draw()
        return [on ? 'Bold.' : 'Not so bold.', 'Select All']
      },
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
        return ['Redone. One key, two actions.', 'Copy']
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
        return ['Next tab.', 'Zoom In']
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
      'Zoom In'() { if (zoom >= 2) return ['That’s as close as it gets. Hold to zoom out.', 'Zoom In']; this.zoomBy(0.25); return ['Closer. Hold the key to go back out.', 'Zoom In'] },
      zoomOut() { this.zoomBy(-2); this.zoomBy(0.3); return ['Back to normal size.', 'New Tab'] },
    }
  })()
  const scrollIn = (el, top) => el.scrollTo({ top, behavior: still.matches ? 'auto' : 'smooth' })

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
  function save(name, kind, tint) {
    const el = make('button', 'file', `<i style="background:${tints[tint][0]};color:${tints[tint][2]}">${icon(kind)}</i><span>${name}</span>`)
    el.setAttribute('aria-label', 'Open ' + name)
    el.onclick = () => look(name, kind, tint)
    $('files').append(el); files.push(el)
    if (files.length > 3) files.shift().remove()
    const toast = $('toast')
    toast.innerHTML = el.querySelector('i').outerHTML + `<span><b>${name}</b>${kind === 'shot' ? 'Saved to the desktop' : 'Received from your iPad'}</span>`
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

  // MARK: Pages of keys
  /// Counts up whenever something else is pressed, which stops a routine that's still running.
  let run = 0
  function halt() { run++; Notes.finish(); hideSwitcher() }
  const hideSwitcher = () => $('switcher').classList.remove('on')
  /// Several steps from one key, one after another.
  async function routine(steps, text, next) {
    const mine = ++run
    clearTimeout(followed)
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
      hint(); $('tools').querySelector('[data-pane=board]').classList.add('next')
      return ['Search is open. Type with the pad’s keyboard.', 'board']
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

  const key = (name, symbol, tint, feel, combo, act, hold) => ({ name, symbol, tint, feel, combo, act, hold })
  const from = (set, ...list) => list.map(([name, symbol, tint, feel, combo, hold]) => key(name, symbol, tint, feel, combo, () => set[name](), hold))
  const pages = [
    { name: 'Desk', icon: 'desk', tint: 'blue', start: 'Start Work', keys: from(Desk,
      ['Start Work', 'rocket', 'gold', 'thock', []], ['Movie Night', 'film', 'red', 'thock', []], ['Switch App', 'switch', 'orange', 'tactile', isApple ? ['⌘', 'Tab'] : ['Alt', 'Tab']],
      ['Search', 'search', 'violet', 'glass', isApple ? ['⌘', 'Space'] : ['Win', 'S']], ['Screenshot', 'shot', 'pink', 'clicky', isApple ? ['⌘', '⇧', '3'] : ['PrtSc']], ['Desktop', 'desk', 'blue', 'tactile', isApple ? ['fn', 'F11'] : ['Win', 'D']]) },
    { name: 'Notes', app: 'notes', icon: 'write', tint: 'gold', start: 'Reply', keys: from(Notes,
      ['Copy', 'copy', 'blue', 'tactile', [mod, 'C']], ['Paste', 'paste', 'blue', 'tactile', [mod, 'V']], ['Undo', 'undo', 'gold', 'bubble', [mod, 'Z'], { combo: [mod, shift, 'Z'], act: Notes.Redo }],
      ['Bold', 'bold', 'orange', 'clicky', [mod, 'B']], ['Select All', 'all', 'green', 'glass', [mod, 'A']], ['Reply', 'chat', 'violet', 'thock', ['Text']]) },
    { name: 'Browser', app: 'browser', icon: 'globe', tint: 'green', start: 'Find', keys: from(Browser,
      ['New Tab', 'newtab', 'green', 'tactile', [mod, 'T']], ['Close Tab', 'close', 'red', 'clicky', [mod, 'W'], { combo: [mod, shift, 'T'], act: Browser.reopen }], ['Next Tab', 'tabs', 'blue', 'tactile', ['Ctrl', 'Tab']],
      ['Find', 'find', 'violet', 'glass', [mod, 'F']], ['Zoom In', 'zoom', 'pink', 'bubble', [mod, '+'], { combo: [mod, '0'], act: () => Browser.zoomOut() }], ['Daily Duck', 'duck', 'gold', 'thock', ['Open']]) },
    { name: 'Music', app: 'music', icon: 'note', tint: 'pink', start: 'Play', keys: from(Music,
      ['Previous', 'prev', 'violet', 'glass', ['⏮']], ['Play', 'play', 'pink', 'thock', ['⏯']], ['Next', 'next', 'violet', 'glass', ['⏭']],
      ['Quieter', 'quieter', 'blue', 'tactile', ['Vol −']], ['Mute', 'mute', 'red', 'clicky', ['Mute']], ['Louder', 'louder', 'blue', 'tactile', ['Vol +']]) },
    { name: 'Call', app: 'call', icon: 'camera', tint: 'violet', start: 'Raise Hand', keys: from(Call,
      ['Mute', 'micoff', 'red', 'clicky', zoomKey(['⌘', '⇧', 'A'], 'A')], ['Camera', 'camera', 'blue', 'tactile', zoomKey(['⌘', '⇧', 'V'], 'V')], ['Raise Hand', 'hand', 'gold', 'bubble', zoomKey(['⌥', 'Y'], 'Y')],
      ['Share Screen', 'screen', 'green', 'thock', zoomKey(['⌘', '⇧', 'S'], 'S')], ['On My Way', 'chat', 'violet', 'glass', ['Text']], ['Leave', 'leave', 'orange', 'clicky', zoomKey(['⌘', 'W'], 'Q')]) },
  ]
  let current = 0

  function say(keys, text) {
    $('combo').innerHTML = keys.map(k => `<kbd>${k}</kbd>`).join('')
    $('combo').hidden = !keys.length
    $('said').textContent = text
  }
  /// Rings what's worth trying next: a key on this page, or something else on the pad.
  function hint(name) {
    pad.querySelectorAll('.next').forEach(el => el.classList.remove('next'))
    if (name) (pad.querySelector(`.page:not([hidden]) [data-k="${name}"]`) || pad.querySelector(`[data-pane="${name}"]`))?.classList.add('next')
  }
  function press(page, k, held) {
    halt()
    if (k.name !== 'Search') hideSearch()
    if (page.app && front() !== page.app) open(page.app)
    if (page.app) desktop.classList.remove('bare')
    if (held) done('hold')
    const said = (held ? k.hold : k).act()
    if (!Array.isArray(said)) return
    say(held ? k.hold.combo : k.combo, said[0]); hint(said[1])
  }

  const holdTime = 460
  function cap(page, k) {
    const el = make('button', 'key', `<span class="cap">${icon(k.symbol)}<span></span>${page.app === 'music' && k.name === 'Mute' ? `<i class="badge">${icon('mute')}</i>` : ''}</span>`)
    el.querySelector('.cap > span').textContent = k.name
    el.dataset.k = k.name
    if (page.app === 'music' && k.name === 'Mute') el.dataset.mutes = ''
    paint(el, k.tint)
    pressable(el, k.feel, tints[k.tint][0], 0.9)
    let timer, held = false, x = null, swiped = false
    const release = () => { clearTimeout(timer); el.classList.remove('charging') }
    const lift = () => { release(); x = null }
    if (k.hold) {
      el.firstChild.append(make('span', 'ring', '<svg aria-hidden="true"><rect pathLength="1"/></svg>'))
      el.setAttribute('aria-description', 'Hold for a second action')
    }
    const charge = () => {
      held = false
      if (!k.hold) return
      release()
      el.classList.add('charging')
      timer = setTimeout(() => { held = true; Sound.play(k.feel); release(); press(page, k, true) }, holdTime)
    }
    el.addEventListener('pointerdown', e => { if (e.button) return; x = e.clientX; swiped = false; charge() })
    // A swipe turns the page, and never presses the key it began on.
    el.addEventListener('pointermove', e => {
      if (x === null || Math.abs(e.clientX - x) < 44) return
      const to = current + (e.clientX < x ? 1 : -1)
      swiped = true; lift()
      if (pages[to]) choose(to)
    })
    el.addEventListener('keydown', e => { if (e.key === ' ' && !e.repeat) { swiped = false; charge() } })
    for (const type of ['pointerup', 'pointercancel', 'pointerleave', 'keyup', 'blur']) el.addEventListener(type, lift)
    el.addEventListener('contextmenu', e => { if (k.hold) e.preventDefault() })
    el.onclick = () => { if (!held && !swiped) press(page, k); held = swiped = false }
    return el
  }

  const bar = $('pages'), panes = $('panes'), keysPane = panes.querySelector('[data-is=keys]')
  function build() {
    bar.classList.toggle('many', pages.length > 5)
    bar.innerHTML = ''; keysPane.innerHTML = ''
    pages.forEach((page, n) => {
      const b = make('button', '', icon(page.icon) + `<span>${page.name}</span>`)
      b.setAttribute('role', 'radio'); b.setAttribute('aria-label', page.name); b.setAttribute('aria-checked', n === current)
      b.style.setProperty('--on', tints[page.tint][0])
      bar.append(b)
      const el = make('div', 'page')
      el.hidden = n !== current
      page.keys.forEach(k => el.append(cap(page, k)))
      keysPane.append(el)
    })
    radios(bar, el => { const n = [...bar.children].indexOf(el); if (n !== current) choose(n) })
    mark()
    Tune.show()
  }
  const mark = () => [...bar.children].forEach((b, i) => { b.setAttribute('aria-checked', i === current); b.tabIndex = i === current ? 0 : -1 })
  function turnTo(n) {
    pad.style.setProperty('--from', n < current ? '-28px' : '28px')
    current = n
    ;[...keysPane.children].forEach((el, i) => { el.hidden = i !== n })
    mark()
  }
  /// Someone chose a page, so its app comes along.
  function choose(n) {
    halt(); clearTimeout(followed); turnTo(n)
    const page = pages[n]
    if (page.app) open(page.app, { follow: false })
    say([], page.app ? `Your ${page.name} keys. Try ${page.start}.` : page.own ? 'Keys you made yourself.' : `Keys for the whole computer. Try ${page.start}.`)
    hint(page.start)
  }

  // MARK: Panes
  const titles = { board: 'Keyboard', send: 'Send', maker: 'New key', playing: 'Now playing' }
  let pane = 'keys'
  function show(name) {
    pane = name
    pad.dataset.pane = name
    for (const el of panes.children) el.classList.toggle('on', el.dataset.is === name)
    for (const el of pad.querySelectorAll('[data-pane]')) el.setAttribute('aria-pressed', el.dataset.pane === name)
    $('panename').textContent = titles[name] || ''
    hint()
    if (name === 'dial') { ready('browser', modes[mode].needs); dialShow(); say([], modes[mode].hint) }
    if (name === 'track') { say([], 'Drag to move the pointer. Tap to click.'); $('pointer').classList.add('on') } else $('pointer').classList.remove('on')
    if (name === 'board') { if (query === null) ready('notes', true); say([], query === null ? 'Type something. It goes straight into Notes.' : 'Type an app’s name, then press ↵.'); panes.querySelector('[data-is=board]').focus({ preventScroll: true }) }
    if (name === 'send') say([], 'Pick something on the pad to send across.')
    if (name === 'playing') say([], Tune.playing ? 'Playing from the computer, controlled from the pad.' : 'Press play. The song shows on the pad too.')
    if (name === 'maker') say([], 'Tap what the key should do, in order.')
  }
  /// Brings an app up for a control that needs it, without fuss if it's already there.
  const ready = (id, needed) => { if (needed && (front() !== id || desktop.classList.contains('bare'))) open(id) }
  pad.querySelectorAll('[data-pane]').forEach(el => {
    el.onclick = () => { halt(); show(pane === el.dataset.pane ? 'keys' : el.dataset.pane) }
  })
  $('done').onclick = () => { show('keys'); hint(pages[current].start) }

  // Dial
  let mode = 'Volume'
  const reach = () => Math.max(Browser.view.scrollHeight - Browser.view.clientHeight, 1)
  const modes = {
    Volume: { hint: 'Spin it to change the volume. A flick keeps it going.', level: () => Tune.volume, turn(by) { Tune.set(Tune.volume + by / (Math.PI * 2)); showVolume() } },
    Scroll: { hint: 'Spin it to roll through the page.', needs: true, level: () => Browser.view.scrollTop / reach(), turn(by) { Browser.view.scrollTop += by * 60 } },
    Zoom: { hint: 'Spin it to zoom in on the page.', needs: true, level: () => Browser.zoom, turn(by) { Browser.zoomBy(by * 0.2) } },
  }
  const dialShow = () => knob.show(modes[mode].level(), mode)
  const knob = dial($('padknob'), by => { ready('browser', modes[mode].needs); modes[mode].turn(by); dialShow(); done('dial') })
  radios($('dials'), el => {
    mode = el.dataset.mode; knob.stop()
    setIcon($('padknobicon'), mode.toLowerCase()); $('padknobname').textContent = mode
    ready('browser', modes[mode].needs); dialShow(); say([], modes[mode].hint)
  })

  // Trackpad
  {
    const surface = $('padsurface'), pointerEl = $('pointer'), fingers = new Map()
    let x = 0.5, y = 0.55, vx = 0, vy = 0, last, travelled = 0, began = 0, most = 0
    const put = () => { pointerEl.style.left = x * 100 + '%'; pointerEl.style.top = y * 100 + '%' }
    const move = (dx, dy) => { x = clamp(x + dx / screen.clientWidth, 0, 0.98); y = clamp(y + dy / screen.clientHeight, 0, 0.97); put(); Sea.wake() }
    const under = () => { const r = screen.getBoundingClientRect(); return document.elementFromPoint(r.left + x * r.width + 1, r.top + y * r.height + 1) }
    const scroll = by => { const el = under()?.closest('.page-in, #notes'); if (el) el.scrollTop += by }
    const finger = e => { const r = surface.getBoundingClientRect(); surface.style.setProperty('--x', e.clientX - r.left + 'px'); surface.style.setProperty('--y', e.clientY - r.top + 'px') }
    function click() {
      const el = under()
      pointerEl.animate([{ scale: 1 }, { scale: .78 }, { scale: 1 }], 180)
      Sound.play('glass')
      if (!el || !screen.contains(el)) return
      const target = el.closest('button, [data-tap], .win')
      done('track')
      if (!target) { say([], 'Click! Try something in a window.'); return }
      if (target.matches('.win')) say([], `Clicked in ${apps[target.dataset.win].name}.`)
      target.click()
    }
    surface.onpointerdown = e => {
      surface.setPointerCapture(e.pointerId)
      fingers.set(e.pointerId, e)
      most = fingers.size === 1 ? 1 : Math.max(most, fingers.size)
      if (fingers.size === 1) { travelled = Math.hypot(vx, vy) > 60 ? 99 : 0; began = e.timeStamp; last = e }
      vx = vy = 0; finger(e); surface.classList.add('down', 'used')
    }
    surface.onpointermove = e => {
      const before = fingers.get(e.pointerId)
      if (!before) return
      fingers.set(e.pointerId, e)
      const dx = (e.clientX - before.clientX) * 1.5, dy = (e.clientY - before.clientY) * 1.5, dt = Math.max(e.timeStamp - before.timeStamp, 1) / 1000
      travelled += Math.hypot(dx, dy)
      if (fingers.size > 1) return scroll(-dy / 1.5)
      vx = vx * 0.6 + dx / dt * 0.4; vy = vy * 0.6 + dy / dt * 0.4
      last = e; finger(e); move(dx, dy)
    }
    surface.onpointerup = surface.onpointercancel = e => {
      if (!fingers.delete(e.pointerId) || fingers.size) return
      surface.classList.remove('down')
      if (e.type === 'pointerup' && most === 1 && travelled < 7 && e.timeStamp - began < 400) { vx = vy = 0; click() }
      else if (most > 1 || e.timeStamp - last.timeStamp > 80) vx = vy = 0
      Sea.wake()
    }
    surface.onkeydown = e => {
      const by = { ArrowRight: [1, 0], ArrowLeft: [-1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key]
      if (by) { e.preventDefault(); move(by[0] * 24, by[1] * 24) }
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); click() }
    }
    Sea.before.push(dt => {
      if (fingers.size || Math.hypot(vx, vy) < 8) return
      const keep = Math.pow(0.05, dt)
      vx *= keep; vy *= keep
      move(vx * dt, vy * dt)
    })
    put()
  }

  // Keyboard
  {
    const board = panes.querySelector('[data-is=board]')
    let capital = false
    const letters = ['qwertyuiop', 'asdfghjkl', '⇧zxcvbnm⌫']
    const press = k => {
      if (k === '⇧') { capital = !capital; board.classList.toggle('capital', capital); return }
      const out = capital ? k.toUpperCase() : k
      if (capital) { capital = false; board.classList.remove('capital') }
      done('board')
      if (query !== null) {
        if (k === 'esc') { hideSearch(); say([], 'Closed Search.'); return }
        if (k === '↵') { $('search').querySelector('button')?.click(); return }
        query = k === '⌫' ? query.slice(0, -1) : (query + out).slice(0, 18)
        drawSearch(); return
      }
      if (k === 'esc') { if (front() === 'film') close('film'); say(['Esc'], 'Esc, Tab, arrows and modifiers are there too.'); return }
      ready('notes', true); Notes.type(out)
    }
    const row = (list, className = '') => {
      const el = make('div', 'keyrow ' + className)
      for (const k of list) {
        const b = make('button', 'key' + ({ '⇧': ' broad shift', '⌫': ' broad', '↵': ' broader', esc: ' broader', ' ': ' spacebar' }[k] || ''), `<span class="cap">${k === ' ' ? '' : k}</span>`)
        b.setAttribute('aria-label', { '⇧': 'Shift', '⌫': 'Delete', '↵': 'Return', esc: 'Escape', ' ': 'Space' }[k] || k)
        pressable(b, 'glass', tints.blue[0], 0.4)
        // Runs as the finger lands, so fast typing never drops a letter. The board keeps the focus, for a real keyboard.
        b.addEventListener('pointerdown', e => { if (!e.button) press(k) })
        b.onmousedown = e => { e.preventDefault(); board.focus({ preventScroll: true }) }
        b.onclick = e => { if (!e.detail) press(k) }
        el.append(b)
      }
      board.append(el)
    }
    letters.forEach(l => row([...l]))
    row(['esc', ',', ' ', '.', '↵'])
    // A visitor's own keyboard works too.
    board.onkeydown = e => {
      if (e.metaKey || e.ctrlKey || e.altKey) return
      if (e.target !== board && (e.key === 'Enter' || e.key === ' ')) return
      const k = { Backspace: '⌫', Enter: '↵', Escape: 'esc' }[e.key] || (e.key.length === 1 ? e.key : null)
      if (k) { e.preventDefault(); press(k) }
    }
  }

  // Send
  {
    const box = panes.querySelector('[data-is=send]')
    const fly = async (el, symbol, tint) => {
      const a = el.getBoundingClientRect(), b = screen.getBoundingClientRect(), chip = make('div', 'flying', icon(symbol))
      chip.style.cssText = `left:${a.left + a.width / 2 + scrollX}px;top:${a.top + a.height / 2 + scrollY}px;background:${tints[tint][0]};color:${tints[tint][2]}`
      document.body.append(chip)
      const x = b.left + b.width * 0.8 - a.left - a.width / 2, y = b.top + b.height * 0.15 - a.top - a.height / 2
      await chip.animate([{ transform: 'scale(.4)' }, { transform: `translate(${x * 0.4}px, ${y * 0.4 - 50}px) scale(1.25)`, offset: 0.45 }, { transform: `translate(${x}px, ${y}px) scale(.6)` }], { duration: still.matches ? 1 : 720, easing: 'ease-in-out' }).finished
      chip.remove()
      Sound.play('bubble', true)
      done('send')
    }
    const item = (name, symbol, tint, land) => {
      const el = make('button', 'key', `<span class="cap">${icon(symbol)}<span>${name}</span></span>`)
      paint(el, tint); pressable(el, 'bubble', tints[tint][0], 0.7)
      el.onclick = async () => { halt(); say([], 'Sending…'); await fly(el, symbol, tint); land() }
      box.append(el)
    }
    item('Photo', 'photo', 'pink', () => { save('Pond.jpg', 'photo', 'green'); say([], 'It’s in Downloads. Click it to take a look.') })
    item('File', 'file', 'gold', () => { save('Guests.pdf', 'file', 'gold'); say([], 'It’s in Downloads, straight over your own network.') })
    item('Clipboard', 'paste', 'violet', () => {
      Notes.clipboard = 'Dessert: 12 Mill Lane, ring twice'
      show('keys'); open('notes', { follow: false }); turnTo(1)
      say([], 'Copied on the iPad, ready on the computer. Press Paste.'); hint('Paste')
    })
  }

  // Now playing
  const NowPlaying = () => {
    const pill = $('pill')
    pill.classList.toggle('playing', Tune.playing)
    pill.querySelector('span').textContent = Tune.playing ? Tune.name : 'My computer'
    pad.style.setProperty('--song', Tune.color)
    $('nowname').textContent = Tune.name
    $('nowstate').textContent = Tune.playing ? 'Playing on your computer' : 'Paused'
    if (pane === 'dial' && mode === 'Volume') dialShow()
  }
  for (const [name, symbol, tint] of [['Previous', 'prev', 'violet'], ['Play', 'play', 'pink'], ['Next', 'next', 'violet']]) {
    const el = make('button', 'key', `<span class="cap">${icon(symbol)}</span>`)
    el.setAttribute('aria-label', name)
    paint(el, tint); pressable(el, 'glass', tints[tint][0], 0.6)
    el.onclick = () => { const [text] = Music[name](); say([], text) }
    $('nowkeys').append(el)
  }

  // MARK: Make a key
  {
    const moves = [
      ['Open Notes', 'write', () => open('notes', { follow: false })], ['Open Browser', 'globe', () => open('browser', { follow: false })],
      ['Join the call', 'camera', () => open('call', { follow: false })], ['Side by side', 'split', () => { open('browser', { at: [51, 4, 46, 92], follow: false }); open('notes', { at: [3, 4, 46, 92], follow: false }) }],
      ['Play music', 'play', () => Tune.play(true)], ['Pause music', 'mute', () => Tune.play(false)], ['Turn it up', 'louder', () => { Tune.turn(0.2); showVolume() }],
      ['Type “Hello!”', 'chat', () => { open('notes', { follow: false }); Notes.write('Hello!') }], ['New tab', 'newtab', () => { open('browser', { follow: false }); Browser['New Tab']() }],
      ['Raise hand', 'hand', () => { open('call', { follow: false }); Call['Raise Hand']() }], ['Screenshot', 'shot', () => Desk.Screenshot()], ['Play a film', 'film', () => open('film', { follow: false })],
    ]
    let chosen = [], tint = 'violet'
    const preview = $('preview'), name = $('keyname')
    function draw() {
      const first = moves[chosen[0]]
      paint(preview, tint)
      preview.innerHTML = `<span class="cap">${icon(first ? first[1] : 'plus')}<span></span></span>`
      preview.querySelector('.cap > span').textContent = name.value.trim() || first?.[0] || 'New key'
      name.placeholder = first?.[0] || 'Name it'
      ;[...$('moves').children].forEach((el, i) => {
        const n = chosen.indexOf(i)
        el.setAttribute('aria-pressed', n >= 0)
        el.querySelector('i').innerHTML = n >= 0 ? n + 1 : icon(moves[i][1])
      })
      ;[...$('swatches').children].forEach(el => el.setAttribute('aria-checked', el.dataset.tint === tint))
      $('add').disabled = !chosen.length
    }
    moves.forEach(([label], i) => {
      const el = make('button', '', `<i></i>${label}`)
      el.onclick = () => {
        if (chosen.includes(i)) chosen = chosen.filter(n => n !== i)
        else if (chosen.length < 5) chosen.push(i)
        else return say([], 'Five steps is plenty for one key here.')
        Sound.play('glass'); draw()
        say([], chosen.length > 1 ? `${chosen.length} steps, in that order.` : chosen.length ? 'Add another step, or press Add Key.' : 'Tap what the key should do, in order.')
      }
      $('moves').append(el)
    })
    for (const t of Object.keys(tints)) {
      const el = make('button', '')
      el.dataset.tint = t; el.style.background = tints[t][0]
      el.setAttribute('aria-label', t)
      $('swatches').append(el)
    }
    radios($('swatches'), el => { tint = el.dataset.tint; draw() })
    name.oninput = draw
    pressable(preview, 'thock', '#9479FF', 0.8)
    pressable($('add'), 'tactile', '#FFC93C', 0.8)
    paint($('add'), 'gold')
    $('add').onclick = () => {
      if (!chosen.length) return
      const steps = chosen.map(i => [moves[i][0], moves[i][2]]), label = name.value.trim() || steps[0][0]
      let n = pages.findIndex(p => p.own)
      if (n < 0) n = pages.push({ name: 'Mine', own: true, icon: 'heart', tint: 'orange', keys: [] }) - 1
      const { keys } = pages[n]
      if (keys.length > 5) keys.shift()
      keys.push(key(label, moves[chosen[0]][1], tint, 'thock', [], () => routine(steps, steps.length > 1 ? 'All done, from a key you made.' : 'Done, from a key you made.')))
      pages[n].start = label
      chosen = []; name.value = ''; draw()
      current = n; build(); show('keys')
      done('maker')
      say([], `There it is. Press ${label}.`)
      keysPane.children[n].lastChild.classList.add('next')
    }
    draw()
  }

  // MARK: Things to try
  const cues = [
    ['routine', 'Run a routine', 'rocket', () => { show('keys'); choose(0); hint('Start Work'); say([], 'Start Work does four things. Press it.') }],
    ['hold', 'Hold a key', 'hold', () => { show('keys'); choose(2); hint('Close Tab'); say([], 'Tap Close Tab, then hold it to get the tab back.') }],
    ['dial', 'Spin the dial', 'dial', () => { show('dial') }],
    ['track', 'Click with the trackpad', 'track', () => show('track')],
    ['board', 'Type', 'keyboard', () => show('board')],
    ['send', 'Send a photo', 'photo', () => { show('send') }],
    ['maker', 'Make your own key', 'plus', () => show('maker')],
  ]
  for (const [id, label, symbol, go] of cues) {
    const el = make('button', '', `<i>${icon(symbol)}</i>${label}`)
    el.dataset.cue = id
    el.onclick = () => { halt(); go(); if (innerWidth < 900) $('mac').scrollIntoView({ block: 'start' }) }
    $('cues').append(el)
  }
  function done(id) {
    const el = $('cues').querySelector(`[data-cue=${id}]`)
    if (el.classList.contains('did')) return
    el.classList.add('did')
    el.querySelector('i').innerHTML = '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12.500 5 5 9-11"/></svg>'
    el.setAttribute('aria-label', el.textContent + ', done')
    if ($('cues').querySelectorAll('.did').length < cues.length) return
    const r = pad.getBoundingClientRect()
    ;['#FFC93C', '#FF4F79', '#4CCB9A'].forEach((c, i) => setTimeout(() => Sea.ripple(r.left + r.width / 2, r.top + r.height / 2, 1.9, c), i * 260))
  }

  // MARK: Begin
  Tune.changed = NowPlaying
  place('browser', apps.browser.at); place('notes', apps.notes.at)
  stack = ['browser', 'notes']
  arrange(); build(); show('keys')
  say([], 'Press any key on the pad.')
  hint('Start Work')
  // The ring starts from the middle of the bottom edge, which is a different way round on every shape of key.
  new ResizeObserver(() => {
    const el = keysPane.querySelector('.page:not([hidden]) .cap')
    if (!el) return
    const w = el.clientWidth - 14, h = el.clientHeight - 14, r = Math.min(w, h) * 0.24, around = 2 * (w + h) - 8 * r + 2 * Math.PI * r
    pad.style.setProperty('--r-in', r + 'px')
    pad.style.setProperty('--foot', 0.5 + (w / 2 - r) / around)
  }).observe(pad)
  // Music never plays on where it can't be seen.
  const stop = () => { if (Tune.playing) { Tune.play(false); say([], 'Paused while you were away.') } }
  new IntersectionObserver(e => { if (!e[0].isIntersecting) stop() }).observe($('mac'))
  document.addEventListener('visibilitychange', () => { if (document.hidden) stop() })
}
