{
const $ = id => document.getElementById(id)
const box = window.GIFT?.locked ? window.GIFT : null
let gift, photos, total
function load(data) {
  gift = {to: 'you', line: '', fromCity: '', toCity: '', letter: '', sign: '', photos: [], ...data}
  photos = gift.photos; total = photos.length
  $('title').textContent = data?.to ? `Merry Christmas, ${gift.to}` : 'Merry Christmas'
  $('line').textContent = gift.line || 'Merry Christmas from far away'
}
load(box ? {} : window.GIFT)
const cv = $('sky'), g = cv.getContext('2d')
const clamp = (v, a, b) => Math.min(b, Math.max(a, v))
const mix = (a, b, t) => a + (b - a) * t
let W = 0, H = 0, k = 1

// Exposed so the game can be inspected from the console.
const s = window.flight = {mode: 'start', dist: 0, y: 0, vy: 0, hold: false, got: 0, misses: 0, env: null, island: null, land: 0, day: 0, time: 0, sparks: []}

/* ---------- Drawing ---------- */
const P = d => new Path2D(d)
const HILL = P('M0 74C90 44 176 58 222 116 250 156 262 226 300 250V400H0z'), FRONT = P('M0 158C90 132 190 160 284 250V400H0z')
const HOUSE = [['M8 40h84v62H8z', '#b5353c'], ['M62 40h30v62H62z', '#8c2530'], ['M74 8h12v28H74z', '#6d1c27'], ['M71 3h18v8H71z', '#fff'], ['M-6 46 50 0l56 46z', '#fff'], ['M50 0l56 46H76z', '#a9c3d1'], ['M69 64q8-10 16 0v38H69z', '#0d4a3a']].map(([d, c]) => [P(d), c])
const WINDOW = P('M20 58h28v24H20z'), BARS = P('M34 58v24M20 70h28')
const PINE = P('M0-62 22-28H12L32 2H18L40 34H-40L-18 2H-32L-12-28H-22z'), PINESIDE = P('M0-62 22-28H12L32 2H18L40 34H8z')
const PINESNOW = P('M0-62 11-45Q5-49 0-43-5-49-11-45zM22-28Q14-34 9-26 2-34-4-27-12-34-22-28L-12-28H12zM32 2Q24-5 17 3 8-5 0 3-9-5-17 3-25-5-32 2z')
const STAR = P('M0-10 2.6-3.4 9.5-3 4.2 1.4 6 8 0 4.3-6 8-4.2 1.4-9.5-3-2.6-3.4z')
const LIGHTS = ['#ffcf4a', '#e4313f', '#4fc3e0', '#57b86a']
const PLANE = P('M-25-2 25-18 7 18-3 6z'), FOLD = P('M25-18-3 6v13l6-8z')
const CLOUD = P('M0 0C-34 0-34-30-8-28-2-52 40-52 46-28 78-34 84 0 56 0z')
const SLEIGH = P('M0-14Q2 0 14 0H40Q48-2 46-20 38-12 30-12H14Q6-12 0-14zM-4 6H44Q54 6 54-2')
const DEER = P('M0-6Q10-10 20-7L26-18 34-16 28-11 23 0 26 10H23L18 1H6L2 10H-1L1 0zM28-18 26-28M28-23 33-29M27-22 21-27')
// Afternoon, dusk, night, first light, Christmas morning.
const SKIES = [['#86b9d3', '#f0c6c0', '#f4a48f'], ['#3f5687', '#b97a98', '#f0a08a'], ['#0a1f33', '#123c4d', '#2b7473'], ['#3a6c98', '#e3a3a5', '#ffcf9a'], ['#a9d8e8', '#ffe9c6', '#ffcb82']]
const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16))
const blend = (a, b, t) => { const x = rgb(a), y = rgb(b); return `rgb(${x.map((v, i) => Math.round(mix(v, y[i], t)))})` }
const flakes = Array.from({length: 90}, () => [Math.random(), Math.random(), 1.4 + Math.random() * 2.4])
const stars = Array.from({length: 70}, (_, i) => [(i * 0.618034) % 1, (i * 0.381966 * 1.7) % 1 * .6, 1 + i % 3 * .5])
const fill = (p, c) => { g.fillStyle = c; g.fill(p) }

