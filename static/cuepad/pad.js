// The demo's pad: the app itself, as closely as a web page can. Colours, sizes, the layout of the keys, the hold ring, the dial and
// the backgrounds are worked out as the app's Swift does (named beside each), in the app's own points. pad.css scales the whole
// thing down with --z. demo.js is the computer it controls.

// MARK: Symbols, on a 24 grid. Drawn for this page, in the spirit of the ones the app uses. `s` is a line, everything else is solid.
const s = d => `<path class="s" d="${d}"/>`, f = d => `<path fill-rule="evenodd" d="${d}"/>`
const front = f('M5 8h3.300v4.600a2 2 0 0 0 2 2H14v4.900a2.500 2.500 0 0 1-2.500 2.500h-6A2.500 2.500 0 0 1 3 19.500V10a2 2 0 0 1 2-2zM9.800 8.400l3.900 4.700h-2.900a1 1 0 0 1-1-1z')
const handset = 'M2.500 13.800c5-5 14-5 19 0 .8.800.8 2 .2 3l-.8 1.200c-.5.800-1.400 1-2.200.7l-2.500-1c-.8-.3-1.200-1-1.200-1.800v-1.500a10 10 0 0 0-6 0v1.500c0 .800-.4 1.500-1.200 1.800l-2.500 1c-.8.300-1.700.1-2.200-.7l-.8-1.200c-.6-1-.6-2.200.2-3z'
const speaker = 'M3 9.500a1 1 0 0 1 1-1h3l4.200-3.700a.8.8 0 0 1 1.300.6v13.200a.8.8 0 0 1-1.300.6L7 15.500H4a1 1 0 0 1-1-1z'
const symbols = {
  copy: f('M10 2h5v4a2 2 0 0 0 2 2h4v7a2.500 2.500 0 0 1-2.500 2.500H15.500V12.500L10 6.500H7.700V4.300A2.300 2.300 0 0 1 10 2zM16.500 2.300 20.700 6.600h-3.200a1 1 0 0 1-1-1z') + front,
  paste: f('M10 2h8.500A2.500 2.500 0 0 1 21 4.500V15a2.500 2.500 0 0 1-2.500 2.500h-3v-5L10 6.500H7.700V4.300A2.300 2.300 0 0 1 10 2zM12.500 3.600a.8.8 0 0 0 0 1.600H16.500a.8.8 0 0 0 0-1.600z') + front,
  undo: s('M8 4 3.500 8.500 8 13M4 8.500h10.500a5 5 0 0 1 0 10H12'), save: s('M12 2.500v9M8.500 8.500 12 12l3.500-3.500') + f('M6.200 7h1.300l-1.500 0L3.800 14H8a1 1 0 0 1 1 1 3 3 0 0 0 6 0 1 1 0 0 1 1-1h4.200L18 7h-1.500V5.500H18a2 2 0 0 1 1.900 1.400L22 14v5a2.500 2.500 0 0 1-2.500 2.500h-15A2.500 2.500 0 0 1 2 19v-5l2.100-7.100A2 2 0 0 1 6 5.500h1.500V7z'),
  newtab: s('M16.500 6V5A2.500 2.500 0 0 0 14 2.500H5A2.500 2.500 0 0 0 2.500 5v9A2.500 2.500 0 0 0 5 16.500h1M10 7.500h9A2.500 2.500 0 0 1 21.500 10v9a2.500 2.500 0 0 1-2.500 2.500h-9A2.500 2.500 0 0 1 7.500 19v-9A2.500 2.500 0 0 1 10 7.500zM14.500 11.200v6.600M11.200 14.500h6.600'),
  close: s('m5 5 14 14M19 5 5 19'), search: s('M10.500 3.500a7 7 0 1 1 0 14 7 7 0 0 1 0-14zM16 16l5 5'), find: s('M10.500 3.500a7 7 0 1 1 0 14 7 7 0 0 1 0-14zM16 16l5 5M7.800 9.200h5.400M7.800 12.200h3.400'),
  bigger: s('M10.500 3.500a7 7 0 1 1 0 14 7 7 0 0 1 0-14zM16 16l5 5M7.700 10.500h5.600M10.500 7.700v5.600'), smaller: s('M10.500 3.500a7 7 0 1 1 0 14 7 7 0 0 1 0-14zM16 16l5 5M7.700 10.500h5.600'),
  switch: s('M16 7V6.500A2.500 2.500 0 0 0 13.500 4h-8A2.500 2.500 0 0 0 3 6.500v5A2.500 2.500 0 0 0 5.500 14H6M10.500 8.500h8A2.500 2.500 0 0 1 21 11v6a2.500 2.500 0 0 1-2.500 2.500h-8A2.500 2.500 0 0 1 8 17v-6a2.500 2.500 0 0 1 2.500-2.500z'),
  shot: s('M3 7.500V6a3 3 0 0 1 3-3h1.500M16.500 3H18a3 3 0 0 1 3 3v1.500M21 16.500V18a3 3 0 0 1-3 3h-1.500M7.500 21H6a3 3 0 0 1-3-3v-1.500') + f('M10 7.500h4l.9 1.300H16.500A1.500 1.500 0 0 1 18 10.300v4.700a1.500 1.500 0 0 1-1.500 1.500h-9A1.500 1.500 0 0 1 6 15v-4.700a1.500 1.500 0 0 1 1.500-1.500h1.600zM12 10a2.600 2.600 0 1 0 0 5.200A2.600 2.600 0 0 0 12 10zm0 1.400a1.200 1.200 0 1 1 0 2.400 1.200 1.200 0 0 1 0-2.400z'),
  play: f('M2.500 6.200v11.600c0 .8.900 1.300 1.600.900l8.700-5.800a1.100 1.100 0 0 0 0-1.800L4.100 5.300c-.7-.4-1.600.1-1.600.9zM15 5h1.500a.8.8 0 0 1 .8.8v12.400a.8.8 0 0 1-.8.8H15a.8.8 0 0 1-.8-.8V5.800A.8.8 0 0 1 15 5zM20 5h1.200a.8.8 0 0 1 .8.8v12.400a.8.8 0 0 1-.8.8H20a.8.8 0 0 1-.8-.8V5.800A.8.8 0 0 1 20 5z'),
  triangle: f('M6 4.800v14.400c0 1 1.100 1.600 2 1.100l12-7.200a1.300 1.300 0 0 0 0-2.200L8 3.700c-.9-.5-2 .1-2 1.100z'), pause: f('M6.500 4h3a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1h-3a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1zM14.500 4h3a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1h-3a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1z'),
  mute: f(speaker) + s('M16.500 9.500l5 5M21.500 9.500l-5 5'), volume: f(speaker) + s('M15.700 9.300a4 4 0 0 1 0 5.400M18.600 6.500a8 8 0 0 1 0 11'), quieter: f(speaker) + s('M15.700 9.300a4 4 0 0 1 0 5.400'), louder: f(speaker) + s('M15.700 9.300a4 4 0 0 1 0 5.400M18.600 6.500a8 8 0 0 1 0 11'),
  prev: f('M12.500 6.300v11.400c0 .8-.9 1.200-1.500.8l-8.300-5.700a1 1 0 0 1 0-1.600L11 5.500c.6-.4 1.500 0 1.500.8zM22 6.300v11.400c0 .8-.9 1.200-1.500.8l-8.300-5.700a1 1 0 0 1 0-1.600l8.300-5.700c.6-.4 1.500 0 1.500.8z'), next: f('M11.500 6.300v11.400c0 .8.900 1.200 1.500.8l8.300-5.700a1 1 0 0 0 0-1.600L13 5.500c-.6-.4-1.500 0-1.500.8zM2 6.300v11.400c0 .8.900 1.200 1.500.8l8.300-5.700a1 1 0 0 0 0-1.600L3.500 5.500C2.900 5.100 2 5.500 2 6.300z'),
  bold: s('M7 4h6a4 4 0 0 1 0 8H7zM7 12h7a4 4 0 0 1 0 8H7z'), italic: s('M10.500 4H17M7 20h6.500M14 4l-4 16'), underline: s('M7 3.500v7.500a5 5 0 0 0 10 0V3.500M5.500 20.500h13'), all: s('m3 6.500 1.500 1.500L7.500 5M3 13l1.500 1.500 3-3M3 19.500 4.500 21l3-3M11.500 6.500H21M11.500 13H21M11.500 19.500H21'),
  chat: f('M5 3.500h14A2.500 2.500 0 0 1 21.500 6v9a2.500 2.500 0 0 1-2.500 2.500h-7L7.800 21c-.6.500-1.300.1-1.300-.7v-2.800H5A2.500 2.500 0 0 1 2.500 15V6A2.500 2.500 0 0 1 5 3.500z'),
  tabs: s('M16.500 6V5A2.500 2.500 0 0 0 14 2.500H5A2.500 2.500 0 0 0 2.500 5v9A2.500 2.500 0 0 0 5 16.500h1M10 7.500h9A2.500 2.500 0 0 1 21.500 10v9a2.500 2.500 0 0 1-2.500 2.500h-9A2.500 2.500 0 0 1 7.500 19v-9A2.500 2.500 0 0 1 10 7.500z'),
  duck: f('M9 3.500a5 5 0 0 1 9.500 2.200l2.700.6c.9.200.9 1.300.1 1.700l-3.200 1.300c-.2 1-.1 1.700.4 2.700 1.700 3.400-1 8.500-6.500 8.500-6 0-9.800-3.700-9.800-9.300 0-.8.900-1.100 1.500-.6C6 12.300 9 12 9.300 9.500 9.500 7.800 8.200 6 9 3.500zM14 5.500a1.100 1.100 0 1 0 0 2.200 1.100 1.100 0 0 0 0-2.200z'),
  mic: f('M12 2a4 4 0 0 1 4 4v5.500a4 4 0 0 1-8 0V6a4 4 0 0 1 4-4z') + s('M5 11.500a7 7 0 0 0 14 0M12 18.500V22M4 3l16 18'), camera: f('M4 6h9a2.500 2.500 0 0 1 2.500 2.500v7A2.500 2.500 0 0 1 13 18H4a2.500 2.500 0 0 1-2.500-2.500v-7A2.500 2.500 0 0 1 4 6zM17 10.300l3.900-3c.7-.5 1.600 0 1.600.8v7.800c0 .8-.9 1.300-1.600.8l-3.900-3z'),
  hand: f('M7 12.500V5.700a1.300 1.300 0 0 1 2.600 0v5h.6V3.500a1.300 1.300 0 0 1 2.600 0v7.200h.6V4.500a1.300 1.300 0 0 1 2.600 0v7h.6V7.500a1.300 1.300 0 0 1 2.600 0V15a7 7 0 0 1-7 7c-3 0-4.700-1.400-6-3.800l-2.800-5a1.300 1.300 0 0 1 2.200-1.400z'),
  leave: f(handset), globe: s('M12 3a9 9 0 1 1 0 18 9 9 0 0 1 0-18zM3.500 9.500h17M3.500 14.500h17M12 3c-4.500 5-4.500 13 0 18M12 3c4.500 5 4.500 13 0 18'),
  rocket: f('M13.700 2.300 4.500 13c-.4.500-.1 1.200.6 1.200h5.400l-1.700 7c-.2.900.7 1.300 1.300.7L19.500 11c.4-.5.1-1.200-.6-1.200h-5.400L15 3c.2-.9-.7-1.400-1.300-.7z'), film: f('M5 4h14a2.500 2.500 0 0 1 2.500 2.500v11A2.500 2.500 0 0 1 19 20H5a2.500 2.500 0 0 1-2.500-2.500v-11A2.500 2.500 0 0 1 5 4zM4.300 7v2.200h2V7zm0 3.900v2.200h2v-2.200zm0 3.900V17h2v-2.200zM17.700 7v2.200h2V7zm0 3.900v2.200h2v-2.200zm0 3.900V17h2v-2.200zM8.500 6.300V11h7V6.300zm0 6.700v4.700h7V13z'),
  desk: f('M4.500 3.500h15A2.500 2.500 0 0 1 22 6v8.500a2.500 2.500 0 0 1-2.500 2.500h-5l.5 2.200h1.500a.9.9 0 0 1 0 1.800h-9a.9.9 0 0 1 0-1.800H9l.5-2.200h-5A2.500 2.500 0 0 1 2 14.500V6a2.500 2.500 0 0 1 2.500-2.500z'),
  star: f('M12 1.800c.5 0 .8.300 1 .700l2.500 5.800 6.200.6c1 .1 1.300 1.200.6 1.900l-4.700 4.100 1.400 6.200c.2.900-.8 1.600-1.600 1.100L12 18.900l-5.400 3.300c-.8.500-1.800-.2-1.600-1.100l1.400-6.200-4.700-4.100c-.7-.7-.4-1.800.6-1.900l6.200-.6L11 2.500c.2-.4.5-.7 1-.7z'),
  pencil: f('M3.200 17.700 15.500 5.400l3.100 3.100L6.300 20.800l-3.400.8c-.4.100-.6-.1-.5-.5zM16.700 4.200l1.300-1.300a1.700 1.700 0 0 1 2.400 0l.7.7a1.700 1.700 0 0 1 0 2.400l-1.300 1.300z'),
  plus: s('M12 4v16M4 12h16'), check: s('m4.500 12.500 5 5.500 10-12'), chevron: s('m9 5 7 7-7 7'), back: s('m15 4-8 8 8 8'), updown: s('M7.500 19.500V5M3.500 9l4-4 4 4M16.500 4.500V19M12.500 15l4 4 4-4'), scroll: s('M12 3v18M8 6.500 12 2.500l4 4M8 17.500l4 4 4-4'),
  keyboard: s('M4 5.500h16A1.800 1.800 0 0 1 21.800 7.300v9.400A1.800 1.800 0 0 1 20 18.500H4a1.800 1.800 0 0 1-1.800-1.800V7.300A1.800 1.800 0 0 1 4 5.500z').replace('"s"', '"s thin"') + s('M5.500 9h0M8.700 9h0M12 9h0M15.300 9h0M18.500 9h0M5.500 12h0M8.700 12h0M12 12h0M15.300 12h0M18.500 12h0M8.500 15.300h7').replace('"s"', '"s thin"'),
  gear: f('M10.400 1.800h3.200l.5 2.700 1.700.7 2.300-1.600 2.300 2.300-1.600 2.300.7 1.700 2.700.5v3.200l-2.700.5-.7 1.700 1.600 2.300-2.300 2.300-2.300-1.600-1.700.7-.5 2.700h-3.200l-.5-2.700-1.700-.7-2.300 1.600-2.300-2.300 1.600-2.300-.7-1.700-2.700-.5v-3.200l2.700-.5.7-1.700-1.600-2.300 2.300-2.300 2.300 1.600 1.700-.7zM12 8.200a3.800 3.800 0 1 0 0 7.600 3.800 3.800 0 0 0 0-7.600z'),
  grid: f('M4.500 3h5A1.500 1.500 0 0 1 11 4.500v5A1.500 1.500 0 0 1 9.500 11h-5A1.500 1.500 0 0 1 3 9.500v-5A1.500 1.500 0 0 1 4.500 3zM14.500 3h5A1.500 1.500 0 0 1 21 4.500v5a1.500 1.500 0 0 1-1.500 1.500h-5A1.500 1.500 0 0 1 13 9.500v-5A1.500 1.500 0 0 1 14.500 3zM4.500 13h5a1.500 1.500 0 0 1 1.500 1.500v5A1.500 1.500 0 0 1 9.500 21h-5A1.500 1.500 0 0 1 3 19.500v-5A1.500 1.500 0 0 1 4.500 13zM14.500 13h5a1.500 1.500 0 0 1 1.500 1.500v5a1.500 1.500 0 0 1-1.500 1.500h-5a1.500 1.500 0 0 1-1.500-1.500v-5a1.500 1.500 0 0 1 1.500-1.500z'),
  both: f('M4.500 4H11v16H4.500A2.500 2.500 0 0 1 2 17.500v-11A2.500 2.500 0 0 1 4.500 4zM13 4h6.500A2.500 2.500 0 0 1 22 6.500v11a2.500 2.500 0 0 1-2.500 2.500H13z'),
  dial: f('M12 5.800a6.200 6.200 0 1 1 0 12.400 6.200 6.200 0 0 1 0-12.400zM11.200 6.600v4.200a.8.8 0 0 0 1.600 0V6.600z') + s('M12 2.200h0M5 5h0M19 5h0M2.200 12h0M21.800 12h0M5 19h0M19 19h0').replace('"s"', '"s thin"'),
  touch: f('M5 3h14a2.500 2.500 0 0 1 2.500 2.500V14l-3.300-1.200-.7-.1V11a2.700 2.700 0 0 0-4.200-2.200A2.800 2.800 0 0 0 10.200 11v4.300A2.500 2.500 0 0 0 8 17H5a2.500 2.500 0 0 1-2.500-2.500v-9A2.500 2.500 0 0 1 5 3zM13 10a1.200 1.200 0 0 1 1.200 1.200v3l4.200 1a2.300 2.300 0 0 1 1.700 2.600l-.4 2.300a2.200 2.200 0 0 1-2.200 1.900h-2.800a3 3 0 0 1-2.300-1.100l-2.700-3.400a1.100 1.100 0 0 1 1.600-1.500l.5.400v-5.200A1.200 1.200 0 0 1 13 10z'),
  sliders: s('M3 6h9M18 6h3M3 12h3M12 12h9M3 18h9M18 18h3M15 3.700a2.300 2.300 0 1 1 0 4.600 2.300 2.300 0 0 1 0-4.600zM9 9.700a2.300 2.300 0 1 1 0 4.600 2.300 2.300 0 0 1 0-4.600zM15 15.700a2.300 2.300 0 1 1 0 4.600 2.300 2.300 0 0 1 0-4.600z').replace('"s"', '"s thin"'), share: s('M12 14.500V3M8.300 6.500 12 2.800l3.700 3.700M8 10H6.500A1.500 1.500 0 0 0 5 11.500v8A1.500 1.500 0 0 0 6.500 21h11a1.500 1.500 0 0 0 1.500-1.500v-8a1.500 1.500 0 0 0-1.500-1.500H16'), trash: s('M4 6h16M9 6V4.300A1.300 1.300 0 0 1 10.300 3h3.400A1.300 1.300 0 0 1 15 4.300V6M6 6l.8 13a2 2 0 0 0 2 2h6.400a2 2 0 0 0 2-2L18 6M10 10v7M14 10v7'),
  command: s('M9 9h6v6H9zM9 9H6.500A2.500 2.500 0 1 1 9 6.500zM15 9V6.500A2.500 2.500 0 1 1 17.500 9zM15 15h2.500a2.500 2.500 0 1 1-2.500 2.500zM9 15v2.500A2.500 2.500 0 1 1 6.500 15z'), text: s('M2.500 18 7 6l4.500 12M4 14.200h6M21 11v7M21 14.500a3.300 3.300 0 1 1-6.600 0 3.300 3.300 0 0 1 6.600 0z'),
  open: f('M7 3h10a4 4 0 0 1 4 4v10a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V7a4 4 0 0 1 4-4zM9.700 7.300a1 1 0 0 0 0 2h3.600L7.600 15a1 1 0 0 0 1.400 1.400l5.700-5.700v3.600a1 1 0 0 0 2 0v-6a1 1 0 0 0-1-1z'), topage: f('M7 3h10a4 4 0 0 1 4 4v10a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V7a4 4 0 0 1 4-4zM12.800 7.600a1 1 0 0 0-1.400 1.400l2 2H7.500a1 1 0 0 0 0 2h5.900l-2 2a1 1 0 0 0 1.400 1.400l3.700-3.700a1 1 0 0 0 0-1.400z'),
  steps: s('M4 4.500h0M4 12h0M4 19.500h0M9.500 4.500H21M9.500 12H21M9.500 19.500H21'), photo: f('M5 4h14a2.500 2.500 0 0 1 2.500 2.500v11A2.500 2.500 0 0 1 19 20H5a2.500 2.500 0 0 1-2.500-2.500v-11A2.500 2.500 0 0 1 5 4zM7.500 7a2 2 0 1 0 0 4 2 2 0 0 0 0-4zM5 17.500h14v-2.700l-3.600-3.600a1 1 0 0 0-1.400 0l-3.500 3.500-1.300-1.200a1 1 0 0 0-1.400 0L5 16z'),
  folder: f('M4.500 4h4.200c.6 0 1 .200 1.400.6L11.500 6h8A2.500 2.500 0 0 1 22 8.500H2v-2A2.500 2.500 0 0 1 4.500 4zM2 10h20v7.500a2.500 2.500 0 0 1-2.500 2.500h-15A2.500 2.500 0 0 1 2 17.500z'), docdown: f('M6.500 2H13v5.500A1.500 1.500 0 0 0 14.500 9H20v10.500a2.500 2.500 0 0 1-2.500 2.500h-11A2.500 2.500 0 0 1 4 19.500v-15A2.500 2.500 0 0 1 6.500 2zM14.500 2.400l5 5.100h-5zM11.200 11v4.500l-1.600-1.500-1.100 1.100L12 18.500l3.500-3.400-1.100-1.100-1.600 1.500V11z'),
  timer: s('M12 4.500a8.300 8.300 0 1 1 0 16.600 8.300 8.300 0 0 1 0-16.600zM12 12.800 8.800 8.800M12 4.500V2M9.500 2h5'), record: s('M12 3a9 9 0 1 1 0 18 9 9 0 0 1 0-18z') + f('M12 7.500a4.500 4.500 0 1 1 0 9 4.500 4.500 0 0 1 0-9z'), scan: s('M3 8V6a3 3 0 0 1 3-3h2M16 3h2a3 3 0 0 1 3 3v2M21 16v2a3 3 0 0 1-3 3h-2M8 21H6a3 3 0 0 1-3-3v-2M7.500 9h9M7.500 12.500h9M7.500 16h5'),
  note: f('M20.500 2.600v13.200a3.300 3.300 0 1 1-2-3V7l-8.500 2v9.600a3.300 3.300 0 1 1-2-3V5.500c0-.7.500-1.200 1.100-1.400l10-2.300c.8-.2 1.400.2 1.400.8z'), write: f('M4 3h11.500l-2 2.200H5.200v13.600h13.600v-7.800L21 8.700V20a1.500 1.500 0 0 1-1.500 1.500h-15A1.500 1.500 0 0 1 3 20V4.500A1.500 1.500 0 0 1 4.500 3zM19 2.200l2.800 2.800-9.600 9.600-3.400.7.700-3.400z'),
  up: s('M12 20.500V4M5.500 10.500 12 4l6.500 6.500'), down: s('M12 3.500V20M5.500 13.500 12 20l6.500-6.500'), book: f('M3 4.500c3-1.300 6-1 8.200.7v15c-2.200-1.500-5.200-1.800-8.200-.7zM21 4.500c-3-1.300-6-1-8.200.7v15c2.200-1.500 5.200-1.800 8.200-.7z'), full: s('M14 3.500h6.500V10M20 4l-6.500 6.500M10 20.500H3.500V14M4 20l6.500-6.500'),
  rewind: s('M12 4.500a8 8 0 1 1-7.700 5.800M12.500 1.500l-3 3 3 3'), skip: s('M12 4.500a8 8 0 1 0 7.700 5.800M11.500 1.500l3 3-3 3'), laptop: f('M6 5h12a2 2 0 0 1 2 2v8.500H4V7a2 2 0 0 1 2-2zM1.500 17h21v.500a2 2 0 0 1-2 2h-17a2 2 0 0 1-2-2z'), info: s('M12 3a9 9 0 1 1 0 18 9 9 0 0 1 0-18zM12 11v5.500M12 7.500h0').replace('"s"', '"s thin"'),
  wifi: f('M12 5c4 0 7.600 1.600 10.300 4.200l-2 2A11.800 11.800 0 0 0 12 7.800c-3.200 0-6.100 1.300-8.300 3.400l-2-2A14.700 14.700 0 0 1 12 5zM12 10.300c2.500 0 4.800 1 6.500 2.700l-2 2a6.400 6.400 0 0 0-9 0l-2-2A9.200 9.200 0 0 1 12 10.300zM12 15.600c1.100 0 2 .4 2.700 1.100L12 19.500l-2.700-2.800c.7-.7 1.600-1.100 2.700-1.100z'), heart: f('M12 21C5.500 16.500 2 12.800 2 8.700 2 5.700 4.300 3.500 7 3.500c2 0 3.900 1.100 5 3 1.100-1.900 3-3 5-3 2.700 0 5 2.200 5 5.200 0 4.100-3.500 7.800-10 12.300z'),
}
const symbol = name => `<svg class="sym" viewBox="0 0 24 24" aria-hidden="true">${symbols[name] || ''}</svg>`

