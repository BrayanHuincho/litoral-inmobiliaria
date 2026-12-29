import { study } from './study'
import * as T from 'three'
import { tap, television } from './suites'
import type { Studio } from './craft'
function chair(s: Studio, x: number, z: number, dir: number, fabric = s.f.flax) {
  const { box, tube, shadow, f } = s
  shadow(x, 0, z, 0.95, 0.95)
  for (const a of [-1, 1])
    for (const b of [-1, 1]) {
      const y = b === dir ? 0.81 : 0.43
      tube(f.oak, 0.021, [
        [x + a * 0.237, 0.012, z + b * 0.234],
        [x + a * 0.192, 0.412, z + b * 0.194],
        [x + a * 0.202, y, z + b * 0.22],
      ])
    }
  box(f.oak, x, 0.406, z, 0.466, 0.052, 0.473, 0.022)
  box(fabric, x, 0.468, z, 0.517, 0.098, 0.494, 0.048)
  const g = new T.CylinderGeometry(0.34, 0.33, 0.29, 22, 2, true, -0.94, 1.88)
  const back = s.place(g, fabric, x, 0.73, z - dir * 0.064)
  back.rotation.y = dir === 1 ? 0 : Math.PI
  fabric.side = T.DoubleSide
  for (const y of [0.584, 0.875]) {
    const arc = new T.TorusGeometry(0.34, 0.014, 6, 26, 1.88)
    arc.rotateZ(Math.PI / 2 - 0.94)
    arc.rotateX((dir * Math.PI) / 2)
    s.place(arc, f.oak, x, y, z - dir * 0.064)
  }
}
function kitchen(s: Studio) {
  const { f, box, disk, tube, pot, shadow } = s
  for (let i = 1; i < 10; i++) {
    const x = i === 1 ? 1.42 : 0.58 + 0.76 * i
    box(f.ash, x, 0.456, -7.317, i === 1 ? 0.588 : 0.752, 0.904, 1.02)
    if (i < 2 || i > 7) box(f.ash, x, 1.933, -7.317, i === 1 ? 0.588 : 0.752, 2.018, 1.02)
    else box(f.ash, x, 2.322, -7.517, 0.752, 1.24, 0.62)
    if (i === 8)
      for (const y of [1.2, 1.828]) {
        box(f.screen, x, y, -6.793, 0.71, 0.595, 0.028, 0.011)
        tube(f.steel, 0.014, [
          [x - 0.29, y + 0.117, -6.752],
          [x + 0.29, y + 0.117, -6.752],
        ])
        for (const dx of [-0.202, 0.202])
          disk(f.steel, x + dx, y + 0.228, -6.757, 0.034, 0.04).rotation.x = Math.PI / 2
      }
    if (i === 1) box(f.graphite, x - 0.29, 1.46, -6.763, 0.027, 0.67, 0.048, 0.013)
  }
  box(f.alabaster, 4, 0.94, -7.275, 4.565, 0.064, 1.056)
  box(f.alabaster, 4, 1.334, -7.688, 4.565, 0.733, 0.061)
  box(f.led, 4, 1.682, -7.274, 4.47, 0.014, 0.036)
  box(f.screen, 4.82, 0.986, -7.216, 1.09, 0.027, 0.584, 0.012)
  for (const x of [4.56, 5.07])
    for (const z of [-7.09, -7.35]) {
      const rim = s.place(new T.TorusGeometry(0.11, 0.004, 5, 24), f.steel, x, 1.004, z)
      rim.rotation.x = Math.PI / 2
    }
  pot(2.14, 0.975, -7.28, 1.14)
  box(f.ash, 4, 0.43, -5.145, 3.82, 0.843, 0.881)
  for (const [x, z, w, d] of [
    [2.385, -5.15, 0.77, 1.06],
    [4.815, -5.15, 2.37, 1.06],
    [3.2, -5.557, 0.86, 0.246],
    [3.2, -4.743, 0.86, 0.246],
  ]) {
    box(f.alabaster, x, 0.92, z, w, 0.146, d)
  }
  for (const x of [2.063, 5.937]) box(f.alabaster, x, 0.42, -5.15, 0.121, 0.844, 1.06)
  box(f.steel, 3.2, 0.857, -5.15, 0.859, 0.012, 0.571)
  for (const x of [2.78, 3.62]) box(f.steel, x, 0.93, -5.15, 0.021, 0.134, 0.569, 0.009)
  for (const z of [-5.425, -4.875]) box(f.steel, 3.2, 0.93, z, 0.861, 0.134, 0.02, 0.009)
  disk(f.graphite, 3.2, 0.867, -5.16, 0.054, 0.009)
  tap(s, 3.2, 0.995, -5.489, 1.24)
  shadow(4.71, 1, -5.17, 0.96, 0.52)
  box(f.oak, 4.71, 1.018, -5.17, 0.825, 0.047, 0.464, 0.022)
  s.lathe(f.china, 4.71, 1.045, -5.17, [
    [0, 0],
    [0.13, 0],
    [0.236, 0.12],
    [0.23, 0.13],
    [0.126, 0.025],
    [0, 0.024],
  ])
  for (let i = 0; i < 5; i++)
    s.place(
      new T.SphereGeometry(0.076, 16, 10),
      i % 2 ? f.ochre : f.leaves,
      4.71 + Math.sin(i * 2) * 0.099,
      1.149 + i * 0.014,
      -5.17 + Math.cos(i * 2) * 0.086,
    )
}
function dining(s: Studio) {
  const { box, f, shadow, disk, lathe } = s
  shadow(4, 0, -2, 5.05, 2.87)
  box(f.ash, 4, 0.744, -2, 3.48, 0.09, 1.339, 0.042)
  for (const x of [2.92, 5.08]) disk(f.oak, x, 0.353, -2, 0.16, 0.705, 0.226).scale.z = 1.75
  for (const dir of [-1, 1])
    for (const x of [2.8, 4, 5.2]) {
      chair(s, x, -2 + dir * 1.015, dir)
      const z = -2 + dir * 0.399
      disk(f.rug, x, 0.794, z, 0.236, 0.009)
      lathe(f.china, x, 0.8, z, [
        [0, 0],
        [0.126, 0],
        [0.18, 0.026],
        [0.18, 0.031],
        [0.131, 0.019],
        [0, 0.016],
      ])
      for (const dx of [-0.209, 0.209]) box(f.steel, x + dx, 0.806, z, 0.019, 0.009, 0.243, 0.004)
      lathe(f.glass, x + 0.202, 0.795, z - dir * 0.184, [
        [0, 0],
        [0.042, 0],
        [0.043, 0.145],
        [0.038, 0.145],
        [0.036, 0.009],
        [0, 0.009],
      ])
    }
  s.pot(4, 0.789, -2, 1.04)
  for (const x of [2.97, 5.03]) {
    disk(f.graphite, x, 2.677, -2, 0.008, 0.847)
    disk(f.brass, x, 2.308, -2, 0.053, 0.132)
    lathe(f.shade, x, 2.032, -2, [
      [0.322, 0],
      [0.387, 0.037],
      [0.395, 0.092],
      [0.333, 0.153],
      [0.192, 0.202],
      [0.046, 0.228],
    ])
    disk(f.led, x, 2.041, -2, 0.309, 0.017)
  }
}
function lounge(s: Studio) {
  const { box, f, disk, lathe, cushion, shadow } = s
  box(f.rug, -4, 0.013, -1.26, 5.32, 0.024, 3.77, 0.01)
  shadow(-4, 0.026, -2.07, 6.15, 2.74)
  box(f.oak, -4, 0.109, -2.219, 4.32, 0.128, 1.09, 0.036)
  box(f.linen, -4, 0.236, -2.219, 4.45, 0.171, 1.175, 0.083)
  box(f.flax, -4, 0.585, -2.727, 4.282, 0.85, 0.247, 0.114)
  for (const x of [-5.494, -4.5, -3.5, -2.506]) {
    box(f.linen, x, 0.391, -2.114, 0.99, 0.21, 0.91, 0.095)
    cushion(f.linen, x, 0.743, -2.489, 1.023, 0.695, 0.37).rotation.x = -0.255
  }
  for (const d of [-1, 1]) {
    const x = -4 + 2.12 * d
    box(f.flax, x, 0.456, -2.171, 0.295, 0.557, 1.203, 0.122)
    cushion(f.moss, x - d * 0.368, 0.77, -2.135, 0.628, 0.647, 0.267).rotation.set(
      -0.28,
      -d * 0.32,
      d * 0.155,
    )
    cushion(f.clay, x - d * 0.803, 0.675, -2.063, 0.546, 0.411, 0.203).rotation.set(
      -0.25,
      d * 0.16,
      0.03,
    )
    const lampX = -4 + d * 2.638
    disk(f.brass, lampX, 2.585, -2.184, 0.009, 1.021)
    disk(f.brass, lampX, 2.133, -2.184, 0.061, 0.178)
    lathe(f.shade, lampX, 1.682, -2.184, [
      [0.12, 0],
      [0.193, 0.041],
      [0.236, 0.154],
      [0.24, 0.248],
      [0.174, 0.336],
      [0.046, 0.393],
    ])
    for (let j = 0; j < 7; j++) {
      const tube = new T.TorusGeometry(0.238 - 0.091 * ((j - 3) / 3) ** 2, 0.0033, 5, 32)
      tube.rotateX(Math.PI / 2)
      s.place(tube, f.ochre, lampX, 1.748 + j * 0.045, -2.184)
    }
  }
  shadow(-4.17, 0.026, -0.58, 3.42, 1.53)
  box(f.oak, -4.17, 0.333, -0.58, 2.365, 0.131, 0.894, 0.06)
  for (const x of [-4.938, -3.402]) disk(f.ash, x, 0.159, -0.58, 0.17, 0.265, 0.195).scale.z = 1.65
  for (let i = 0; i < 3; i++)
    box(
      [f.ochre, f.parchment, f.moss][i],
      -3.602,
      0.416 + i * 0.033,
      -0.59,
      0.415,
      0.031,
      0.275,
      0.008,
    ).rotation.y = 0.08 * i
  television(s, -7.537, 1.345, -0.417, -1)
  for (let j = 0; j < 22; j++) box(f.ash, -7.83, 1.55, -1.53 + j * 0.107, 0.082, 3.1, 0.081, 0.008)
  box(f.ash, -7.54, 0.55, -0.417, 0.47, 0.293, 2.284, 0.04)
  for (const z of [-1.27, 0.437]) disk(f.graphite, -7.54, 0.225, z, 0.042, 0.43)
  box(f.graphite, -7.569, 0.807, -0.417, 0.061, 0.45, 0.207)
  shadow(-7.54, 0, -0.417, 1.38, 3.4)
}
export function socialRooms(s: Studio) {
  lounge(s)
  dining(s)
  kitchen(s)
  chair(s, -5.745, -5.921, 1, s.f.moss)
  study(s)
}