const bulb = (x, y, i, r) => {
  const on = Math.sin(s.time * 3 + i * 1.9) > -.3
  g.globalAlpha = on ? 1 : .45; g.fillStyle = LIGHTS[i % 4]; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.globalAlpha = 1
}
function tree(x, y, z) {
  g.save(); g.translate(x, y + 8); g.scale(z, z)
  g.fillStyle = '#5b3524'; g.fillRect(-5, 32, 10, 14)
  fill(PINE, '#1c6b4c'); fill(PINESIDE, '#13523b'); fill(PINESNOW, '#fff')
  ;[[-6, -34], [8, -32], [-16, -6], [2, -8], [17, -5], [-24, 26], [-6, 22], [12, 27], [28, 27]].forEach(([a, b], i) => bulb(a, b, i, 3.2))
  g.translate(0, -66); fill(STAR, '#ffcf4a')
  g.restore()
}
function shore(x, flip, label, night) {
  if (x > W || x + 300 * k < 0) return
  const top = H - 250 * k
  g.save(); g.translate(x, top); g.scale(k, k)
  if (flip) { g.translate(300, 0); g.scale(-1, 1) }
  fill(HILL, blend('#d3e4ec', '#5d8199', night)); tree(38, 112, 1.1)
  g.save(); g.translate(76, 66)
  HOUSE.forEach(([p, c]) => fill(p, c))
  if (night > .2) { g.shadowColor = '#ffcf4a'; g.shadowBlur = 24 }
  fill(WINDOW, '#ffcf4a'); g.shadowBlur = 0
  g.strokeStyle = '#6d1c27'; g.lineWidth = 2.5; g.stroke(BARS)
  for (let i = 0; i < 9; i++) bulb(4 + i * 11.5, 49 + (i % 2) * 2, i, 3)
  g.strokeStyle = '#57b86a'; g.lineWidth = 3; g.beginPath(); g.arc(77, 76, 4.5, 0, 7); g.stroke()
  g.restore()
  tree(212, 134, .8); fill(FRONT, blend('#ffffff', '#b9cfdb', night))
  g.restore()
  g.fillStyle = '#0d3b30'; g.textBaseline = 'alphabetic'; g.textAlign = flip ? 'right' : 'left'
  g.font = `700 ${Math.round(clamp(24 * k, 17, 26))}px Kalam, cursive`
  g.fillText(label, flip ? x + 282 * k : x + 18 * k, H - 24, 200 * k)
}
function present(e) {
  const y = e.y + Math.sin(s.time * 2.4) * 7
  const [box, lid, band] = [['#d3283a', '#ef4150', '#ffcf4a'], ['#17694c', '#21875f', '#fff'], ['#fff', '#eaf3f6', '#d3283a']][s.got % 3]
  g.save(); g.translate(e.x - s.dist, y); g.rotate(Math.sin(s.time * 1.7) * .09)
  g.fillStyle = '#ffe08a66'; g.beginPath(); g.arc(0, 0, 52 + Math.sin(s.time * 4) * 4, 0, 7); g.fill()
  g.fillStyle = box; g.fillRect(-27, -8, 54, 36)
  g.fillStyle = '#00000018'; g.fillRect(9, -8, 18, 36)
  g.fillStyle = lid; g.fillRect(-31, -19, 62, 13)
  g.fillStyle = band; g.fillRect(-5, -19, 10, 47)
  fill(P('M0-19C-8-40-30-36-24-24-20-17-8-18 0-19 8-18 20-17 24-24 30-36 8-40 0-19z'), band)
  g.restore()
}
function aurora(a) {
  ;['#5fe3b0', '#58c9d8', '#8fe38a'].forEach((c, n) => {
    const top = H * (.1 + n * .09), b = g.createLinearGradient(0, top, 0, top + H * .3)
    b.addColorStop(0, c + '00'); b.addColorStop(.35, c + '66'); b.addColorStop(1, c + '00')
    g.globalAlpha = a; g.fillStyle = b; g.beginPath()
    const wave = x => Math.sin(x / W * 5 + n * 2 + s.time * .25) * H * .05
    for (let x = 0; x < W + 30; x += 30) g.lineTo(x, top + wave(x))
    for (let x = Math.ceil(W / 30) * 30; x >= 0; x -= 30) g.lineTo(x, top + H * .3 + wave(x))
    g.fill()
  })
  g.globalAlpha = 1
}
function santa(a) {
  const x = W + 200 - (s.time * 46) % (W + 460), y = H * .2 + Math.sin(s.time * .9) * 8
  g.save(); g.globalAlpha = a; g.translate(x, y); g.scale(-1, 1); g.translate(-60, 0)
  g.fillStyle = g.strokeStyle = '#fff4d6'; g.lineWidth = 2
  g.fill(SLEIGH); g.stroke(P('M-4 6H44Q54 6 54-2M46-10Q80-16 140-6'))
  g.beginPath(); g.arc(20, -20, 8, 0, 7); g.arc(9, -14, 8, 0, 7); g.fill(); g.fill(P('M13-25 27-25 14-38z'))
  for (const d of [72, 112]) { g.save(); g.translate(d, 0); g.fill(DEER); g.stroke(DEER); g.restore() }
  g.restore()
}
function snow() {
  g.fillStyle = '#fff'
  flakes.forEach(([a, b, z], i) => {
    const x = (((a * W * 1.2 - s.dist * z * .16 + Math.sin(s.time + i) * 14) % (W + 20)) + W + 20) % (W + 20) - 10
    const y = (b * H + s.time * 26 * z) % (H + 10)
    g.globalAlpha = .55 + z * .1; g.beginPath(); g.arc(x, y, z, 0, 7); g.fill()
  })
  g.globalAlpha = 1
}
function garland() {
  const n = Math.max(2, Math.round(W / 220)), w = W / n
  g.strokeStyle = '#17694c'; g.lineWidth = 4; g.beginPath(); g.moveTo(0, 6)
  for (let i = 0; i < n; i++) g.quadraticCurveTo((i + .5) * w, 58, (i + 1) * w, 6)
  g.stroke()
  for (let i = 0; i < n * 6; i++) { const t = (i % 6 + .5) / 6; bulb((Math.floor(i / 6) + t) * w, 6 + 104 * t * (1 - t) + 7, i, 6) }
}
function plane(x, y, turn, z) {
  g.save(); g.translate(x, y); g.rotate(turn); g.scale(z, z); fill(PLANE, '#e02b3c'); fill(FOLD, '#9c1626'); g.restore()
}
function sea(night) {
  const top = H * .8, b = g.createLinearGradient(0, top, 0, H)
  b.addColorStop(0, blend('#4a97a4', '#17495b', night)); b.addColorStop(1, blend('#1f6172', '#0a2636', night))
  g.fillStyle = b; g.fillRect(0, top, W, H - top)
  g.strokeStyle = '#ffffff40'; g.lineWidth = 3; g.lineCap = 'round'
  for (let r = 0; r < 4; r++) {
    const y = top + 16 + r * (H * .2 / 4), gap = 170 + r * 50, off = (s.dist * (.4 + r * .2)) % gap
    for (let x = -off - gap + (r % 2) * 60; x < W; x += gap) { g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 22, y - 7, x + 44 + r * 8, y); g.stroke() }
  }
}
function draw() {
  const t = s.day * 4, i = Math.min(3, Math.floor(t)), night = 1 - Math.abs(s.day * 2 - 1)
  const b = g.createLinearGradient(0, 0, 0, H * .82)
  SKIES[i].forEach((c, j) => b.addColorStop([0, .62, 1][j], blend(c, SKIES[i + 1][j], t - i)))
  g.fillStyle = b; g.fillRect(0, 0, W, H)
  if (night > .3) {
    g.globalAlpha = (night - .3) / .7; g.fillStyle = '#fff4ea'
    stars.forEach(([x, y, r]) => { g.beginPath(); g.arc(x * W, y * H, r, 0, 7); g.fill() })
    g.globalAlpha = 1
  }
  // Sun sets, moon crosses, sun rises again.
  g.fillStyle = blend('#fff0c4', '#fff4ea', night); g.beginPath()
  const low = Math.abs(((s.day * 2 + .5) % 1) - .5) * 2
  g.arc(W * .74, mix(H * .84, H * .24, low), clamp(W * .06, 34, 62), 0, 7)
  if (night > .5 || s.day > .02) g.fill()
  for (let c = 0; c < 6; c++) {
    const span = W + 360, z = .7 + c % 3 * .35
    const x = (((c * 0.618 * span * 1.3 - s.dist * (.12 + c % 3 * .1)) % span) + span) % span - 180
    g.save(); g.translate(x, H * (.16 + (c * .37 % 1) * .42)); g.scale(z, z); fill(CLOUD, night > .5 ? '#ffffff26' : '#ffffff70'); g.restore()
  }
  if (night > .4) { aurora((night - .4) / .6); santa((night - .4) / .6) }
  sea(night)
  shore(-s.dist, false, gift.fromCity, night)
  if (s.island !== null) shore(s.island - s.dist, true, gift.toCity, night)
  if (s.mode === 'start') {
    shore(W - 300 * k, true, gift.toCity, night)
    plane(W / 2, H * .72 + Math.sin(s.time * 1.8) * 8, 0, 1.2)
    snow(); garland()
    return
  }
  snow()
  if (s.env) present(s.env)
  s.sparks.forEach(p => { g.globalAlpha = p.life; g.fillStyle = p.c; g.beginPath(); g.arc(p.x, p.y, 5 * p.life + 1, 0, 7); g.fill() }); g.globalAlpha = 1
  const px = W * .28
  if (s.mode === 'land') {
    const e = 1 - (1 - s.land) ** 2
    plane(mix(px, W - 300 * k + 174 * k, e), mix(s.y, H - 250 * k + 110 * k, e) - Math.sin(e * Math.PI) * 50, e * .5, mix(1.25, .5, e))
  } else {
    // A string of Christmas lights trails behind the plane.
    const at = t => [px - 26 - 150 * t, s.y + 4 - s.vy * .3 * t * t + Math.sin(s.time * 5 - t * 6) * 9 * t]
    g.strokeStyle = '#0d3b30'; g.lineWidth = 2; g.beginPath()
    for (let i = 0; i <= 20; i++) g.lineTo(...at(i / 20))
    g.stroke()
    for (let i = 1; i <= 8; i++) bulb(...at(i / 8), i, 5)
    plane(px, s.y, clamp(s.vy / 700, -.5, .5), 1.25)
  }
}

