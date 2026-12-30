// Draws bougainvillea-style blossom clusters on a canvas, so no cut-out photos are needed.
const PINKS = ['#e0148c', '#c90f7c', '#f23aa6', '#a80a66', '#ff62bb', '#d61c93']
const rng = (s) => () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646

// Offset from the anchored corner, in canvas sizes; branches fan out from there.
const SHAPES = {
  tl: { css: { left: 0, top: 0 }, w: 26, h: 58, o: [0, 0], a: [0.12, 1.45] },
  tr: { css: { right: '11vw', top: 0 }, w: 20, h: 40, o: [0.5, -0.08], a: [0.6, 2.55] },
  br: { css: { right: 0, bottom: 0 }, w: 28, h: 40, o: [1, 1], a: [3.25, 4.6] },
  b: { css: { left: '-6vw', bottom: 0 }, w: 50, h: 38, o: [0.5, 1.1], a: [3.65, 5.75] },
}

function blossom(c, x, y, r, rot, color, rand) {
  c.save()
  c.translate(x, y)
  c.rotate(rot)
  c.scale(1, 0.72 + rand() * 0.28)
  for (let i = 0; i < 3; i++) {
    c.rotate(2.094)
    const g = c.createLinearGradient(0, 0, 0, -r)
    g.addColorStop(0, '#7d0650')
    g.addColorStop(0.45, color)
    g.addColorStop(1, color)
    c.fillStyle = g
    c.beginPath()
    c.moveTo(0, 0)
    c.bezierCurveTo(-r * 0.85, -r * 0.3, -r * 0.55, -r * 0.95, 0, -r)
    c.bezierCurveTo(r * 0.55, -r * 0.95, r * 0.85, -r * 0.3, 0, 0)
    c.fill()
    c.strokeStyle = '#ffffff30'
    c.lineWidth = r * 0.04
    c.beginPath()
    c.moveTo(0, -r * 0.15)
    c.lineTo(0, -r * 0.8)
    c.stroke()
  }
  c.fillStyle = '#fff3cf'
  c.beginPath()
  c.arc(0, 0, r * 0.1, 0, 7)
  c.fill()
  c.restore()
}

function leaf(c, x, y, r, rot, color) {
  c.save()
  c.translate(x, y)
  c.rotate(rot)
  c.fillStyle = color
  c.beginPath()
  c.moveTo(0, 0)
  c.quadraticCurveTo(-r * 0.6, -r * 0.6, 0, -r * 1.4)
  c.quadraticCurveTo(r * 0.6, -r * 0.6, 0, 0)
  c.fill()
  c.restore()
}

export function drawBloom(canvas, seed) {
  const s = SHAPES[canvas.dataset.from]
  const small = innerWidth <= 800
  const inFigure = !!canvas.closest('figure')
  const css = inFigure ? { right: small ? '-20vw' : '-9vw', top: 0 } : s.css
  const k = inFigure ? (small ? 3 : 1.45) : small ? 1.9 : 1
  const vw = innerWidth / 100
  const W = s.w * vw * k
  const H = s.h * vw * k * (small ? 0.8 : 0.78)
  const dpr = Math.min(devicePixelRatio || 1, 2)
  Object.assign(canvas.style, { width: `${W}px`, height: `${H}px` })
  for (const [p, v] of Object.entries(css)) canvas.style[p] = typeof v === 'number' ? `${v}px` : v
  canvas.width = W * dpr
  canvas.height = H * dpr
  const c = canvas.getContext('2d')
  c.scale(dpr, dpr)
  const rand = rng(seed * 7919 + 11)
  const size = (small ? 3 : 1.25) * vw
  const hang = canvas.dataset.from[0] === 't'
  const items = []
  const branches = 15
  for (let b = 0; b < branches; b++) {
    let ang = s.a[0] + ((s.a[1] - s.a[0]) * (b + rand() * 0.8)) / branches
    let x = s.o[0] * W
    let y = s.o[1] * H
    const len = 0.5 + rand() * 0.38
    const steps = 30
    c.strokeStyle = '#4d5a2c'
    c.lineWidth = size * 0.09
    c.beginPath()
    c.moveTo(x, y)
    for (let i = 0; i < steps; i++) {
      x += (Math.cos(ang) * W * len) / steps
      y += (Math.sin(ang) * H * len) / steps
      // Hanging branches bend down with gravity.
      if (hang) ang += (Math.PI / 2 - ang) * 0.035
      c.lineTo(x, y)
      const t = i / steps
      const spread = size * (2.6 - t * 1.9)
      const n = t > 0.85 ? 2 : 5
      for (let j = 0; j < n; j++) items.push([x + (rand() - 0.5) * spread * 2, y + (rand() - 0.5) * spread * 2, rand()])
    }
    c.stroke()
  }
  for (const [x, y, q] of items) if (q < 0.34) leaf(c, x, y, size * 0.8, rand() * 6.3, q < 0.17 ? '#3f5a27' : '#5f7d35')
  // Darker blossoms first, so the bright ones sit on top and the cluster has depth.
  items.sort((a, b) => a[2] - b[2])
  for (const [x, y, q] of items) if (q >= 0.24) blossom(c, x, y, size * (0.5 + rand() * 0.35), rand() * 6.3, q < 0.5 ? '#8c0a58' : PINKS[(rand() * PINKS.length) | 0], rand)
}
