// Builds the narrow display face used for headings: Bodoni Moda (SIL OFL 1.1) scaled horizontally.
import fs from 'node:fs'
import opentype from 'opentype.js'
import wawoff from 'wawoff2'
const SX = 0.56
const src = 'node_modules/@fontsource/bodoni-moda/files/bodoni-moda-latin-700-normal.woff2'
const raw = Buffer.from(await wawoff.decompress(fs.readFileSync(src)))
const font = opentype.parse(raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.byteLength))
const glyphs = []
for (let i = 0; i < font.glyphs.length; i++) {
  const g = font.glyphs.get(i)
  const path = new opentype.Path()
  path.commands = g.path.commands.map((c) => {
    const o = { ...c }
    for (const k of ['x', 'x1', 'x2']) if (k in o) o[k] = Math.round(o[k] * SX)
    return o
  })
  glyphs.push(new opentype.Glyph({ name: g.name || `g${i}`, unicode: g.unicode, unicodes: g.unicodes, advanceWidth: Math.round((g.advanceWidth || 0) * SX), path }))
}
const out = new opentype.Font({ familyName: 'Luma Didone', styleName: 'Regular', unitsPerEm: font.unitsPerEm, ascender: font.ascender, descender: font.descender, glyphs })
fs.writeFileSync('public/fonts/luma-didone.woff2', await wawoff.compress(Buffer.from(out.toArrayBuffer())))
console.log('ok', glyphs.length, 'glyphs')