/* ---------- Flying: nothing can crash, a missed present comes back ---------- */
const speed = () => clamp(W * .3, 150, 290)
function place(first) {
  const range = [H * .24, H * .62]
  const y = s.misses ? clamp(s.y, ...range) : mix(...range, .5 + .5 * Math.sin(s.got * 2.3 + .6))
  s.env = {x: s.dist + W + (first ? 120 : 60), y}
}
function tip(text) { $('tip').textContent = text; $('tip').hidden = !text }
const count = () => { $('count').textContent = `${s.got} of ${total} presents` }
function step(dt) {
  s.time += dt
  s.sparks = s.sparks.filter(p => (p.life -= dt * 1.2) > 0)
  s.sparks.forEach(p => { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 260 * dt })
  const goal = s.mode === 'start' ? 0 : total ? s.got / total : 1
  s.day += (goal - s.day) * Math.min(1, dt * .9)
  if (s.mode === 'land') {
    s.land = Math.min(1, s.land + dt / 1.8)
    if (s.land === 1) finish()
    return
  }
  if (s.mode !== 'fly') return
  s.dist += speed() * dt
  s.vy = clamp(s.vy + (s.hold ? -620 : 330) * dt, -290, 210)
  s.y += s.vy * dt
  if (s.y < 90) { s.y = 90; s.vy = Math.max(0, s.vy) }
  if (s.y > H * .78) { s.y = H * .78; s.vy = -150 }
  const e = s.env
  if (e) {
    const dx = e.x - s.dist - W * .28, dy = s.y - e.y, near = 58 + s.misses * 26
    if (Math.abs(dx) < 130) e.y += dy * Math.min(1, dt * (.4 + s.misses * .5))
    if (Math.hypot(dx, dy) < near) return open()
    if (dx < -W * .28 - 60) { s.misses++; place(); tip('That one is coming around again.'); setTimeout(() => tip(''), 2600) }
  }
  if (s.island !== null && s.island - s.dist <= W - 300 * k) { s.dist = s.island - (W - 300 * k); s.mode = 'land'; chime(3) }
}
let last = 0
function loop(now) {
  step(Math.min(.04, (now - last) / 1000 || 0)); last = now
  draw(); requestAnimationFrame(loop)
}