{
  const C = Computer, root = $('keys'), ui = $('ui')
  const hex = { violet: '8B6CFF', blue: '3D8BFF', cyan: '22D3EE', green: '34D399', lime: 'A3E635', gold: 'FBBF24', orange: 'FB7A3C', red: 'FF5C6C', pink: 'F472B6', grey: 'C9D1E3' }
  const order = Object.keys(hex)

  // MARK: Colours (Theme.swift)
  const look = { mode: 'system', design: 'classic', pattern: 'halftone' }
  // The pad's System is the page's theme.
  const isDark = () => look.mode === 'system' ? document.documentElement.dataset.theme === 'dark' : look.mode !== 'light'
  const designs = { classic: { corner: .26, height: 1 }, pebble: { corner: .4, height: 1 }, porcelain: { corner: .26, height: 1 }, outline: { corner: .22, height: .8 } }
  const softened = { '8B6CFF': '9479FF', '3D8BFF': '4C93FF', '22D3EE': '45C9E3', '34D399': '4CCB9A', 'A3E635': 'AEDB57', 'FBBF24': 'F9C64E', 'FB7A3C': 'FA8A54', 'FF5C6C': 'FB6C7A', 'F472B6': 'F083BB' }
  const rgb = h => [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16) / 255)
  const css = c => `rgb(${c.map(v => Math.round(clamp(v, 0, 1) * 255)).join(' ')})`
  const blend = (a, b, by) => a.map((v, i) => v + (b[i] - v) * by), mixed = (c, to, by) => blend(c, [to, to, to], by)
  const luma = ([r, g, b]) => .299 * r + .587 * g + .114 * b
  const full = (h, dark) => rgb(dark ? h : softened[h] || h)
  /// A darker, richer version. Yellows lean towards orange, as plain darkening turns them muddy.
  function deepened([r, g, b], level) {
    const max = Math.max(r, g, b), d = max - Math.min(r, g, b)
    let h = d ? (max === r ? ((g - b) / d + 6) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4) / 6 : 0
    const yellow = Math.max(0, 1 - Math.abs(h - .13) / .06), sat = Math.min(1, (max ? d / max : 0) * 1.2), v = max * level * (1 + .19 * yellow)
    h = (h - .035 * yellow + 1) % 1
    const at = n => { const k = (n + h * 6) % 6; return v - v * sat * Math.max(0, Math.min(k, 4 - k, 1)) }
    return [at(5), at(3), at(1)]
  }
  const line = h => isDark() ? full(h, true) : deepened(full(h, false), .76)
  function keycap(h, design = look.design) {
    const dark = isDark(), oled = look.mode === 'oled', tint = full(h, false), deep = full(h, true), pick = (l, d) => dark ? d : l
    const rest = deepened(deep, oled ? .34 : .5), ink = luma(tint) > .3 ? mixed(tint, 0, .8) : mixed(tint, 1, .88)
    const legible = () => { let l = .76; while (l > .3 && luma(deepened(tint, l)) > .4) l -= .04; return deepened(tint, l) }
    const c = { pressed: pick(mixed(tint, 1, .22), deep), rim: pick(tint, mixed(deep, 0, .14)), pressedink: ink, border: pick(deepened(tint, .7), deepened(deep, oled ? .55 : .75)) }
    if (design === 'porcelain') {
      const light = rgb('FBFBFD'), charcoal = rgb(oled ? '17171B' : '2A2A31')
      return { ...c, top: pick(light, charcoal), editing: pick(blend(light, tint, .16), blend(charcoal, deep, .14)), edge: pick([1, 1, 1], mixed(charcoal, 1, .14)), side: pick(rgb('BFC0CB'), mixed(charcoal, 0, .5)), ink: pick(legible(), mixed(deep, 1, .15)) }
    }
    if (design === 'outline') return { ...c, top: pick(mixed(tint, 1, .93), deepened(deep, oled ? .08 : .16)), editing: pick(mixed(tint, 1, .74), deepened(deep, oled ? .18 : .27)), edge: c.border, side: c.border, ink: pick(legible(), mixed(deep, 1, .3)) }
    return { ...c, top: pick(tint, rest), editing: pick(mixed(tint, 0, .14), deepened(deep, oled ? .27 : .4)), edge: pick(mixed(tint, 1, .42), mixed(rest, 1, .2)), side: pick(deepened(tint, .64), deepened(deep, oled ? .18 : .28)), ink: pick(ink, mixed(deep, 1, .65)) }
  }
  /// Everything with a colour of its own says so in `data-hex`, so a change of look only has to go round them again.
  function dress(el) {
    const h = el.dataset.hex, design = el.dataset.design || look.design
    for (const [k, v] of Object.entries(keycap(h, design))) el.style.setProperty('--' + k, css(v))
    el.style.setProperty('--line', css(line(h)))
    // Selected pills keep the classic colours, as a pale cap's wouldn't show.
    const classic = keycap(h, 'classic')
    el.style.setProperty('--fill', css(classic.top)); el.style.setProperty('--fillink', css(classic.ink))
    if (el.dataset.design) el.dataset.look = design
  }
  const wear = (el, h) => { el.dataset.hex = h; dress(el); return el }
  const backdrop = h => look.mode === 'oled' ? [0, 0, 0] : blend(rgb(isDark() ? '0C0C10' : 'EDEDF2'), full(h, isDark()), isDark() ? .09 : .13)
  function repaint() {
    root.dataset.look = look.design; root.classList.toggle('dark', isDark()); root.classList.toggle('oled', look.mode === 'oled')
    ui.querySelectorAll('[data-hex]').forEach(dress)
    ui.style.setProperty('--back', css(backdrop(pages[current].tint)))
    drawPattern(); layout()
  }
  addEventListener('themechange', () => repaint())

  // MARK: Background (PadBackground.swift)
  const patterns = ['halftone', 'waves', 'ripples', 'crosses', 'weave', 'sprinkles', 'plain']
  const strengths = { halftone: .045, weave: .045, waves: .05, ripples: .05, crosses: .07, sprinkles: .07, plain: 0 }
  function pattern(canvas, w, h, kind, preview) {
    const sharp = devicePixelRatio * zoom, k = preview ? .6 : 1, g = canvas.getContext('2d')
    canvas.width = w * sharp; canvas.height = h * sharp
    g.scale(sharp * k, sharp * k); w /= k; h /= k
    const ink = `rgb(${isDark() ? '255 255 255' : '0 0 0'} / ${strengths[kind] * (preview ? 3.5 : 1)})`
    g.fillStyle = g.strokeStyle = ink; g.lineCap = g.lineJoin = 'round'; g.lineWidth = kind === 'weave' || kind === 'sprinkles' ? 2 : 1.5
    const { sin, cos, PI, hypot } = Math, to = (x, y) => g.lineTo(x, y), from = (x, y) => g.moveTo(x, y)
    const grid = (across, down, shifted, put) => { for (let r = 0; r <= h / down; r++) for (let c = 0; c <= w / across; c++) put((c + .5) * across + (shifted && r % 2 ? across / 2 : 0), (r + .5) * down, c, r) }
    g.beginPath()
    if (kind === 'halftone') grid(15, 15 * .866, true, (x, y) => {
      const wave = sin((x * .55 + y) / 105) + .6 * sin((x - y * .45) / 150 + 1.2), swell = Math.max(0, (wave + .5) / 2.1)
      if (swell <= .03) return
      const r = (.8 + 4.4 * swell) / 2
      from(x + r, y); g.arc(x, y, r, 0, 7)
    })
    if (kind === 'waves') for (let start = -40; start < h + 40; start += 17) for (let x = -8; x <= w + 8; x += 8) { const y = start + 11 * sin(x / 62 + start / 130) + 7 * sin(x / 141 - start / 57); x < 0 ? from(x, y) : to(x, y) }
    if (kind === 'ripples') { const cx = w * .92, cy = h * 1.04; for (let r = 24; r < hypot(cx, cy) + 20; r += 24) { const n = Math.max(r / 5 | 0, 24); for (let i = 0; i <= n; i++) { const a = PI * (.9 + 1.2 * i / n), q = r + 5 * sin(a * 5 + r / 90) + 3 * sin(a * 9 - r / 60); i ? to(cx + cos(a) * q, cy + sin(a) * q) : from(cx + cos(a) * q, cy + sin(a) * q) } } }
    if (kind === 'crosses') grid(30, 26, true, (x, y) => { from(x - 3, y); to(x + 3, y); from(x, y - 3); to(x, y + 3) })
    if (kind === 'weave') grid(18, 18, false, (x, y, c, r) => { for (const d of [-3, 3]) (c + r) % 2 ? (from(x + d, y - 5), to(x + d, y + 5)) : (from(x - 5, y + d), to(x + 5, y + d)) })
    if (kind === 'sprinkles') grid(27, 27, true, (x, y, c, r) => { const rnd = n => { const v = sin(c * 127.1 + r * 311.7 + n * 74.7) * 43758.5453; return v - Math.floor(v) }, a = rnd(3) * PI, mx = x + (rnd(1) - .5) * 14, my = y + (rnd(2) - .5) * 14; from(mx - cos(a) * 3.5, my - sin(a) * 3.5); to(mx + cos(a) * 3.5, my + sin(a) * 3.5) })
    kind === 'halftone' ? g.fill() : g.stroke()
  }

  // MARK: Pages
  const key = (name, sym, tint, feel, combo, act, more = {}) => ({ name, symbol: sym, tint: hex[tint] || tint, feel, combo, act, ...more })
  const from = (set, ...list) => list.map(([name, sym, tint, feel, combo, more]) => key(name, sym, tint, feel, combo, () => set[name](), more))
  const { Notes, Browser, Music, Call, Desk, Film } = C, pc = (mac, other) => isApple ? mac : other
  const undo = { combo: [mod, shift, 'Z'], act: () => Notes.Redo(), says: pc('⇧⌘Z', 'Ctrl+Shift+Z') }
  const reopen = { combo: [mod, shift, 'T'], act: () => Browser.reopen(), says: 'Reopen Tab' }
  let pages = [
    { name: 'Desk', symbol: 'desk', tint: hex.blue, columns: 2, start: 'Start Work', keys: from(Desk,
      ['Start Work', 'rocket', 'gold', 'thock', []], ['Movie Night', 'film', 'red', 'thock', []], ['Switch App', 'switch', 'orange', 'tactile', pc(['⌘', 'Tab'], ['Alt', 'Tab'])],
      ['Search', 'search', 'violet', 'glass', pc(['⌘', 'Space'], ['Win', 'S'])], ['Screenshot', 'shot', 'pink', 'thock', pc(['⌘', '⇧', '3'], ['PrtSc'])], ['Desktop', 'desk', 'cyan', 'tactile', pc(['fn', 'F11'], ['Win', 'D'])]) },
    { name: 'Essentials', symbol: 'star', tint: hex.violet, columns: 3, start: 'Copy', keys: [
      ...from(Notes, ['Copy', 'copy', 'blue', 'tactile', [mod, 'C']], ['Paste', 'paste', 'blue', 'tactile', [mod, 'V']], ['Undo', 'undo', 'gold', 'clicky', [mod, 'Z'], { hold: undo }], ['Save', 'save', 'green', 'thock', [mod, 'S']]).map(k => ({ ...k, app: 'notes' })),
      ...from(Browser, ['New Tab', 'newtab', 'green', 'glass', [mod, 'T']], ['Close Tab', 'close', 'red', 'clicky', [mod, 'W'], { hold: reopen }], ['Find', 'find', 'violet', 'glass', [mod, 'F']]).map(k => ({ ...k, app: 'browser' })),
      ...from(Desk, ['Search', 'search', 'violet', 'glass', pc(['⌘', 'Space'], ['Win', 'S'])], ['Switch App', 'switch', 'orange', 'tactile', pc(['⌘', 'Tab'], ['Alt', 'Tab'])], ['Screenshot', 'shot', 'pink', 'thock', pc(['⌘', '⇧', '4'], ['PrtSc'])]),
      ...from(Music, ['Play', 'play', 'pink', 'thock', ['⏯']], ['Mute', 'mute', 'red', 'clicky', ['Mute'], { mutes: true }])] },
    { name: 'Writing', symbol: 'pencil', tint: hex.gold, app: 'notes', columns: 2, start: 'Reply', keys: from(Notes,
      ['Reply', 'chat', 'violet', 'thock', ['Text']], ['Undo', 'undo', 'gold', 'clicky', [mod, 'Z'], { hold: undo }], ['Select All', 'all', 'green', 'glass', [mod, 'A']],
      ['Bold', 'bold', 'violet', 'tactile', [mod, 'B']], ['Italic', 'italic', 'violet', 'tactile', [mod, 'I']], ['Underline', 'underline', 'violet', 'tactile', [mod, 'U']]) },
    { name: 'Browsing', symbol: 'globe', tint: hex.green, app: 'browser', columns: 2, start: 'Find', keys: from(Browser,
      ['New Tab', 'newtab', 'green', 'glass', [mod, 'T']], ['Close Tab', 'close', 'red', 'clicky', [mod, 'W'], { hold: reopen }], ['Next Tab', 'tabs', 'blue', 'tactile', ['Ctrl', 'Tab']],
      ['Find', 'find', 'violet', 'glass', [mod, 'F']], ['Bigger', 'bigger', 'pink', 'bubble', [mod, '+'], { hold: { combo: [mod, '0'], act: () => Browser.zoomOut(), says: 'Normal size' } }], ['Daily Duck', 'duck', 'gold', 'thock', ['Open']]) },
    { name: 'Media', symbol: 'triangle', tint: hex.pink, app: 'music', columns: 2, start: 'Play', keys: from(Music,
      ['Play', 'play', 'pink', 'thock', ['⏯']], ['Mute', 'mute', 'red', 'clicky', ['Mute'], { mutes: true }], ['Previous', 'prev', 'violet', 'glass', ['⏮']], ['Next', 'next', 'violet', 'glass', ['⏭']]) },
    { name: 'Call', symbol: 'camera', tint: hex.blue, app: 'call', columns: 2, start: 'Raise Hand', keys: from(Call,
      ['Mute', 'mic', 'red', 'clicky', zoomKey(['⌘', '⇧', 'A'], 'A')], ['Camera', 'camera', 'blue', 'clicky', zoomKey(['⌘', '⇧', 'V'], 'V')], ['Raise Hand', 'hand', 'gold', 'bubble', zoomKey(['⌥', 'Y'], 'Y')],
      ['Share Screen', 'switch', 'green', 'thock', zoomKey(['⌘', '⇧', 'S'], 'S')], ['On My Way', 'chat', 'violet', 'glass', ['Text']], ['Leave', 'leave', 'orange', 'thock', zoomKey(['⌘', 'W'], 'Q')]) },
  ]
  /// Ready-made pages offered when adding one.
  const readyMade = [
    { name: 'Reading', symbol: 'book', tint: hex.gold, app: 'browser', columns: 2, start: 'Page Down', keys: [
      key('Page Up', 'up', 'gold', 'thock', ['PgUp'], () => roll(-1)), key('Page Down', 'down', 'gold', 'thock', ['PgDn'], () => roll(1)),
      key('Bigger', 'bigger', 'green', 'bubble', [mod, '+'], () => { Browser.zoomBy(.2); return ['Bigger.', 'Smaller'] }), key('Smaller', 'smaller', 'green', 'bubble', [mod, '−'], () => { Browser.zoomBy(-.2); return ['Smaller.', 'Bigger'] })] },
    { name: 'Watching', symbol: 'film', tint: hex.red, app: 'film', columns: 2, start: 'Play', keys: from(Film,
      ['Play', 'play', 'pink', 'thock', ['Space']], ['Full Screen', 'full', 'blue', 'glass', ['F']], ['Back', 'rewind', 'violet', 'tactile', ['←'], { repeats: true }], ['Forward', 'skip', 'violet', 'tactile', ['→'], { repeats: true }]) },
  ]
  const roll = by => { Browser.view.scrollBy({ top: by * Browser.view.clientHeight * .8, behavior: still.matches ? 'auto' : 'smooth' }); return [by > 0 ? 'Down a page.' : 'Up a page.', by > 0 ? 'Page Up' : 'Page Down'] }
  let current = 0, editing = false, picked = null, sharing = false, deleted = null, follow = true, showsPlaying = true, touches = 0, panesShown = 'both', surface = 'keys', compact = null, zoom = 1

  // MARK: The screen
  const pill = (list, name) => list.map(([id, sym, label]) => `<button type="button" data-${name}="${id}" aria-label="${label}">${symbol(sym)}</button>`).join('')
  ui.innerHTML = `<canvas class="pattern"></canvas>
    <div class="status" aria-hidden="true"><b></b><span></span>${symbol('wifi')}<i></i></div>
    <div class="top"><button type="button" class="pill glass" id="pill"></button>
      <div class="pbar glass" id="pages" role="group" aria-label="Pages of keys"></div>
      <div class="right"><div class="switcher glass" id="panesw" role="group" aria-label="What the pad shows">${pill([['keys', 'grid', 'Keys only'], ['both', 'both', 'Keys and controls'], ['controls', 'dial', 'Controls only']], 'panes')}</div><div class="toolbar glass" id="tools" role="group" aria-label="Tools"></div></div></div>
    <div class="middle"><div class="deck" id="deck"></div><div class="dots"></div>
      <div class="controls"><div class="dialpane"><div class="dialroom"><div class="turn" id="padknob" role="slider" tabindex="0" aria-valuemin="0" aria-valuemax="100"><svg viewBox="-100 -100 200 200" aria-hidden="true"></svg><div class="under"></div><div class="over"><div class="dish"></div></div><div class="point"><i></i></div><div class="lab"></div></div></div><div class="pbar glass" id="dials" role="group" aria-label="What the dial does"></div></div>
        <div class="trackpane"><div class="track glass"></div><div class="clicks"><button type="button" class="glass" data-click="left">Click</button><button type="button" class="glass" data-click="right">Right click</button></div></div></div></div>
    <div class="switcher surfaces glass" id="surfaces" role="group" aria-label="What the pad shows">${pill([['keys', 'grid', 'Keys'], ['dial', 'dial', 'Dial'], ['track', 'touch', 'Trackpad']], 'surface')}</div>
    <div class="scrim"></div><div class="card" role="dialog" aria-modal="false" tabindex="-1"></div>`
  const q = s => ui.querySelector(s), deck = q('.deck'), bar = $('pages'), dials = $('dials'), tools = $('tools')
  { const now = new Date(); q('.status b').textContent = now.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }); q('.status span').textContent = now.toLocaleDateString('en', { weekday: 'short', month: 'short', day: 'numeric' }) }
  const drawPattern = () => { const c = q('.pattern'); pattern(c, ui.clientWidth, ui.clientHeight, look.mode === 'oled' ? 'plain' : look.pattern) }
  /// Small controls are felt, not heard, so here they only ripple.
  const tap = (el, act) => { el.onclick = act; return el }

  // MARK: Where keys go (DeckGrid)
  function arrange(page, W, H) {
    const gap = Math.min(14, Math.max(8, W * .028)), spans = page.keys.length ? page.keys.map(k => k.wide ? 2 : 1) : [1]
    const pack = columns => { let c = 0, r = 0; const slots = spans.map(s => { s = Math.min(s, columns); if (c + s > columns) { c = 0; r++ } const slot = [c, r, s]; c += s; return slot }); return { slots, rows: r + 1 } }
    let best = { columns: page.columns, w: 0, h: 0 }, score = -1
    for (let columns = page.columns; columns <= page.columns * 2; columns++) {
      const { rows } = pack(columns), w = Math.min((W - gap * (columns - 1)) / columns, 240), h = (H - gap * (rows - 1)) / rows
      if (Math.min(w, h) > score + 4) { score = Math.min(w, h); best = { columns, w: Math.max(w, 1), h: Math.max(Math.min(h, w * 1.25), 1) } }
    }
    const { slots, rows } = pack(best.columns), top = Math.max(0, (H - rows * (best.h + gap) + gap) / 2), left = Math.max(0, (W - best.columns * (best.w + gap) + gap) / 2)
    return slots.map(([c, r, s]) => [left + c * (best.w + gap), top + r * (best.h + gap), s * (best.w + gap) - gap, best.h])
  }
  /// The ring round a held key (HoldRing), from the top centre, with the system's continuous corners.
  function ringPath(w, h, radius, round) {
    const r = Math.min(Math.max(radius, 0), Math.min(w, h) / 2 / (round ? 1 : 1.52867))
    let d = `M${w / 2} 0`
    for (const [x, y, ix, iy, ax, ay] of [[w, 0, 1, 0, 0, 1], [w, h, 0, 1, -1, 0], [0, h, -1, 0, 0, -1], [0, 0, 0, -1, 1, 0]]) {
      const at = (before, after) => `${(x + (ax * after - ix * before) * r).toFixed(2)} ${(y + (ay * after - iy * before) * r).toFixed(2)}`
      d += round ? `L${at(1, 0)}A${r} ${r} 0 0 1 ${at(0, 1)}`
        : `L${at(1.52867, 0)}C${at(1.08849, 0)} ${at(.86841, 0)} ${at(.63149, .07491)}C${at(.37282, .16906)} ${at(.16906, .37282)} ${at(.07491, .63149)}C${at(0, .86841)} ${at(0, 1.08849)} ${at(0, 1.52867)}`
    }
    return d + 'Z'
  }
  /// Sizes a key's parts from its shorter side, as KeyFace does.
  function size(el, w, h) {
    const side = Math.min(w, h), d = designs[el.dataset.design || look.design], depth = Math.min(Math.max(side * .1, 5), 14) * d.height, rim = Math.min(Math.max(side * .07, 7), 15)
    const row = w > h * 1.9, tile = !row && side >= 96 && look.design !== 'pebble', set = (k, v) => el.style.setProperty(k, v + 'px')
    set('--s', side); set('--depth', depth); set('--inset', rim); set('--r', side * d.corner); el.style.width = w + 'px'; el.style.height = h + 'px'
    el.classList.toggle('tiled', tile); el.classList.toggle('flat', row); el.classList.toggle('bare', side <= (row ? 40 : 52))
    set('--name', row ? Math.max(11, Math.min(side * .16, 17)) : tile ? Math.min(side * .125, 22) : Math.max(10, side * .135))
    const path = el.querySelector('.ring path')
    if (path) {
      path.setAttribute('d', ringPath(w - rim, h - depth - rim, side * d.corner - rim / 2, look.design === 'pebble'))
      el.style.setProperty('--rest', w * .16 / (2 * (w + h)))
    }
    // Long names shrink a little before they are cut off.
    const name = el.querySelector('.name')
    if (name) { name.style.fontSize = ''; const over = name.scrollWidth / Math.max(name.clientWidth, 1); name.style.fontSize = over > 1 ? `calc(var(--name) * ${Math.max(.6, .98 / over)})` : '' }
  }

  // MARK: Keys
  const nodes = new Map()
  const face = k => `<span class="side"></span><span class="cap"><span class="dish"></span><span class="content">${k.image ? `<span class="appicon" style="background:${k.image}">${icon(k.symbol)}</span>` : symbol(k.symbol)}<span class="name"></span></span><svg class="ring" aria-hidden="true"><path pathLength="1"/></svg>${k.mutes ? `<i class="muted-badge">${symbol('mute')}</i>` : ''}</span><i class="badge">${symbol('pencil')}</i>`
  /// Only for previews and lists: a key that does nothing by itself.
  function still3(k, w, h, design) {
    const el = make('span', 'pk')
    el.innerHTML = face(k)
    if (design) el.dataset.design = design
    wear(el, k.tint); el.querySelector('.name').textContent = k.name || ''
    el.classList.toggle('holds', !!(k.hold || k.repeats))
    size(el, w, h)
    return el
  }
  const mini = (sym, h, n = 32) => `<span class="mini" data-hex="${h}" style="--n:${n}px">${sym.length > 0 && symbols[sym] ? symbol(sym) : `<b>${sym}</b>`}</span>`
  const holdTime = 450
  function node(k) {
    if (nodes.has(k)) return nodes.get(k)
    const el = make('button', 'pk', face(k))
    nodes.set(k, el)
    refresh(k)
    el.dataset.k = k.name
    let timer, beat, fired = false, on = false
    const lift = quiet => {
      if (!on) return
      on = false; touches--
      clearTimeout(timer); clearInterval(beat); el.classList.remove('down', 'charging')
      if (!quiet) Sound.play(k.feel, true)
    }
    const land = () => {
      if (on || editing) return
      on = true; touches++; fired = false
      el.classList.add('down')
      Sound.play(k.feel)
      const r = el.getBoundingClientRect()
      Sea.ripple(r.left + r.width / 2, r.top + r.height / 2, .9, '#' + k.tint)
      if (k.hold) {
        el.classList.add('charging')
        timer = setTimeout(() => { fired = true; el.classList.remove('charging'); Sound.play(k.feel, true); press(k, true) }, holdTime)
      } else if (k.repeats) timer = setTimeout(() => { fired = true; el.classList.add('charging'); beat = setInterval(() => press(k, false, true), 160); C.done('hold') }, 300)
    }
    el.lift = () => { lift(true); fired = true }
    el.addEventListener('pointerdown', e => { if (!e.button) land() })
    for (const type of ['pointerup', 'pointerleave', 'pointercancel', 'blur']) el.addEventListener(type, () => lift())
    el.addEventListener('keydown', e => { if (e.key === ' ' && !e.repeat) land() })
    el.addEventListener('keyup', () => lift())
    el.addEventListener('contextmenu', e => e.preventDefault())
    el.onclick = () => {
      if (el.moved) { el.moved = false; return }
      if (picked) { picked.has(k) ? picked.delete(k) : picked.add(k); el.classList.toggle('picked', picked.has(k)); toolbar(); return }
      if (editing) return editKey(k)
      if (!fired) press(k)
      fired = false
    }
    dragging(el, k)
    return el
  }
  function refresh(k) {
    const el = nodes.get(k)
    if (!el) return
    el.innerHTML = face(k); wear(el, k.tint)
    el.querySelector('.name').textContent = k.name
    el.classList.toggle('holds', !!(k.hold || k.repeats)); el.dataset.k = k.name
    if (k.mutes) el.dataset.mutes = ''
    if (k.hold) el.setAttribute('aria-description', 'Hold for a second action')
    el.style.setProperty('--start', -Math.random() * .66 + 's')
    showClock(k)
  }
  function press(k, held, again) {
    C.halt()
    if (k.name !== 'Search') C.hideSearch()
    const app = k.app || (!k.own && pages[current].app)
    // It came up because of a key here, so the page stays put.
    if (app && C.front() !== app) { C.open(app, { follow: false }); pillText() }
    if (app) C.desktop.classList.remove('bare')
    if (held) C.done('hold')
    const said = (held ? k.hold : k).act()
    if (!Array.isArray(said)) return
    C.say(held ? k.hold.combo : k.combo, said[0])
    if (!again) C.hint(said[1])
  }

  // MARK: Pager (Pager and PageTurn.swift). Pages lie side by side and follow the finger.
  let offset = 0
  function render() {
    current = Math.min(current, pages.length - 1)
    deck.replaceChildren(...pages.map(page => {
      const el = page.el ??= make('div', 'sheetpage')
      if (page.keys.length || editing) el.replaceChildren(...page.keys.map(node))
      else {
        const b = make('button', 'empty glass', `<i>${symbol('plus')}</i><b>Add your first key</b><span>Pick what it does. That’s it.</span>`)
        b.onclick = () => newKey()
        el.replaceChildren(wear(b, page.tint))
      }
      return el
    }))
    pageBar(); layout(); travel()
  }
  function travel(x = 0, moving) {
    offset = x
    deck.classList.toggle('dragging', !!moving)
    pages.forEach((p, i) => { p.el.style.translate = `calc(${(i - current) * 100}% + ${(i - current) * 28 + x}px) 0`; p.el.inert = i !== current; p.el.style.visibility = Math.abs(i - current) < 2 ? '' : 'hidden' })
  }
  function layout() {
    const w = deck.clientWidth, h = deck.clientHeight
    if (!w || !h) return
    for (const page of pages) {
      const frames = arrange(page, w, h)
      page.frames = frames
      page.keys.forEach((k, i) => { const el = node(k); if (el.lifted) return; const [x, y, kw, kh] = frames[i]; el.style.left = x + 'px'; el.style.top = y + 'px'; size(el, kw, kh) })
    }
  }
  function turnTo(n) {
    if (!pages[n]) return
    current = n
    travel(); mark()
    ui.style.setProperty('--back', css(backdrop(pages[n].tint)))
    if (picked) { picked.clear(); deck.querySelectorAll('.picked').forEach(el => el.classList.remove('picked')); toolbar() }
  }
  /// Someone chose a page, so its app comes along.
  function choose(n) {
    C.halt(); clearTimeout(followed); turnTo(n)
    const page = pages[n]
    if (editing) return
    if (page.app) C.open(page.app, { follow: false })
    C.say([], page.app ? `The ${page.name} page. It’s linked, so it comes up whenever ${C.apps[page.app].name} does.` : `The ${page.name} page. Swipe the keys to change page.`)
    C.hint(page.start)
  }
  let followed
  /// Pages follow the app in front, but never while a key is touched or something is being changed.
  C.fronted = () => {
    clearTimeout(followed)
    pillText()
    if (!follow || editing || card.classList.contains('on')) return
    const n = pages.findIndex(p => p.app && p.app === C.front())
    if (n >= 0 && n !== current) followed = setTimeout(() => { if (touches) return C.fronted(); turnTo(n); if (!ui.querySelector('.sheetpage:not([inert]) .hinted')) C.hint(pages[n].start) }, 420)
  }
  C.hint = name => {
    root.querySelectorAll('.hinted').forEach(el => el.classList.remove('hinted'))
    if (!name) return
    const el = nodes.get(pages[current].keys.find(k => k.name === name)) || ui.querySelector(`#tools [aria-label="${name}"]`)
    el?.classList.add('hinted')
  }

  // Swiping, and touching and holding the background to edit.
  {
    let start = null, swiping = false, hold
    deck.addEventListener('pointerdown', e => {
      if (e.button || !e.isPrimary) return
      start = { x: e.clientX, y: e.clientY, t: e.timeStamp, key: e.target.closest('.pk'), id: e.pointerId }; swiping = false
    })
    deck.addEventListener('pointermove', e => {
      if (!start || e.pointerId !== start.id || start.key?.lifted) return
      const dx = (e.clientX - start.x) / zoom, dy = (e.clientY - start.y) / zoom
      if (!swiping && Math.abs(dx) > 14 && Math.abs(dx) > Math.abs(dy) * 1.4 && (!start.key || e.timeStamp - start.t < 250 || !editing)) {
        swiping = true; start.key?.lift(); start.key && (start.key.moved = true); deck.setPointerCapture(e.pointerId); clearTimeout(hold)
      }
      if (swiping) travel(!pages[current - Math.sign(dx)] ? dx / 3 : dx, true)
    })
    const end = e => {
      if (!start || e.pointerId !== start.id) return
      const dx = (e.clientX - start.x) / zoom, key = start.key, quick = Math.abs(dx) / Math.max(e.timeStamp - start.t, 1) > .4
      if (swiping) {
        const to = current - Math.sign(dx)
        if (e.type === 'pointerup' && pages[to] && (quick || Math.abs(dx) > deck.clientWidth * .3)) choose(to); else travel()
        // The click that follows letting go.
        setTimeout(() => { if (key) key.moved = false })
      }
      start = null; swiping = false
    }
    deck.addEventListener('pointerup', end); deck.addEventListener('pointercancel', end)
    let at
    ui.addEventListener('pointerdown', e => {
      if (e.button || e.target.closest('button, .turn, .track, .pbar, .card, .scrim, .glass')) return
      at = [e.clientX, e.clientY]
      let held = false
      hold = setTimeout(() => { held = true; setEditing(true) }, 400)
      const up = () => { clearTimeout(hold); ui.removeEventListener('pointerup', up); ui.removeEventListener('pointerleave', up); if (at && !held && !swiping && editing) setEditing(false); at = null }
      ui.addEventListener('pointerup', up); ui.addEventListener('pointerleave', up)
    })
    ui.addEventListener('pointermove', e => { if (at && Math.hypot(e.clientX - at[0], e.clientY - at[1]) > 8) { clearTimeout(hold); at = null } })
  }

  // MARK: Moving keys (KeyDrag.swift)
  function dragging(el, k) {
    let timer, from
    const page = () => pages.find(p => p.keys.includes(k))
    el.addEventListener('pointerdown', e => {
      if (!editing || picked || e.button) return
      const r = el.getBoundingClientRect()
      from = { x: e.clientX, y: e.clientY, dx: e.clientX - r.left, dy: e.clientY - r.top, id: e.pointerId }
      timer = setTimeout(() => { el.lifted = true; el.moved = true; el.setPointerCapture(from.id); el.classList.add('lifted') }, 180)
    })
    el.addEventListener('pointermove', e => {
      if (!from) return
      if (!el.lifted) { if (Math.hypot(e.clientX - from.x, e.clientY - from.y) > 10) { clearTimeout(timer); from = null } return }
      const r = deck.getBoundingClientRect(), x = (e.clientX - from.dx - r.left) / zoom, y = (e.clientY - from.dy - r.top) / zoom
      el.style.left = x + 'px'; el.style.top = y + 'px'
      const over = document.elementsFromPoint(e.clientX, e.clientY).find(n => n.dataset?.page)
      bar.querySelectorAll('.target').forEach(b => b.classList.remove('target')); over?.classList.add('target')
      if (over) return
      const p = page(), cx = x + el.offsetWidth / 2, cy = y + el.offsetHeight / 2
      let near = 0, best = Infinity
      p.frames.forEach(([fx, fy, w, h], i) => { const d = Math.hypot(fx + w / 2 - cx, fy + h / 2 - cy); if (d < best) { best = d; near = i } })
      const now = p.keys.indexOf(k)
      if (near !== now) { p.keys.splice(near, 0, p.keys.splice(now, 1)[0]); layout() }
    })
    const drop = () => {
      clearTimeout(timer)
      if (!from) return
      from = null
      if (!el.lifted) return
      el.lifted = false; el.classList.remove('lifted')
      const target = bar.querySelector('.target')
      if (target) { target.classList.remove('target'); const n = +target.dataset.page, p = page(); if (pages[n] !== p) { p.keys.splice(p.keys.indexOf(k), 1); pages[n].keys.push(k); render(); turnTo(n) } }
      layout()
      C.done('edit'); C.say([], 'Moved. Tap ✓ or the background when you’re done.')
      setTimeout(() => { el.moved = false })
    }
    el.addEventListener('pointerup', drop); el.addEventListener('pointercancel', drop)
  }

  // MARK: Bars. One pill slides between the choices, by tapping or by holding and sliding along.
  function slider(el, name, pick) {
    let down = false, slid = false
    const over = e => { const b = [...el.children].filter(b => b.dataset[name] !== undefined); let best = null, gap = Infinity; for (const n of b) { const r = n.getBoundingClientRect(), d = Math.max(r.left - e.clientX, e.clientX - r.right, 0); if (d < gap) { gap = d; best = n } } return best }
    el.addEventListener('pointerdown', e => { if (!e.button) { down = [e.clientX, e.pointerId]; slid = false } })
    el.addEventListener('pointermove', e => {
      if (!down || (!slid && Math.abs(e.clientX - down[0]) < 8)) return
      if (!slid) { slid = true; el.setPointerCapture(down[1]) }
      const b = over(e)
      if (b && !b.classList.contains('on')) pick(b.dataset[name])
    })
    for (const type of ['pointerup', 'pointercancel']) el.addEventListener(type, () => { down = false; setTimeout(() => { slid = false }) })
    el.addEventListener('click', e => { const b = e.target.closest('button'); if (!slid && b && b.dataset[name] !== undefined) pick(b.dataset[name], true) })
  }
  /// Moves the pill under the chosen button.
  function settle(el) {
    const on = el.querySelector('.on')
    let blob = el.querySelector('.blob')
    if (!blob) { blob = make('span', 'blob'); el.prepend(blob) }
    if (!on || !on.offsetWidth) return
    blob.style.left = on.offsetLeft + 'px'; blob.style.width = on.offsetWidth + 'px'
    blob.style.background = on.dataset.hex ? on.style.getPropertyValue('--fill') : 'var(--solid)'
  }
  /// Names go first, then all but the current one's, then that one too (ViewThatFits).
  function squeeze(el, room) {
    for (const names of ['all', 'one', 'none', 'tight']) { el.dataset.names = names; if (el.scrollWidth <= room && el.offsetWidth <= room) break }
    settle(el)
  }
  function pageBar() {
    bar.replaceChildren(...pages.map((p, i) => { const b = make('button', '', symbol(p.symbol) + '<span></span>'); b.dataset.page = i; b.setAttribute('aria-label', p.name); b.lastChild.textContent = p.name; return wear(b, p.tint) }))
    if (editing) { const b = make('button', 'add', symbol('plus')); b.setAttribute('aria-label', 'Add page'); b.onclick = newPage; bar.append(b) }
    mark()
  }
  function mark() {
    ;[...bar.querySelectorAll('[data-page]')].forEach((b, i) => { b.classList.toggle('on', i === current); b.setAttribute('aria-pressed', i === current) })
    fit()
  }
  slider(bar, 'page', n => { if (+n !== current) choose(+n) })

  // MARK: Fitting the screen (RootView.swift)
  function fit() {
    zoom = parseFloat(getComputedStyle(root).getPropertyValue('--z')) || 1
    const w = ui.clientWidth, h = ui.clientHeight, small = w < 620 || h < 440
    if (small !== compact) { compact = small; root.classList.toggle('compact', small); showPanes() }
    const top = q('.top'), beside = !compact && panesShown === 'both' ? Math.min(380, w * .34) + 28 : 0
    top.classList.remove('stacked')
    if (compact) { bar.style.left = ''; squeeze(bar, w - 28) } else {
      const left = $('pill').offsetWidth + 10, right = top.clientWidth - q('.right').offsetWidth - 10
      squeeze(bar, right - left)
      bar.style.left = Math.max(left, Math.min((top.clientWidth - beside - bar.offsetWidth) / 2, right - bar.offsetWidth)) + 'px'
      // Too narrow even as icons: the pages take a row of their own, clear of the buttons.
      if (bar.offsetWidth > right - left) { top.classList.add('stacked'); bar.style.left = ''; squeeze(bar, top.clientWidth) }
    }
    squeeze(dials, q('.dialpane').clientWidth || 200)
    settle($('panesw')); settle($('surfaces'))
  }
  function showPanes() {
    // Editing always shows the keys.
    const p = editing && panesShown === 'controls' ? 'both' : panesShown, sf = editing ? 'keys' : surface
    root.dataset.panes = compact ? 'keys' : p; root.dataset.surface = compact ? sf : ''
    for (const [el, name, value] of [[$('panesw'), 'panes', panesShown], [$('surfaces'), 'surface', sf]]) for (const b of el.querySelectorAll('button')) { b.classList.toggle('on', b.dataset[name] === value); b.setAttribute('aria-pressed', b.dataset[name] === value) }
    fit(); requestAnimationFrame(() => { layout(); dialSize() })
  }
  slider($('panesw'), 'panes', p => { panesShown = p; showPanes(); C.say([], { keys: 'Only the keys.', both: 'Keys beside the dial and trackpad.', controls: 'Only the dial and trackpad.' }[p]) })
  slider($('surfaces'), 'surface', s => { surface = s; showPanes(); if (s === 'dial') C.say([], 'Spin it. A flick keeps it going.'); if (s === 'track') C.say([], 'Drag to move the pointer. Tap to click.') })
  /// Brings the dial or the trackpad into view, wherever this layout keeps it.
  function reveal(what) { closeCard(); setEditing(false); if (compact) surface = what; else if (panesShown === 'keys') panesShown = 'both'; showPanes(); C.hint(); q(what === 'dial' ? '.turn' : '.trackpane .track').classList.add('hinted') }

  // MARK: Toolbar
  function toolbar() {
    const b = (sym, label, act, cls = '') => { const el = make('button', cls, symbol(sym)); el.setAttribute('aria-label', label); return tap(el, act) }
    const list = []
    if (picked) {
      const n = picked.size, go = make('button', 'count' + (n || sharing ? ' ready' : ''))
      go.textContent = sharing ? n ? `Share ${n}` : 'Share page' : n ? `Delete ${n}` : 'Tap keys'
      go.disabled = !n && !sharing; wear(go, sharing ? hex.blue : hex.red)
      go.onclick = sharing ? () => { const name = `${pages[current].name}.macropad`, r = go.getBoundingClientRect(); pick(null); C.done('edit'); fly(r, 'share', hex.blue, () => { C.save(name, 'file', 'blue', 'From your iPad'); C.say([], 'Anyone with Cuepad can add these keys.') }) }
        : () => { deleted = pages.map(p => [p, [...p.keys]]); for (const p of pages) p.keys = p.keys.filter(k => !picked.has(k)); pick(null); render(); toolbar(); C.say([], 'Deleted. The arrow brings them back.') }
      list.push(b('close', 'Cancel', () => pick(null)), go)
    } else if (editing) {
      list.push(b('sliders', 'Page settings', () => pageSettings()), b('plus', 'Add key', () => newKey()))
      if (pages[current].keys.length) list.push(b('share', 'Share keys', () => pick(true)), b('trash', 'Delete keys', () => pick(false)))
      if (deleted) list.push(b('undo', 'Undo delete', () => { for (const [p, keys] of deleted) p.keys = keys; deleted = null; render(); toolbar() }))
      list.push(b('check', 'Done editing', () => setEditing(false), 'solid'))
    } else list.push(b('plus', 'Add key', () => newKey()), b('keyboard', 'Keyboard', () => keyboard()), b('updown', 'Send and receive', () => transfer()), b('gear', 'Settings', () => settings()))
    tools.replaceChildren(...list)
    $('panesw').hidden = editing || compact
    fit()
  }
  function pick(share) {
    deck.querySelectorAll('.picked').forEach(el => el.classList.remove('picked'))
    picked = share === null ? null : new Set(); sharing = !!share
    root.classList.toggle('picking', !!picked); root.classList.toggle('sharing', sharing)
    ui.querySelectorAll('.pk .badge').forEach(b => { b.innerHTML = symbol(picked ? 'check' : 'pencil') })
    if (picked) C.say([], sharing ? 'Share the whole page, or tap only some keys.' : 'Tap the keys to delete.')
    toolbar()
  }
  function setEditing(on) {
    if (editing === on) return
    editing = on; C.halt(); C.hint()
    if (!on) { if (picked) pick(null); deleted = null }
    root.classList.toggle('editing', on)
    if (on) { C.done('edit'); C.say([], 'Editing. Drag keys around, or tap one to change it.') } else C.say([], 'Done.')
    render(); toolbar(); showPanes()
  }

  // MARK: Connection pill, which makes way for what's playing
  let away
  function pillText() {
    const el = $('pill'), media = showsPlaying && (Tune.playing || away)
    el.innerHTML = media ? `<span class="art">${Tune.playing ? '' : symbol('pause')}</span><span><b></b><small>The Return Keys</small></span>` : '<i></i><span><b></b><small></small></span>'
    el.querySelector('b').textContent = media ? Tune.name : 'Studio'
    if (!media) el.querySelector('small').textContent = C.front() ? C.apps[C.front()].name : ''
    el.classList.toggle('media', !!media); el.setAttribute('aria-label', media ? 'Now playing' : 'Computers')
    root.style.setProperty('--song', Tune.color)
    if (compact !== null) fit()
  }
  $('pill').onclick = () => $('pill').classList.contains('media') ? playing() : computers()
  Tune.changed = () => {
    clearTimeout(away); away = null
    // Paused, it stays a while and then makes way for the computer's name.
    if (!Tune.playing && $('pill').classList.contains('media')) away = setTimeout(() => { away = null; pillText() }, 20000)
    pillText()
    if (mode.name === 'Volume') dialValue()
    if (card.dataset.kind === 'playing') playing(true)
  }

  // MARK: Dial (DialView.swift)
  const turnView = by => { C.ready('browser'); Browser.view.scrollTop += by * 34 }
  const allDials = [
    { name: 'Volume', symbol: 'volume', tint: hex.pink, fly: true, hint: 'Louder and quieter', turn: by => { Tune.set(Math.round((Tune.volume + by * .04) * 100) / 100); C.showVolume() }, level: () => Tune.volume },
    { name: 'Scroll', symbol: 'scroll', tint: hex.cyan, fly: true, hint: 'Up and down a page, spinning when flicked', turn: turnView },
    { name: 'Zoom', symbol: 'bigger', tint: hex.green, hint: 'Zoom in and out', turn: by => { C.ready('browser'); Browser.zoomBy(by * .06) }, level: () => Browser.zoom },
    { name: 'Tracks', symbol: 'next', tint: hex.violet, hint: 'Next and previous song', turn: by => { Music[by > 0 ? 'Next' : 'Previous'](); C.say([], Tune.name) } },
    { name: 'Tabs', symbol: 'tabs', tint: hex.orange, hint: 'Next and previous tab', turn: () => { C.ready('browser'); Browser['Next Tab']() } },
  ]
  let mounted = allDials.slice(0, 3), mode = mounted[0]
  const knob = $('padknob')
  let angle = 0, clicked = 0, velocity = 0, held = null, coasting = false
  const ticks = Array.from({ length: 72 }, (_, i) => { const l = document.createElementNS('http://www.w3.org/2000/svg', 'line'); l.setAttribute('transform', `rotate(${i * 5})`); knob.firstChild.append(l); return l })
  let lit = []
  function drawTicks() {
    const width = knob.clientWidth || 200, u = 200 / width, now = [], first = Math.round(angle / 5)
    for (let n = first - 8; n <= first + 8; n++) now.push(((n % 72) + 72) % 72)
    for (const i of new Set([...lit, ...now, ...(lit.length ? [] : ticks.keys())])) {
      let gap = ((i * 5 - angle) % 360 + 360) % 360
      const near = Math.max(0, 1 - Math.min(gap, 360 - gap) / 40), l = ticks[i], outer = 100 - 2 * u
      l.setAttribute('y1', -outer); l.setAttribute('y2', -(outer - ((i % 3 ? 5 : 9) + 5 * near) * u)); l.setAttribute('stroke-width', 2 * u)
      l.style.stroke = near ? 'var(--line)' : ''; l.style.opacity = near ? .35 + .65 * near : .18
    }
    lit = now
    q('.point').style.rotate = angle + 'deg'
  }
  function dialSize() {
    const room = q('.dialroom'), side = Math.min(room.clientWidth, room.clientHeight)
    if (!side) return
    knob.style.width = knob.style.height = side + 'px'
    knob.style.setProperty('--s', side + 'px'); knob.style.setProperty('--depth', Math.min(Math.max(side * .04, 5), 12) * designs[look.design].height + 'px')
    lit = []; drawTicks()
  }
  const dialValue = () => { const n = Math.round((mode.level?.() ?? .5) * 100); knob.setAttribute('aria-valuenow', n); knob.setAttribute('aria-valuetext', mode.level ? n + '%' : mode.name) }
  function spin(by) {
    angle += by
    while (Math.abs(angle - clicked) >= 15) { const step = Math.sign(angle - clicked); clicked += step * 15; mode.turn(step); C.done('dial') }
    drawTicks(); dialValue()
  }
  const at = e => { const r = knob.getBoundingClientRect(); return Math.atan2(e.clientX - r.left - r.width / 2, r.top + r.height / 2 - e.clientY) * 180 / Math.PI }
  knob.onpointerdown = e => { knob.setPointerCapture(e.pointerId); held = { a: at(e), t: e.timeStamp }; velocity = 0; coasting = false; knob.classList.add('down') }
  knob.onpointermove = e => {
    if (!held) return
    const a = at(e), by = ((a - held.a + 540) % 360) - 180, dt = Math.max((e.timeStamp - held.t) / 1000, 1 / 120)
    velocity = velocity * .4 + by / dt * .6; held = { a, t: e.timeStamp }
    spin(by)
  }
  knob.onpointerup = knob.onpointercancel = e => {
    knob.classList.remove('down')
    if (held && mode.fly && Math.abs(velocity) > 200 && e.timeStamp - held.t < 100) { velocity = clamp(velocity, -1400, 1400); coasting = true; coast(performance.now()) }
    held = null
  }
  function coast(last) { requestAnimationFrame(now => { if (!coasting || Math.abs(velocity) < 40) return; const dt = Math.min((now - last) / 1000, .05); spin(velocity * dt); velocity *= .95 ** (dt * 60); coast(now) }) }
  knob.onkeydown = e => { const by = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[e.key]; if (by) { e.preventDefault(); spin(by * 15) } }
  function dialBar() {
    dials.replaceChildren(...mounted.map((d, i) => { const b = make('button', d === mode ? 'on' : '', symbol(d.symbol) + `<span>${d.name}</span>`); b.dataset.dial = i; b.setAttribute('aria-label', d.name); b.setAttribute('aria-pressed', d === mode); return wear(b, d.tint) }))
    const add = make('button', 'add', symbol('plus')); add.setAttribute('aria-label', 'Add dial'); add.onclick = newDial; dials.append(add)
    wear(knob, mode.tint); q('.lab').innerHTML = symbol(mode.symbol) + `<span>${mode.name}</span>`; knob.setAttribute('aria-label', mode.name)
    dialValue(); fit()
  }
  function useDial(i) { mode = mounted[i]; coasting = false; for (const b of dials.querySelectorAll('[data-dial]')) { b.classList.toggle('on', +b.dataset.dial === +i); b.setAttribute('aria-pressed', +b.dataset.dial === +i) } wear(knob, mode.tint); q('.lab').innerHTML = symbol(mode.symbol) + `<span>${mode.name}</span>`; knob.setAttribute('aria-label', mode.name); dialValue(); fit(); C.say([], `${mode.hint}.`) }
  slider(dials, 'dial', i => { if (mounted[i] !== mode) useDial(i) })

  // MARK: Trackpad (TrackpadView.swift). The keyboard has one too, so they share the pointer.
  const pointerEl = $('pointer'), screen = C.screen
  let px = .5, py = .55
  const put = () => { pointerEl.style.left = px * 100 + '%'; pointerEl.style.top = py * 100 + '%' }
  const move = (dx, dy) => { px = clamp(px + dx / screen.clientWidth, 0, .98); py = clamp(py + dy / screen.clientHeight, 0, .97); put() }
  const under = () => { const r = screen.getBoundingClientRect(); return document.elementFromPoint(r.left + px * r.width + 1, r.top + py * r.height + 1) }
  function click(button = 'left') {
    const el = under()
    C.done('track')
    pointerEl.animate([{ scale: 1 }, { scale: .78 }, { scale: 1 }], 180)
    if (button === 'right') return C.say([], 'Right click.')
    if (!el || !screen.contains(el)) return
    const target = el.closest('button, [data-tap], .win')
    if (!target) return C.say([], 'Click! Try something in a window.')
    if (target.matches('.win')) C.say([], `Clicked in ${C.apps[target.dataset.win].name}.`)
    target.click()
  }
  function trackpad(el) {
    el.innerHTML = `<canvas></canvas><small>${symbol('touch')}Trackpad</small>`
    el.tabIndex = 0; el.setAttribute('role', 'application'); el.setAttribute('aria-label', 'Trackpad. Arrow keys move the pointer and Return clicks.')
    const canvas = el.firstChild, fingers = new Map()
    let vx = 0, vy = 0, last, travelled = 0, began = 0, most = 0, gliding = false
    function dots() {
      const w = el.clientWidth, h = el.clientHeight, sharp = devicePixelRatio * zoom
      if (!w || !h) return
      canvas.width = w * sharp; canvas.height = h * sharp
      const g = canvas.getContext('2d'), r = el.getBoundingClientRect(), at = [...fingers.values()].map(e => [(e.clientX - r.left) / zoom, (e.clientY - r.top) / zoom])
      g.scale(sharp, sharp)
      const accent = isDark() ? '124 92 255' : '99 74 204', plain = isDark() ? '255 255 255' : '0 0 0'
      for (let x = 14; x < w; x += 22) for (let y = 14; y < h; y += 22) {
        const near = Math.max(0, ...at.map(p => 1 - Math.hypot(p[0] - x, p[1] - y) / 90))
        g.fillStyle = `rgb(${near ? accent : plain} / ${near ? .3 + .7 * near : .14})`
        g.beginPath(); g.arc(x, y, (1.6 + 4 * near) / 2, 0, 7); g.fill()
      }
    }
    el.dots = dots
    const glide = then => requestAnimationFrame(now => { if (!gliding) return; const dt = Math.min((now - then) / 1000, .05); move(vx * dt, vy * dt); const keep = Math.exp(-dt / .22); vx *= keep; vy *= keep; if (Math.hypot(vx, vy) > 20) glide(now); else gliding = false })
    el.onpointerdown = e => {
      el.setPointerCapture(e.pointerId); fingers.set(e.pointerId, e)
      most = fingers.size === 1 ? 1 : Math.max(most, fingers.size)
      // Touching a gliding pointer stops it, without clicking.
      if (fingers.size === 1) { travelled = gliding ? 99 : 0; began = e.timeStamp; last = e }
      gliding = false; vx = vy = 0; dots()
    }
    el.onpointermove = e => {
      const before = fingers.get(e.pointerId)
      if (!before) return
      fingers.set(e.pointerId, e)
      const dx = (e.clientX - before.clientX) * 1.5, dy = (e.clientY - before.clientY) * 1.5, dt = Math.max(e.timeStamp - before.timeStamp, 1) / 1000
      travelled += Math.hypot(dx, dy); dots()
      if (fingers.size > 1) { const v = under()?.closest('.page-in, #notes'); if (v) v.scrollTop -= dy / 1.5; return }
      vx = vx * .6 + dx / dt * .4; vy = vy * .6 + dy / dt * .4; last = e; move(dx, dy)
    }
    el.onpointerup = el.onpointercancel = e => {
      if (!fingers.delete(e.pointerId)) return
      dots()
      if (fingers.size) return
      if (e.type === 'pointerup' && travelled < 9 && e.timeStamp - began < 350) { el.animate([{ scale: 1 }, { scale: .975 }, { scale: 1 }], 260); click(most === 2 ? 'right' : 'left') }
      else if (most === 1 && e.timeStamp - last.timeStamp < 60 && Math.hypot(vx, vy) > 200) { gliding = true; glide(performance.now()) }
    }
    el.onkeydown = e => {
      const by = { ArrowRight: [1, 0], ArrowLeft: [-1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key]
      if (by) { e.preventDefault(); move(by[0] * 24, by[1] * 24) } else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); click() }
    }
    new ResizeObserver(dots).observe(el)
    return el
  }
  trackpad(q('.track')); put(); pointerEl.classList.add('on')
  ui.querySelectorAll('[data-click]').forEach(b => { b.onclick = () => click(b.dataset.click) })

  // MARK: Sheets
  const card = q('.card')
  let frontBefore
  function sheet(kind, title, body, { left, right = 'check', big } = {}) {
    C.hint()
    const swap = card.classList.contains('on')
    if (!swap) frontBefore = C.front()
    card.dataset.kind = kind; card.classList.toggle('tall', !!big); card.setAttribute('aria-label', title || 'New key')
    const nav = make('div', 'nav', `<span></span><b></b><span></span>`), room = make('div', 'room')
    nav.children[1].textContent = title
    const round = (sym, label, act, cls = '') => { const b = make('button', 'round ' + cls, symbol(sym)); b.setAttribute('aria-label', label); b.onclick = act; return b }
    if (left) nav.children[0].append(round(left.symbol, left.symbol === 'back' ? 'Back' : 'Cancel', left.act))
    if (right) nav.children[2].append(round('check', 'Done', typeof right === 'function' ? right : () => closeCard(), 'accent'))
    room.append(...body)
    card.replaceChildren(nav, room)
    card.querySelectorAll('[data-hex]').forEach(dress)
    card.classList.add('on'); q('.scrim').classList.add('on')
    if (swap) room.animate([{ translate: left?.symbol === 'back' ? '30px 0' : '0 0', opacity: .4 }, { translate: '0 0', opacity: 1 }], { duration: 220, easing: 'ease-out' })
    else card.focus({ preventScroll: true })
    return room
  }
  function closeCard() {
    if (!card.classList.contains('on')) return
    if (card.contains(document.activeElement)) document.activeElement.blur()
    card.classList.remove('on'); q('.scrim').classList.remove('on'); card.dataset.kind = ''
    q('.kb')?.remove(); if (C.front() !== frontBefore) C.fronted()
  }
  q('.scrim').onclick = () => closeCard()
  // A link to elsewhere on the page.
  card.addEventListener('click', e => { if (e.target.closest('.note a')) closeCard() })
  card.addEventListener('keydown', e => { if (e.key === 'Escape' && card.dataset.kind !== 'keyboard') closeCard() })
  const el = (html, act) => { const n = make('div', '', html).firstElementChild; if (act) n.onclick = act; return n }
  const title = t => el(`<h3>${t}</h3>`), note = t => el(`<p class="note">${t}</p>`)
  const group = (head, rows, foot) => { const g = make('div', 'group'); if (head) g.append(el(`<h5>${head}</h5>`)); const box = make('div', 'rows'); box.append(...rows); g.append(box); if (foot) g.append(note(foot)); return g }
  const row = (sym, h, text, act, end = '') => el(`<${act ? 'button type="button"' : 'div'} class="line">${sym ? mini(sym, h) : ''}<span>${text}</span>${end}</${act ? 'button' : 'div'}>`, act)
  const choice = (sym, h, name, hint, act, end = 'chevron') => { const n = el(`<button type="button" class="choice">${mini(sym, h, 44)}<span><b>${name}</b><small>${hint}</small></span><i>${symbol(end)}</i></button>`, act); if (end === 'check') n.disabled = true; return n }
  const toggle = (text, on, change) => { const n = el(`<button type="button" class="line" role="switch" aria-checked="${on}"><span>${text}</span><i class="toggle"></i></button>`); n.onclick = () => { on = !on; n.setAttribute('aria-checked', on); change(on) }; return n }
  const prominent = (text, act) => el(`<button type="button" class="prominent">${text}</button>`, act)
  const field = (hint, value = '', max = 18) => { const n = el('<input type="text" class="field" autocomplete="off">'); n.placeholder = hint; n.value = value; n.maxLength = max; n.setAttribute('aria-label', hint); return n }
  const swatches = (chosen, change) => { const n = make('div', 'swatches'); for (const name of order) { const b = wear(make('button', hex[name] === chosen ? 'on' : ''), hex[name]); b.setAttribute('aria-label', name); b.onclick = () => { n.querySelectorAll('.on').forEach(x => x.classList.remove('on')); b.classList.add('on'); change(hex[name]) }; n.append(b) } return n }

  // MARK: New key (CreateViews.swift)
  function add(k) {
    // Each new key takes the next colour, so a page looks good without any choosing.
    const page = pages[current]
    k = { feel: 'tactile', combo: [], own: true, ...k, tint: k.tint || hex[order[page.keys.length % order.length]] }
    page.keys.push(k); page.start ??= k.name
    closeCard()
    if (compact) surface = 'keys'; else if (panesShown === 'controls') panesShown = 'both'
    render(); showPanes()
    node(k).animate([{ scale: .3, opacity: 0 }, { scale: 1.06, opacity: 1 }, { scale: 1 }], 420)
    C.done('maker'); C.say([], `There it is. Press ${k.name}.`); C.hint(k.name)
  }
  function newKey() {
    C.halt()
    const kinds = [
      ['command', 'blue', 'Press keys', 'A shortcut, or a single key', pressKeys], ['text', 'violet', 'Type text', 'An email address, a reply, a command', typeText], ['open', 'green', 'Open something', 'A website, app or file', openThing],
      ['play', 'pink', 'Music &amp; volume', 'Play, pause, skip, louder, quieter', musicKeys], ['scroll', 'cyan', 'Scroll', 'Up or down', scrollKeys], ['timer', 'red', 'Timer', 'Counts down on the key', timerKeys], ['steps', 'orange', 'Several things in a row', 'A multi-step macro', severalThings], ['topage', 'gold', 'Go to a page', 'Show another page of keys', toPage]]
    sheet('new', '', [title('What should this key do?'), ...kinds.map(([sym, h, name, hint, go]) => choice(sym, hex[h], name, hint, go))], { left: { symbol: 'close', act: () => closeCard() }, right: null })
    C.say([], 'Say what the key should do, then fill in one thing.')
  }
  const back = { symbol: 'back', act: newKey }
  const tiles = (list, h) => { const n = make('div', 'tiles'); for (const [sym, name, act, own] of list) n.append(el(`<button type="button">${mini(sym, own || h, 44)}<b>${name}</b></button>`, act)); return n }
  function typeText() {
    const text = el('<textarea class="field" rows="3" placeholder="What should it type?" aria-label="What should it type?"></textarea>'), name = field('Name (optional)')
    let enter = false
    const go = prominent('Add Key', () => { const t = text.value.trim(); add({ name: name.value.trim() || t.slice(0, 18), symbol: 'text', combo: ['Text'], act: () => { C.open('notes'); Notes.write(t.slice(0, 120)); if (enter) { Notes.finish(); Notes.type('↵') } return ['Typed, word for word.'] } }) })
    go.disabled = true
    text.oninput = () => { go.disabled = !text.value.trim() }
    name.classList.add('centre')
    sheet('text', 'Type text', [text, group('', [toggle('Press Return afterwards', false, on => { enter = on })]), name, go], { left: back, right: null })
    text.focus({ preventScroll: true })
  }
  function openThing() {
    const grid = make('div', 'appgrid'), search = field('Search apps', '', 30)
    const list = Object.entries(C.apps).filter(([id]) => id !== 'viewer')
    const draw = () => { grid.replaceChildren(...list.filter(([, a]) => a.name.toLowerCase().includes(search.value.trim().toLowerCase())).map(([id, a]) => el(`<button type="button"><span class="appicon" style="background:${tints[a.tint][0]}">${icon(a.icon)}</span>${a.name}</button>`,
      () => add({ name: a.name, symbol: a.icon, image: tints[a.tint][0], tint: hex[a.tint], combo: ['Open'], act: () => { C.open(id); return [`Opened ${a.name}.`] } })))) }
    search.oninput = draw; draw()
    sheet('open', 'Open something', [search, grid], { left: back, right: null })
    C.say([], 'The apps on this computer. One tap makes the key.')
  }
  const musicKeys = () => sheet('media', 'Music &amp; volume'.replace('&amp;', '&'), [tiles([['play', 'Play / Pause', 'Play'], ['next', 'Next', 'Next'], ['prev', 'Previous', 'Previous'], ['louder', 'Louder', 'Louder'], ['quieter', 'Quieter', 'Quieter'], ['mute', 'Mute', 'Mute']].map(([sym, name, act]) => [sym, name, () => add({ name, symbol: sym, act: () => { const said = Music[act](); return [said[0]] }, mutes: act === 'Mute' })]), hex.pink)], { left: back, right: null })
  const scrollKeys = () => sheet('scroll', 'Scroll', [tiles([['up', 'Scroll Up', -1], ['down', 'Scroll Down', 1]].map(([sym, name, by]) => [sym, name, () => add({ name, symbol: sym, repeats: true, act: () => { C.ready('browser'); Browser.view.scrollBy({ top: by * 70, behavior: 'smooth' }); return [by > 0 ? 'Down a bit.' : 'Up a bit.'] } })]), hex.cyan)], { left: back, right: null })
  // Runs on the pad itself (Timers.swift): the time left replaces the name, and the ring shrinks. Done, it knocks and stays lit until tapped.
  const timerKeys = () => sheet('timer', 'Timer', [tiles([1, 3, 5, 10, 15, 25, 30, 45, 60].map(m => ['timer', `${m} min`, () => { const k = { name: `${m} min`, symbol: 'timer', tint: hex.red, act: () => countdown(k, m * 60) }; add(k) }]), hex.red)], { left: back, right: null })
  // For each key with a timer: when it ends, how long it is, its interval, and whether it's done.
  const clocks = new Map()
  function showClock(k) {
    const el = nodes.get(k), clock = clocks.get(k)
    if (!el || !clock) return
    const left = Math.max(0, Math.round((clock.end - Date.now()) / 1000)), h = Math.floor(left / 3600), m = Math.floor(left / 60) % 60, s = String(left % 60).padStart(2, '0')
    el.classList.toggle('timing', !clock.done); el.classList.toggle('rung', !!clock.done); el.style.setProperty('--left', left / clock.seconds)
    el.querySelector('.name').textContent = clock.done ? 'Done' : h ? `${h}:${String(m).padStart(2, '0')}:${s}` : `${m}:${s}`
  }
  function countdown(k, seconds) {
    // `add` keeps a copy, so the key is found by what it does.
    k = [...nodes.keys()].find(n => n.act === k.act)
    const clock = clocks.get(k)
    // A finished one that was deleted and brought back is no longer lit, and starts again.
    if (clock && (!clock.done || nodes.get(k).classList.contains('rung'))) {
      clearInterval(clock.every); clocks.delete(k)
      nodes.get(k).classList.remove('timing', 'rung'); nodes.get(k).querySelector('.name').textContent = k.name
      return [clock.done ? 'Ready to go again.' : 'Timer stopped.']
    }
    const now = { end: Date.now() + seconds * 1000, seconds }
    now.every = setInterval(() => {
      // Deleted, perhaps with its page.
      if (!pages.some(p => p.keys.includes(k))) { clearInterval(now.every); clocks.delete(k); return }
      if (now.end - Date.now() < 500) {
        clearInterval(now.every); now.done = true
        for (const i of [0, 1, 2]) setTimeout(() => Sound.play(k.feel), i * 220)
      }
      showClock(k)
    }, 1000)
    clocks.set(k, now); showClock(k)
    return ['It counts down on the key. This one never leaves the pad.']
  }
  const toPage = () => sheet('page', 'Go to a page', [tiles(pages.map(p => [p.symbol, p.name, () => add({ name: p.name, symbol: p.symbol, tint: p.tint, act: () => { turnTo(pages.indexOf(p)); return [`Went to ${p.name}. This one never leaves the pad.`] } }), p.tint]))], { left: back, right: null })
  const moves = [
    ['Open Notes', 'write', 'green', () => C.open('notes', { follow: false })], ['Open Browser', 'globe', 'green', () => C.open('browser', { follow: false })], ['Join the call', 'camera', 'green', () => C.open('call', { follow: false })], ['Play a film', 'film', 'green', () => C.open('film', { follow: false })],
    ['Type “Hello!”', 'text', 'violet', () => { C.open('notes', { follow: false }); Notes.write('Hello!') }], ['New tab', 'command', 'blue', () => { C.open('browser', { follow: false }); Browser['New Tab']() }], ['Raise hand', 'command', 'blue', () => { C.open('call', { follow: false }); Call['Raise Hand']() }], ['Screenshot', 'command', 'blue', () => Desk.Screenshot()],
    ['Play music', 'play', 'pink', () => Tune.play(true)], ['Pause music', 'pause', 'pink', () => Tune.play(false)], ['Turn it up', 'louder', 'pink', () => { Tune.turn(.2); C.showVolume() }]]
  function severalThings() {
    const steps = [], list = make('div', 'rows'), name = field('Name (optional)'), more = make('div', 'chips')
    const go = prominent('Add Key', () => { const mine = steps.map(i => [moves[i][0], moves[i][3]]); add({ name: name.value.trim() || 'Macro', symbol: 'steps', feel: 'thock', act: () => C.routine(mine, 'All done, from a key you made.') }) })
    const draw = () => {
      list.replaceChildren(...steps.map((i, n) => { const r = row(moves[i][1], hex[moves[i][2]], `${n + 1}. ${moves[i][0]}`, null, `<button type="button" class="x" aria-label="Remove step">${symbol('close')}</button>`); r.querySelector('.x').onclick = () => { steps.splice(n, 1); draw() }; return r }))
      if (!steps.length) list.append(el('<div class="line faint"><span>Tap below to add steps, in order</span></div>'))
      list.querySelectorAll('[data-hex]').forEach(dress); go.disabled = !steps.length
    }
    moves.forEach(([label, sym, h], i) => more.append(el(`<button type="button">${mini(sym, hex[h], 24)}${label}</button>`, () => { if (steps.length < 6) { steps.push(i); draw(); list.lastChild.scrollIntoView?.({ block: 'nearest' }) } })))
    draw(); name.classList.add('centre')
    const g = make('div', 'group'); g.append(list)
    sheet('steps', 'Several things in a row', [g, more, name, go], { left: back, right: null })
  }

  // A shortcut on this little computer, by the keys pressed.
  const does = {
    'mod c': () => at2('notes', Notes.Copy), 'mod v': () => at2('notes', Notes.Paste), 'mod z': () => at2('notes', Notes.Undo), 'mod shift z': () => at2('notes', Notes.Redo), 'mod a': () => at2('notes', Notes['Select All']), 'mod b': () => at2('notes', Notes.Bold), 'mod i': () => at2('notes', Notes.Italic), 'mod u': () => at2('notes', Notes.Underline), 'mod s': () => at2('notes', Notes.Save),
    'mod t': () => at2('browser', Browser['New Tab']), 'mod w': () => at2('browser', Browser['Close Tab']), 'mod shift t': () => at2('browser', Browser.reopen), 'mod f': () => at2('browser', Browser.Find), 'mod tab': () => Desk['Switch App'](), 'alt tab': () => Desk['Switch App'](), 'mod space': () => Desk.Search(), 'mod shift 3': () => Desk.Screenshot(), 'mod shift 4': () => Desk.Screenshot(), 'mod shift a': () => at2('call', Call.Mute), 'mod shift v': () => at2('call', Call.Camera), 'mod shift s': () => at2('call', Call['Share Screen']),
  }
  const at2 = (app, act) => { C.ready(app); return act() }
  const mods = [['mod', pc('⌘ Command', 'Ctrl')], ['shift', '⇧ Shift'], ['alt', pc('⌥ Option', 'Alt')], ['ctrl', pc('⌃ Control', 'Win')]]
  const names = { mod: pc('⌘', 'Ctrl'), shift: '⇧', alt: pc('⌥', 'Alt'), ctrl: pc('⌃', 'Win'), esc: 'Esc', tab: 'Tab', left: '←', down: '↓', up: '↑', right: '→', '⌫': '⌫', space: 'Space', '↵': 'Return' }
  const label = k => names[k] || k.toUpperCase()
  function shortcut(chosen, k) {
    const id = [...mods.map(m => m[0]).filter(m => chosen.has(m)), k].filter(Boolean).join(' ')
    if (does[id]) return does[id]()
    if (!chosen.size || (chosen.size === 1 && chosen.has('shift'))) {
      if (k === 'up' || k === 'down') { Browser.view.scrollBy({ top: k === 'up' ? -60 : 60, behavior: 'smooth' }); return [k === 'up' ? 'Up.' : 'Down.'] }
      if (k?.length === 1 || k === 'space' || k === 'esc') { C.type(k === 'space' ? ' ' : chosen.has('shift') ? k.toUpperCase() : k); return ['Typed.'] }
    }
    return ['Sent. Nothing on this little computer uses that one.']
  }
  function pressKeys() {
    const chosen = new Set(), show = make('div', 'combo'), name = field('Name (optional)'), board = make('div', 'short')
    let k = null
    const combo = () => [...mods.map(m => m[0]).filter(m => chosen.has(m)), k].filter(Boolean).map(label)
    const go = prominent('Add Key', () => { const keys = new Set(chosen), one = k, c = combo(); add({ name: name.value.trim() || c.join(isApple ? '' : '+'), symbol: 'keyboard', combo: c, act: () => shortcut(keys, one) }) })
    const draw = () => {
      show.innerHTML = combo().map(c => mini(c, hex.blue, 52)).join('') || '<b class="faint">Tap your keys</b>'
      show.querySelectorAll('[data-hex]').forEach(dress)
      board.querySelectorAll('button').forEach(b => { const on = chosen.has(b.dataset.key) || b.dataset.key === k; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on) })
      go.disabled = !k && !chosen.size
    }
    const rows = [mods, [...'1234567890'], [...'qwertyuiop'], [...'asdfghjkl;'], [...'zxcvbnm,./'], ['esc', 'tab', 'left', 'down', 'up', 'right', '⌫'], ['space', '↵']]
    rows.forEach((r, i) => {
      const line = make('div', 'keyline')
      for (const item of r) { const [id, text] = i ? [item, label(item)] : item, b = wear(make('button', id === 'space' ? 'spacebar' : ''), hex.blue); b.textContent = text; b.dataset.key = id; b.onclick = () => { if (!i) chosen.has(id) ? chosen.delete(id) : chosen.add(id); else k = k === id ? null : id; draw() }; line.append(b) }
      board.append(line)
    })
    name.classList.add('centre'); draw()
    sheet('keys', 'Press keys', [show, board, name, go], { left: back, right: null, big: true })
    C.say([], `Try ${pc('⌘ T', 'Ctrl T')} for a new tab.`)
  }

  // MARK: Editing keys and pages
  function editKey(k) {
    const page = pages.find(p => p.keys.includes(k)), draft = { ...k }, stage = make('div', 'stagekey'), name = field('Name', k.name)
    const draw = () => stage.replaceChildren(still3(draft, draft.wide ? 220 : 104, 104))
    name.oninput = () => { draft.name = name.value || ' '; draw() }
    const value = v => `<em>${v}</em>`, brief = k.combo.length ? k.combo.join(isApple ? '' : '+') : k.own ? 'Several things' : 'Several things'
    const icons2 = make('div', 'icons'); for (const sym of ['star', 'heart', 'rocket', 'chat', 'duck', 'globe', 'camera', 'photo', 'folder', 'note', 'book', 'film']) icons2.append(el(`<button type="button" aria-label="${sym}">${symbol(sym)}</button>`, () => { draft.symbol = sym; draft.image = null; draw() }))
    draw()
    const line2 = make('div', 'line'); line2.append(name)
    sheet('edit', 'Edit Key', [stage, group('', [line2]), group('', [row('', '', 'When tapped', null, value(brief)), row('', '', 'When held', null, value(k.hold?.says || (k.repeats ? 'Repeats' : 'Nothing')))]),
      group('', [swatches(k.tint, h => { draft.tint = h; draw() }), icons2, toggle('Double width', !!k.wide, on => { draft.wide = on; draw() })]),
      group('', [el('<button type="button" class="line danger"><span>Delete key</span></button>', () => { deleted = pages.map(p => [p, [...p.keys]]); page.keys = page.keys.filter(x => x !== k); closeCard(); render(); toolbar() })])],
    { left: { symbol: 'close', act: () => closeCard() }, right: () => { Object.assign(k, draft); if (!k.name.trim()) k.name = 'Key'; refresh(k); closeCard(); render(); C.say([], `Saved ${k.name}.`) } })
  }
  function pageSettings() {
    const page = pages[current], name = field('Name', page.name, 14), line2 = make('div', 'line')
    line2.append(name)
    name.oninput = () => { page.name = name.value || ' '; pageBar() }
    sheet('pageset', 'Page', [group('', [line2]), group('Colour', [swatches(page.tint, h => { page.tint = h; pageBar(); repaint() })]), group('', [row('', '', 'Switch here automatically', null, `<em>${page.app ? C.apps[page.app].name : 'Off'}</em>`)], 'Shows this page when the app is in front on your computer.'),
      ...pages.length > 1 ? [group('', [el('<button type="button" class="line danger"><span>Delete page</span></button>', () => { pages = pages.filter(p => p !== page); closeCard(); current = Math.max(0, current - 1); render(); repaint(); toolbar() })])] : []])
  }
  function newPage() {
    const name = field('Name', '', 14), left = readyMade.filter(r => !pages.some(p => p.name === r.name))
    const put2 = page => { pages.push(page); closeCard(); current = pages.length - 1; render(); repaint(); toolbar(); C.say([], page.keys.length ? `Added ${page.name}, with ${page.keys.length} keys.` : 'A blank page. Press + to add a key.') }
    const line2 = make('div', 'line'); line2.append(name)
    sheet('newpage', 'New Page', [group('', [line2]), prominent('Add Blank Page', () => put2({ name: name.value.trim() || `Page ${pages.length + 1}`, symbol: 'grid', tint: hex[order[pages.length % order.length]], columns: 2, keys: [] })),
      ...left.length ? [title('Or start with')] : [], ...left.map(p => choice(p.symbol, p.tint, p.name, p.keys.map(k => k.name).join(', '), () => put2(p), 'plus'))], { left: { symbol: 'close', act: () => closeCard() }, right: null })
  }
  function newDial() {
    sheet('dial', '', [title('What should the dial do?'), ...allDials.map(d => choice(d.symbol, d.tint, d.name, mounted.includes(d) ? 'Already on your dial' : d.hint, () => { mounted.push(d); mode = d; closeCard(); dialBar() }, mounted.includes(d) ? 'check' : 'plus'))], { left: { symbol: 'close', act: () => closeCard() }, right: null })
  }

  // MARK: Keyboard (KeyboardView.swift), with the system's own keyboard below it
  function keyboard() {
    const armed = new Set(), tint = pages[current].tint
    let capital = false
    const rows = [make('div', 'keyline'), make('div', 'keyline')], glow = trackpad(make('div', 'track glass'))
    const draw = () => rows[0].querySelectorAll('button').forEach(b => { b.classList.toggle('on', armed.has(b.dataset.key)); b.setAttribute('aria-pressed', armed.has(b.dataset.key)) })
    const send = k => {
      C.done('board')
      if (armed.size) { const set = new Set(armed); armed.clear(); draw(); if (k !== '⌫') { const said = shortcut(set, k === ' ' ? 'space' : k.toLowerCase()); if (Array.isArray(said)) C.say([...set, k].map(label), said[0]); return } }
      if (k === 'left' || k === 'right' || k === 'tab') return
      if (k === 'up' || k === 'down') { shortcut(new Set(), k); return }
      C.type(k)
    }
    for (const [id, text] of [mods[0], mods[3], mods[2], mods[1]]) { const b = wear(make('button'), tint); b.textContent = text; b.dataset.key = id; b.onclick = () => { armed.has(id) ? armed.delete(id) : armed.add(id); draw() }; rows[0].append(b) }
    for (const k of ['esc', 'tab', 'left', 'down', 'up', 'right']) { const b = make('button'); b.textContent = label(k); b.onclick = () => send(k); rows[1].append(b) }
    const room = sheet('keyboard', 'Typing on Studio', [glow, ...rows], { right: null, big: true })
    card.querySelector('.nav').lastChild.append(el('<button type="button" class="textual">Done</button>', () => closeCard()))
    const kb = make('div', 'kb')
    const type = k => { if (k === '⇧') { capital = !capital; kb.classList.toggle('capital', capital); return } send(capital ? k.toUpperCase() : k); if (capital) { capital = false; kb.classList.remove('capital') } }
    for (const r of [[...'qwertyuiop'], [...'asdfghjkl'], ['⇧', ...'zxcvbnm', '⌫'], ['esc', ',', ' ', '.', '↵']]) {
      const l = make('div', 'keyline')
      for (const k of r) {
        if (k === 'esc') { l.append(el('<button type="button" class="broad" aria-label="Hide keyboard">⌄</button>', () => closeCard())); continue }
        const b = make('button', { '⇧': 'broad', '⌫': 'broad', '↵': 'broad', ' ': 'spacebar' }[k] || '')
        b.textContent = k === ' ' ? 'space' : k; b.setAttribute('aria-label', { '⇧': 'Shift', '⌫': 'Delete', '↵': 'Return', ' ': 'Space' }[k] || k)
        // Runs as the finger lands, so fast typing never drops a letter. The sheet keeps the focus, for a real keyboard.
        b.onpointerdown = e => { if (!e.button) type(k) }
        b.onmousedown = e => { e.preventDefault(); card.focus({ preventScroll: true }) }
        b.onclick = e => { if (!e.detail) type(k) }
        l.append(b)
      }
      kb.append(l)
    }
    q('.kb')?.remove(); card.after(kb); requestAnimationFrame(() => kb.classList.add('on'))
    if (!C.searching) C.ready('notes')
    C.say([], C.searching ? 'Type an app’s name, then press return.' : 'Type something. Your own keyboard works too.')
    return room
  }
  // A visitor's own keyboard works too.
  card.addEventListener('keydown', e => {
    if (card.dataset.kind !== 'keyboard' || e.metaKey || e.ctrlKey || e.altKey || (e.target !== card && (e.key === 'Enter' || e.key === ' '))) return
    const k = { Backspace: '⌫', Enter: '↵', Escape: 'esc' }[e.key] || (e.key.length === 1 ? e.key : null)
    if (k) { e.preventDefault(); C.done('board'); C.type(k) }
  })

  // MARK: Send and receive (TransferView.swift)
  async function fly(rect, sym, h, land) {
    const b = screen.getBoundingClientRect(), chip = wear(make('div', 'flying', symbol(sym)), h), x0 = rect.left + rect.width / 2, y0 = rect.top + rect.height / 2
    chip.style.left = x0 + scrollX + 'px'; chip.style.top = y0 + scrollY + 'px'
    document.body.append(chip)
    const x = b.left + b.width * .8 - x0, y = b.top + b.height * .15 - y0
    await chip.animate([{ transform: 'scale(.4)' }, { transform: `translate(${x * .4}px, ${y * .4 - 50}px) scale(1.25)`, offset: .45 }, { transform: `translate(${x}px, ${y}px) scale(.6)` }], { duration: still.matches ? 1 : 720, easing: 'ease-in-out' }).finished
    chip.remove(); land()
  }
  function transfer() {
    C.halt()
    const moving = make('div', 'group')
    const send = (name, sym, h, land) => async e => {
      const from = e.currentTarget.getBoundingClientRect()
      moving.innerHTML = `<div class="rows"><div class="line progress"><span>${symbol('up')} ${name}</span><i></i></div></div>`
      C.say([], `Sending ${name}…`); C.done('send')
      await fly(from, sym, h, land)
      await wait(350); moving.innerHTML = ''
    }
    const end = i => `<i class="end">${i}</i>`
    const paste = row('paste', hex.gold, 'Clipboard', null, '<button type="button" class="paste">' + symbol('paste') + 'Paste</button>')
    paste.querySelector('.paste').onclick = send('Clipboard', 'paste', hex.gold, () => { Notes.clipboard = 'Dessert: 12 Mill Lane, ring twice'; closeCard(); C.open('notes', { follow: false }); clearTimeout(followed); turnTo(Math.max(0, pages.findIndex(p => p.name === 'Essentials'))); C.say([], 'It’s on the computer’s clipboard. Press Paste.'); C.hint('Paste') })
    sheet('transfer', 'Send and Receive', [moving, group('Send to Studio', [
      row('photo', hex.pink, 'Photos', send('Pond.jpg', 'photo', hex.pink, () => { C.save('Pond.jpg', 'photo', 'green'); C.say([], 'It’s in Downloads. Click it to take a look.') })),
      row('folder', hex.blue, 'Files', send('Guests.pdf', 'folder', hex.blue, () => { C.save('Guests.pdf', 'file', 'gold'); C.say([], 'It’s in Downloads, straight over your own network.') })), paste]),
    group('Get from Studio', [row('docdown', hex.green, 'Copy its clipboard', () => C.say([], 'The computer’s clipboard is on your iPad now.'))], 'To get files, choose Send Files in Cuepad Host on the computer.')])
  }

  // MARK: Now playing, computers and settings
  function playing(again) {
    if (again && !card.classList.contains('on')) return
    const at = again && card.querySelector('.room')?.scrollTop
    const round = (sym, name, act, cls = '') => { const b = make('button', 'media glass ' + cls, symbol(sym)); b.setAttribute('aria-label', name); b.onclick = () => C.say([], Music[act]()[0]); return b }
    const keys = make('div', 'transport'); keys.append(round('prev', 'Previous', 'Previous'), round(Tune.playing ? 'pause' : 'triangle', Tune.playing ? 'Pause' : 'Play', 'Play', 'large'), round('next', 'Next', 'Next'))
    const body = el(`<div class="nowplaying"><span class="cover2"><i></i></span><b>${Tune.name}</b><em>The Return Keys</em><small>Music</small></div>`)
    body.append(keys, el(`<button type="button" class="connected glass">${symbol('desk')}Studio</button>`, computers))
    if (again) { card.querySelector('.room').replaceChildren(body); card.querySelector('.room').scrollTop = at } else sheet('playing', 'Now Playing', [body])
  }
  function computers() {
    sheet('computers', 'Computers', [group('Paired', [row('laptop', hex.green, 'Studio<small>192.168.1.20</small>', null, `<i class="tick">${symbol('check')}</i>`)]), group('Nearby', [el('<div class="line faint"><span>No new computers found</span></div>')]),
      group('', [el(`<div class="line small">${symbol('info')}<span>Run Cuepad Host on the computer you want to control, on the same Wi-Fi network. To add a computer, choose Pair a Device there first.</span></div>`)], 'Don’t have it yet? <a href="#get">Get it here</a>.')])
    C.say([], 'It finds computers on your own network. Nothing goes through the internet.')
  }
  function settings() {
    const tint = pages[current].tint, segmented = make('div', 'segmented')
    for (const [id, name] of [['system', 'System'], ['light', 'Light'], ['dark', 'Dark'], ['oled', 'OLED']]) { const b = make('button', look.mode === id ? 'on' : ''); b.textContent = name; b.onclick = () => { look.mode = id; changed() }; segmented.append(b) }
    const changed = () => { const top = card.querySelector('.room').scrollTop; repaint(); dialSize(); ui.querySelectorAll('.track').forEach(t => t.dots?.()); settings(); card.querySelector('.room').scrollTop = top; C.done('look') }
    const tile = (name, on, act) => { const b = make('button', 'sample' + (on ? ' on' : ''), '<span></span><small></small>'); b.lastChild.textContent = name[0].toUpperCase() + name.slice(1); b.firstChild.style.background = css(backdrop(tint)); b.onclick = act; return b }
    const keys = make('div', 'samples'), backs = make('div', 'samples')
    for (const d of Object.keys(designs)) { const b = tile(d, look.design === d, () => { look.design = d; changed() }); b.firstChild.append(still3({ symbol: pages[current].symbol, tint }, 44, 44, d)); keys.append(b) }
    for (const p of patterns) { const b = tile(p, look.pattern === p, () => { look.pattern = p; changed() }), c = make('canvas'); pattern(c, 74, 74, p, true); b.firstChild.append(c); backs.append(b) }
    const same = card.dataset.kind === 'settings' && card.classList.contains('on')
    const body = [group('Appearance', [segmented], look.mode === 'oled' ? 'Pure black with dimmer keys, to save battery on OLED screens.' : ''), group('Keys', [keys]), ...look.mode === 'oled' ? [] : [group('Background', [backs], 'The color comes from the page you’re on.')],
      group('Feel', [toggle('Key sounds', Sound.on, on => Sound.set(on))]), group('Behavior', [toggle('Follow the computer’s front app', follow, on => { follow = on }), toggle('Show what’s playing', showsPlaying, on => { showsPlaying = on; pillText() })])]
    if (same) { card.querySelector('.room').replaceChildren(...body); card.querySelectorAll('[data-hex]').forEach(dress) } else { sheet('settings', 'Settings', body); C.say([], 'Try another design, or another background.') }
  }

  // MARK: Things to try
  const clear = () => { closeCard(); setEditing(false); C.halt() }
  const toKeys = name => { clear(); surface = 'keys'; if (panesShown === 'controls') panesShown = 'both'; showPanes(); choose(Math.max(0, pages.findIndex(p => p.name === name))) }
  const cues = [
    ['routine', 'Run a routine', 'rocket', () => { toKeys('Desk'); C.hint('Start Work'); C.say([], 'Start Work does four things. Press it.') }],
    ['hold', 'Hold a key', 'hold', () => { toKeys('Browsing'); C.hint('Close Tab'); C.say([], 'Tap Close Tab, then hold it to get the tab back.') }],
    ['dial', 'Spin the dial', 'dial', () => { clear(); reveal('dial'); C.say([], 'Spin it. A flick keeps it going.') }],
    ['track', 'Use the trackpad', 'track', () => { clear(); reveal('track'); C.say([], 'Drag to move the pointer. Tap to click.') }],
    ['board', 'Type', 'keyboard', () => { clear(); keyboard() }],
    ['send', 'Send a photo', 'photo', () => { clear(); transfer() }],
    ['maker', 'Make a key', 'plus', () => { clear(); newKey() }],
    ['edit', 'Move keys around', 'switch', () => { toKeys('Desk'); setEditing(true) }],
    ['look', 'Change the look', 'sticker', () => { clear(); settings() }],
  ]
  for (const [id, text, sym, go] of cues) {
    const b = make('button', '', `<i>${icon(sym)}</i>${text}`)
    b.dataset.cue = id
    b.onclick = () => { go(); if (innerWidth < 900) $('mac').scrollIntoView({ block: 'start' }) }
    $('cues').append(b)
  }
  C.done = id => {
    const b = $('cues').querySelector(`[data-cue=${id}]`)
    if (!b || b.classList.contains('did')) return
    b.classList.add('did')
    b.querySelector('i').innerHTML = '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12.500 5 5 9-11"/></svg>'
    b.setAttribute('aria-label', b.textContent + ', done')
    if ($('cues').querySelectorAll('.did').length < cues.length) return
    const r = root.getBoundingClientRect()
    ;['#FFC93C', '#FF4F79', '#4CCB9A'].forEach((c, i) => setTimeout(() => Sea.ripple(r.left + r.width / 2, r.top + r.height / 2, 1.9, c), i * 260))
  }

  // MARK: Begin
  fit(); toolbar(); pillText(); dialBar(); render(); repaint(); showPanes(); Tune.show()
  C.hint('Start Work')
  new ResizeObserver(() => { fit(); layout(); dialSize(); drawPattern() }).observe(ui)
  document.fonts?.ready.then(() => { fit(); layout() })
}
