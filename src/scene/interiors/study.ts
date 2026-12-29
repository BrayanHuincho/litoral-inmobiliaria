import * as T from 'three'
import type { Studio } from './craft'
import { randomSource } from '../../core/math'
const titles = [
  'MOBY DICK',
  'MAR ADENTRO',
  'LA ODISEA',
  'EL ALEPH',
  'LA CIUDAD Y LOS PERROS',
  'TRILCE',
  'ORTIZ DE ZEVALLOS',
  'EL VIEJO Y EL MAR',
  'LIMA MODERNA',
  'LOS RÍOS PROFUNDOS',
  'FORMAS DEL AGUA',
  'WALDEN',
  'LA ISLA DEL TESORO',
  'RÍO ABIERTO',
  'PIEDRA Y LUZ',
  'PARACAS',
  'ATLAS DEL PACÍFICO',
  'LA CASA VERDE',
  'EL MAR',
  'RAYUELA',
  'TIERRA DE NADIE',
  'LAS CIUDADES INVISIBLES',
  'LA COSTA',
  'ARQUITECTURA',
]
const bindings = [
  '#203932',
  '#a15138',
  '#d7b588',
  '#32424a',
  '#f1e6cd',
  '#562d27',
  '#7f855f',
  '#192633',
]
function library(s: Studio) {
  const { box, f, place } = s
  const canvas = document.createElement('canvas')
  canvas.width = 1536
  canvas.height = 512
  const ctx = canvas.getContext('2d')!
  const spines = new T.CanvasTexture(canvas)
  spines.colorSpace = T.SRGBColorSpace
  spines.anisotropy = 4
  const jacket = new T.MeshStandardMaterial({ map: spines, roughness: 0.71 })
  titles.forEach((title, i) => {
    ctx.save()
    ctx.translate(i * 64, 0)
    ctx.fillStyle = bindings[i % 8]
    ctx.fillRect(0, 0, 64, 512)
    ctx.fillStyle = [2, 4].includes(i % 8) ? '#352219' : '#ffdda0'
    ctx.fillRect(5, 22, 54, 3)
    if (i % 3 !== 1) ctx.fillRect(5, 29, 54, 1)
    ctx.fillRect(5, 446, 54, 3)
    ctx.textAlign = 'center'
    ctx.font = 'bold 23px Georgia'
    ctx.fillText(String(i + 1).padStart(2, '0'), 32, 483)
    ctx.translate(32, 230)
    ctx.rotate(Math.PI / 2)
    ctx.font = i % 2 ? 'bold 28px Georgia' : 'bold 23px Arial'
    ctx.fillText(title, 0, 9, 346)
    ctx.restore()
  })
  const random = randomSource(1001)
  const covers = bindings.map((color) => new T.MeshStandardMaterial({ color, roughness: 0.68 }))
  function volume(index: number, y: number, z: number, flat = false) {
    const i = index % titles.length
    const w = 0.042 + random() * 0.041,
      h = 0.259 + random() * 0.119,
      d = 0.234 + random() * 0.08
    const x = -7.354 - random() * 0.025
    const finish = covers[i % covers.length]
    const height = flat ? w : h,
      depth = flat ? h : w
    box(
      f.parchment,
      x - d / 2 - 0.006,
      y + height / 2,
      z + depth / 2,
      d - 0.014,
      height - 0.009,
      depth - 0.009,
    )
    for (const sign of [-1, 1]) {
      box(
        finish,
        x - d / 2,
        y + height / 2 + (flat ? (sign * (w - 0.004)) / 2 : 0),
        z + depth / 2 + (flat ? 0 : (sign * (w - 0.004)) / 2),
        d,
        flat ? 0.005 : h,
        flat ? h : 0.005,
      )
    }
    const panel = new T.PlaneGeometry(w, h, 6, 1)
    const uv = panel.getAttribute('uv'),
      pos = panel.getAttribute('position')
    for (let j = 0; j < uv.count; j++) {
      const u = uv.getX(j)
      pos.setZ(j, 0.007 * Math.sin(u * Math.PI))
      uv.setX(j, (i + 0.03 + u * 0.94) / titles.length)
    }
    panel.computeVertexNormals()
    if (flat) panel.rotateZ(Math.PI / 2)
    panel.rotateY(Math.PI / 2)
    place(panel, jacket, x, y + height / 2, z + depth / 2)
    return [height, depth]
  }
  for (let level = 0; level < 3; level++) {
    const base = 1.23 + 0.56 * level
    let z = -7.132
    for (let n = 0; n < 13 + level; n++) z += volume(level * 16 + n, base, z)[1] + 0.003
    let y = base
    for (let n = 0; n < 3 + (level % 2); n++) y += volume(7 + level * 3 + n, y, z + 0.068, true)[0]
    z = -5.49 + level * 0.18
    for (let n = 0; n < 6; n++) z += volume(9 + level * 8 + n, base, z)[1] + 0.002
  }
  s.pot(-7.55, 1.23, -4.722, 0.85)
  const ring = new T.TorusGeometry(0.126, 0.022, 8, 32)
  place(ring, f.brass, -7.53, 1.956, -4.756).rotation.y = Math.PI / 2
  box(f.alabaster, -7.53, 1.824, -4.756, 0.18, 0.07, 0.23)
}
function startup() {
  const canvas = document.createElement('canvas')
  canvas.width = 960
  canvas.height = 540
  const g = canvas.getContext('2d')!
  const sky = g.createLinearGradient(0, 0, 0, 540)
  sky.addColorStop(0, '#081322')
  sky.addColorStop(0.67, '#382440')
  sky.addColorStop(1, '#fa4559')
  g.fillStyle = sky
  g.fillRect(0, 0, 960, 540)
  const rng = randomSource(34)
  for (let i = 0; i < 240; i++) {
    g.fillStyle = i % 4 ? '#ffffff55' : '#ff674b'
    g.fillRect(rng() * 960, rng() * 450, 1 + rng() * 3, 2)
  }
  g.fillStyle = '#ff4056'
  g.beginPath()
  g.arc(757, 262, 172, 0, Math.PI * 2)
  g.fill()
  for (let layer = 0; layer < 3; layer++) {
    g.fillStyle = ['#792d48', '#381b36', '#0c1521'][layer]
    for (let x = 0; x < 960; x += 30) {
      const y = 355 + layer * 56 - rng() * 106
      g.fillRect(x, y, 32, 540 - y)
      g.fillRect(x + 7, y - 9, 13, 10)
      if (rng() > 0.71) g.fillRect(x + 15, y - 62, 3, 59)
    }
  }
  g.fillStyle = '#fffbf2'
  g.font = '900 118px Arial'
  g.fillText('VALORANT', 73, 283)
  g.font = 'bold 21px Arial'
  g.fillText('INICIANDO PARTIDA', 82, 454)
  g.fillText('84 %', 818, 454)
  g.fillStyle = '#526071'
  g.fillRect(82, 474, 794, 8)
  g.fillStyle = '#ff425b'
  g.fillRect(82, 474, 668, 8)
  const map = new T.CanvasTexture(canvas)
  map.colorSpace = T.SRGBColorSpace
  map.anisotropy = 4
  return new T.MeshBasicMaterial({ map, toneMapped: false })
}
export function study(s: Studio) {
  const { f, box, disk, pot, shadow } = s
  library(s)
  box(f.ash, -5.75, 0.796, -6.84, 3.65, 0.086, 0.93, 0.022)
  for (const x of [-7.25, -4.25]) box(f.oak, x, 0.381, -6.84, 0.116, 0.758, 0.833, 0.014)
  box(f.oak, -5.75, 0.685, -6.84, 2.88, 0.146, 0.742)
  box(f.brass, -5.745, 0.688, -6.46, 0.324, 0.012, 0.014)
  box(f.moss, -5.8, 0.843, -6.596, 1.15, 0.007, 0.416, 0.003)
  disk(f.graphite, -5.875, 0.854, -7.024, 0.165, 0.022)
  box(f.graphite, -5.875, 1, -7.024, 0.079, 0.28, 0.04, 0.01)
  box(f.graphite, -5.875, 1.304, -6.993, 1.117, 0.64, 0.051, 0.022)
  const monitor = new T.PlaneGeometry(1.086, 0.604)
  s.place(monitor, startup(), -5.875, 1.305, -6.965)
  disk(f.led, -5.358, 1.002, -6.966, 0.002, 0.006).rotation.x = Math.PI / 2
  box(f.steel, -5.87, 0.854, -6.582, 0.512, 0.016, 0.184, 0.007)
  const rows = [
    [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 2],
    [1.5, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1.5],
    [1.8, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 2.2],
    [2, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 3],
    [1, 1, 1.5, 6, 1.5, 1, 1, 1, 1],
  ]
  const labels = ['1234567890-+⌫←', '⇥QWERTYUIOP[]↵', '⇪ASDFGHJKLÑ´↵', '⇧ZXCVBNM,.-⇧', '⌃⊞⌥ ⌥←↓↑→']
  const keys = document.createElement('canvas')
  keys.width = 960
  keys.height = 340
  const letters = keys.getContext('2d')!
  letters.font = 'bold 31px Arial'
  letters.textAlign = 'center'
  letters.textBaseline = 'middle'
  letters.fillStyle = '#262c2c'
  rows.forEach((row, i) => {
    let x = -6.11
    for (const [key, unit] of row.entries()) {
      const span = unit * 0.032
      letters.fillText(labels[i][key] ?? '', (x + span / 2 + 6.11) * 2000, 34 + i * 68)
      box(f.china, x + span / 2, 0.867, -6.65 + 0.034 * i, span - 0.003, 0.011, 0.03, 0.003)
      x += span
    }
  })
  const legends = new T.MeshBasicMaterial({
    map: new T.CanvasTexture(keys),
    transparent: true,
    depthWrite: false,
  })
  s.place(new T.PlaneGeometry(0.48, 0.17).rotateX(-Math.PI / 2), legends, -5.87, 0.8728, -6.582)
  const mouse = s.place(new T.SphereGeometry(1, 20, 12), f.china, -5.425, 0.849, -6.577)
  mouse.scale.set(0.048, 0.042, 0.081)
  box(f.graphite, -5.425, 0.888, -6.596, 0.003, 0.003, 0.042)
  disk(f.graphite, -5.425, 0.887, -6.605, 0.011, 0.009).rotation.z = Math.PI / 2
  shadow(-5.425, 0.847, -6.577, 0.15, 0.22)
  pot(-6.899, 0.84, -6.815, 0.97)
  shadow(-5.875, 0.842, -7.024, 0.78, 0.42)
  disk(f.brass, -4.71, 0.858, -6.914, 0.121, 0.036)
  s.tube(f.brass, 0.013, [
    [-4.71, 0.87, -6.914],
    [-4.58, 1.251, -6.964],
    [-4.96, 1.504, -6.844],
  ])
  disk(f.graphite, -4.58, 1.251, -6.964, 0.034, 0.029).rotation.x = Math.PI / 2
  disk(f.brass, -4.96, 1.46, -6.844, 0.042, 0.129, 0.142)
  disk(f.led, -4.96, 1.392, -6.844, 0.132, 0.009)
}