/* ---------- Sound ---------- */
let audio, loud = true
// Jingle Bells, one line per present: [semitones above C, beats]
const TUNE = [
  [[4, 1], [4, 1], [4, 2], [4, 1], [4, 1], [4, 2]],
  [[4, 1], [7, 1], [0, 1.5], [2, .5], [4, 4]],
  [[5, 1], [5, 1], [5, 1.5], [5, .5], [5, 1], [4, 1], [4, 1], [4, .5], [4, .5]],
  [[7, 1], [7, 1], [5, 1], [2, 1], [0, 4]]
]
function chime(n) {
  if (!loud || !audio) return
  let t = audio.currentTime + .02
  for (const [note, beats] of TUNE[n]) {
    const f = 523.25 * 2 ** (note / 12)
    for (const [m, v] of [[1, .13], [2.76, .04], [5.4, .015]]) {
      const o = audio.createOscillator(), a = audio.createGain()
      o.frequency.value = f * m
      a.gain.setValueAtTime(0, t); a.gain.linearRampToValueAtTime(v, t + .01); a.gain.exponentialRampToValueAtTime(.0008, t + .9 / m ** .5)
      o.connect(a).connect(audio.destination); o.start(t); o.stop(t + 1)
    }
    t += beats * .21
  }
}
$('sound').onclick = () => { loud = !loud; $('sound').textContent = loud ? 'Sound on' : 'Sound off'; $('sound').setAttribute('aria-pressed', loud) }

/* ---------- Photos and letter ---------- */
// Santa hats sit on top of the photo, so the photo itself is untouched.
// x, y: middle of the white brim, w: hat width, all in percent of the photo; r: tilt in degrees.
const HAT = `<svg viewBox="0 0 120 100" aria-hidden="true"><path d="M14 80C18 40 38 8 66 8 92 8 106 26 108 52L98 55C94 44 90 40 86 40 94 54 102 66 106 80z" fill="#d3283a"/><path d="M66 8C92 8 106 26 108 52L98 55C94 44 90 40 86 40 94 54 102 66 106 80H78C84 58 80 34 66 8z" fill="#a81c2c"/><rect x="6" y="72" width="108" height="24" rx="12" fill="#fff"/><path d="M18 90Q60 97 102 90" fill="none" stroke="#cfdde4" stroke-width="3" stroke-linecap="round"/><circle cx="104" cy="60" r="11" fill="#fff"/><path d="M98 66q6 5 12-1" fill="none" stroke="#cfdde4" stroke-width="2.5" stroke-linecap="round"/></svg>`
function picture(p, i) {
  if (!p.src) { const d = document.createElement('div'); d.className = 'empty'; d.textContent = `Your photo ${i + 1} goes here`; return d }
  const img = new Image()
  if (p.w) { img.width = p.w; img.height = p.h }
  img.alt = `Photo ${i + 1}`; img.src = p.src
  const shot = document.createElement('div'); shot.className = 'shot'; shot.append(img)
  for (const h of p.hats || []) {
    shot.insertAdjacentHTML('beforeend', HAT)
    Object.assign(shot.lastChild.style, {left: h.x + '%', top: h.y + '%', width: h.w + '%', transform: `translate(-50%,-84%) rotate(${+h.r || 0}deg) scaleX(${h.flip ? -1 : 1})`})
  }
  return shot
}
let opened = 0
function open() {
  const i = s.got, p = photos[i]
  s.mode = 'card'; s.hold = false; s.env = null; s.misses = 0; s.got++
  for (let n = 0; n < 26; n++) s.sparks.push({x: W * .28, y: s.y, vx: Math.cos(n) * (60 + n * 9), vy: Math.sin(n * 1.7) * 190 - 60, life: 1, c: ['#ffcf4a', '#fff', '#e4313f'][n % 3]})
  tip(''); count(); chime(i % 3)
  $('pic').replaceChildren(picture(p, i))
  $('for').textContent = 'Merry Christmas'
  $('words').textContent = p.text || ''; $('words').hidden = !p.text
  $('next').textContent = s.got < total ? 'Keep flying' : 'Fly home'
  opened = performance.now(); $('card').showModal(); $('card').scrollTop = 0; $('next').focus({preventScroll: true})
}
$('next').onclick = () => { if (performance.now() - opened > 500) $('card').close() }
$('card').onkeydown = e => { if (e.repeat) e.preventDefault() }
$('card').onclose = () => {
  if (s.mode !== 'card') return
  s.mode = 'fly'; s.vy = -60
  if (s.got < total) place(); else { s.island = s.dist + W + 80; tip('Home is just ahead.') }
}
function finish() {
  s.mode = 'end'; tip(''); $('hud').hidden = true
  $('endTitle').textContent = `Merry Christmas, ${gift.to}`
  showEnd()
}
function showEnd() {
  $('letter').textContent = gift.letter; $('sign').textContent = gift.sign
  $('album').replaceChildren(...photos.map((p, i) => {
    const f = document.createElement('figure'), c = document.createElement('figcaption'), b = document.createElement('b')
    b.textContent = 'Merry Christmas'; c.append(b, p.text || ''); f.append(picture(p, i), c)
    return f
  }))
  $('album').hidden = true; $('look').hidden = !total
  $('end').showModal(); $('end').scrollTop = 0
}
function fly() {
  Object.assign(s, {mode: 'fly', dist: 0, y: H * .5, vy: -80, hold: false, got: 0, misses: 0, env: null, island: null, land: 0, day: 0, sparks: []})
  try { audio ||= new AudioContext(); audio.resume() } catch {}
  $('start').hidden = true; $('hud').hidden = false; count()
  if (total) place(true); else s.island = W + 200
  tip('Hold to climb, let go to glide'); setTimeout(() => s.got || s.misses || tip(''), 5000)
}
$('fly').onclick = fly
$('look').onclick = () => {
  $('look').hidden = true; $('album').hidden = false
  $('album').focus({preventScroll: true}); $('album').scrollIntoView({block: 'start'})
}
$('again').onclick = () => $('end').close()
$('end').onclose = fly

/* ---------- Controls ---------- */
cv.onpointerdown = () => { s.hold = true }
for (const n of ['pointerup', 'pointercancel', 'blur']) addEventListener(n, () => { s.hold = false })
const up = e => e.code === 'Space' || e.code === 'ArrowUp'
addEventListener('keydown', e => { if (up(e) && s.mode === 'fly' && e.target.tagName !== 'BUTTON') { e.preventDefault(); s.hold = true } })
addEventListener('keyup', e => { if (up(e)) s.hold = false })
addEventListener('contextmenu', e => { if (e.target === cv) e.preventDefault() })
function size() {
  const r = Math.min(2, devicePixelRatio || 1), oldH = H
  W = innerWidth; H = innerHeight; k = Math.min(1.3, W * .47 / 300, H * .42 / 250)
  cv.width = W * r; cv.height = H * r; g.setTransform(r, 0, 0, r, 0, 0)
  if (oldH) { s.y *= H / oldH; if (s.env) { s.env.y *= H / oldH; s.env.x = Math.min(s.env.x, s.dist + W + 60) } }
}
addEventListener('resize', size); size()

/* ---------- Password: gift.js is encrypted, and only the right password decrypts it ---------- */
const bytes = b => Uint8Array.from(atob(b), c => c.charCodeAt(0))
// The photo page tidies the password in the same way before locking. Keep both in step.
const tidy = p => p.normalize('NFKC').trim().toLowerCase().replace(/\s+/g, ' ')
async function unlock(pass) {
  const raw = await crypto.subtle.importKey('raw', new TextEncoder().encode(tidy(pass)), 'PBKDF2', false, ['deriveKey'])
  const key = await crypto.subtle.deriveKey({name: 'PBKDF2', hash: 'SHA-256', salt: bytes(box.salt), iterations: box.rounds}, raw, {name: 'AES-GCM', length: 256}, false, ['decrypt'])
  return JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({name: 'AES-GCM', iv: bytes(box.iv)}, key, bytes(box.data))))
}
$('lock').hidden = !box; $('ready').hidden = !!box
if (box) $('line').textContent = 'Type the password to open your Christmas gift'
$('lock').onsubmit = async e => {
  e.preventDefault()
  if (!$('pass').value.trim()) return $('pass').focus()
  if (!window.crypto?.subtle) { $('wrong').textContent = 'This browser cannot open the gift. Try Chrome or Safari.'; return }
  $('unlock').disabled = true; $('unlock').textContent = 'Opening'; $('wrong').textContent = ''
  try {
    load(await unlock($('pass').value))
    $('pass').value = ''; $('lock').hidden = true; $('ready').hidden = false; $('fly').focus()
  } catch (err) {
    $('wrong').textContent = err.name === 'OperationError' ? 'That password did not work. Check the spelling and try again.' : 'The gift could not be opened. Reload the page and try again.'
  }
  $('unlock').disabled = false; $('unlock').textContent = 'Open the gift'
}

requestAnimationFrame(loop)
}
