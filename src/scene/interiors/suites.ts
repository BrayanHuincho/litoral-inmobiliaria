import * as T from 'three'
import type { Studio } from './craft'
export function tap(s: Studio, x: number, y: number, z: number, k = 1) {
  const { tube, disk, f } = s
  disk(f.steel, x, y + 0.012, z, 0.052 * k, 0.024)
  disk(f.steel, x, y + 0.105 * k, z, 0.029 * k, 0.21 * k)
  tube(f.steel, 0.018 * k, [
    [x, y + 0.18 * k, z],
    [x, y + 0.3 * k, z],
    [x, y + 0.36 * k, z + 0.026 * k],
    [x, y + 0.38 * k, z + 0.1 * k],
    [x, y + 0.35 * k, z + 0.184 * k],
    [x, y + 0.28 * k, z + 0.2 * k],
  ])
  disk(f.steel, x, y + 0.278 * k, z + 0.2 * k, 0.023 * k, 0.058 * k)
  disk(f.black, x, y + 0.247 * k, z + 0.2 * k, 0.018 * k, 0.005)
  tube(f.steel, 0.016 * k, [
    [x, y + 0.12 * k, z],
    [x + 0.058 * k, y + 0.12 * k, z],
  ])
  tube(f.steel, 0.007 * k, [
    [x + 0.058 * k, y + 0.11 * k, z],
    [x + 0.058 * k, y + 0.226 * k, z + 0.03 * k],
  ])
}
export function bathroom(s: Studio, side: number) {
  const { box, lathe, disk, tube, shadow, f, pot } = s
  const x = 5.38 * side,
    bathX = 7.31 * side
  box(f.oak, x, 0.48, -7.64, 2.42, 0.47, 0.8, 0.024)
  box(f.alabaster, x, 0.77, -7.63, 2.51, 0.11, 0.83, 0.02)
  box(f.ash, x, 0.17, -7.65, 2.4, 0.042, 0.76)
  shadow(x, 0.027, -7.54, 3.7, 1.38)
  for (let i = -1; i <= 1; i++) {
    const cx = x + i * 0.797
    box(f.ash, cx, 0.48, -7.225, 0.786, 0.44, 0.045, 0.009)
    tube(f.brass, 0.009, [
      [cx - 0.11, 0.605, -7.191],
      [cx + 0.11, 0.605, -7.191],
    ])
    for (let j = 0; j < 3; j++) box(f.linen, cx, 0.216 + j * 0.049, -7.52, 0.43, 0.047, 0.37, 0.023)
  }
  for (const dx of [-0.55, 0.55]) {
    shadow(x + dx, 0.827, -7.57, 1, 0.72)
    lathe(
      f.china,
      x + dx,
      0.825,
      -7.57,
      [
        [0, 0],
        [0.19, 0],
        [0.22, 0.014],
        [0.26, 0.063],
        [0.292, 0.125],
        [0.295, 0.147],
        [0.292, 0.153],
        [0.278, 0.154],
        [0.267, 0.139],
        [0.25, 0.096],
        [0.21, 0.061],
        [0.17, 0.038],
        [0.1, 0.022],
        [0, 0.022],
      ],
      0.79,
    )
    disk(f.steel, x + dx, 0.855, -7.57, 0.032, 0.017)
    tap(s, x + dx, 0.825, -7.91, 0.86)
  }
  pot(x, 0.826, -7.64, 0.82)
  box(f.led, x, 1.68, -8.06, 2.36, 1.37, 0.022, 0.01)
  box(f.brass, x, 1.68, -8.033, 2.32, 1.33, 0.03, 0.012)
  box(f.screen, x, 1.68, -8.012, 2.29, 1.3, 0.02)
  for (const dx of [-1.29, 1.29]) {
    disk(f.brass, x + dx, 1.69, -7.96, 0.045, 0.95)
    disk(f.shade, x + dx, 1.69, -7.9, 0.037, 0.85)
  }
  shadow(bathX, 0.027, -6.51, 1.56, 2.92)
  lathe(
    f.china,
    bathX,
    0.027,
    -6.51,
    [
      [0, 0],
      [0.29, 0],
      [0.339, 0.035],
      [0.389, 0.2],
      [0.427, 0.43],
      [0.44, 0.563],
      [0.438, 0.59],
      [0.426, 0.603],
      [0.39, 0.603],
      [0.379, 0.592],
      [0.375, 0.54],
      [0.355, 0.33],
      [0.315, 0.17],
      [0.26, 0.114],
      [0.19, 0.09],
      [0, 0.09],
    ],
    2.16,
  )
  disk(f.steel, bathX, 0.125, -6.85, 0.04, 0.012)
  const wall = side * 7.91
  tube(f.brass, 0.018, [
    [wall, 0.67, -6.6],
    [wall, 2.16, -6.6],
    [wall, 2.31, -6.6],
    [wall - side * 0.13, 2.38, -6.6],
    [bathX, 2.38, -6.6],
    [bathX, 2.29, -6.6],
  ])
  disk(f.brass, bathX, 2.27, -6.6, 0.18, 0.024)
  disk(f.graphite, bathX, 2.255, -6.6, 0.169, 0.012)
  for (const z of [-6.69, -6.5]) disk(f.steel, wall, 0.97, z, 0.052, 0.087).rotation.z = Math.PI / 2
  box(f.glass, side * 6.78, 1.19, -7.21, 0.016, 2.34, 1.73)
  for (const z of [-8.05, -6.35]) disk(f.brass, side * 6.78, 1.18, z, 0.012, 2.34)
  box(f.brass, side * 6.78, 2.35, -7.2, 0.02, 0.021, 1.74)
  const wc = 3.63 * side
  box(f.china, wc, 0.29, -7.789, 0.4, 0.32, 0.615, 0.126)
  box(f.china, wc, 0.467, -7.777, 0.418, 0.042, 0.628, 0.019)
  box(f.brass, wc, 1, -8.075, 0.237, 0.155, 0.025, 0.01)
  for (const i of [-1, 1])
    disk(f.graphite, wc + i * 0.054, 1, -8.058, i < 0 ? 0.038 : 0.027, 0.012).rotation.x =
      Math.PI / 2
  shadow(wc, 0.027, -7.7, 0.85, 1.2)
}
function throwOver(s: Studio, m: T.Material, x: number) {
  const g = new T.PlaneGeometry(2.8, 0.78, 64, 18)
  const a = g.getAttribute('position')
  for (let i = 0; i < a.count; i++) {
    const u = a.getX(i),
      v = a.getY(i),
      edge = Math.max(0, Math.abs(u) - 0.988)
    const wrinkle = 0.013 * Math.sin(u * 16 + v * 3) + 0.006 * Math.cos(27 * u - 7 * v)
    const across =
      Math.sign(u) * (Math.min(0.988, Math.abs(u)) + 0.095 * (1 - Math.exp(-edge * 14)))
    a.setXYZ(
      i,
      across + edge * wrinkle,
      0.667 - edge * 0.94 + wrinkle + 0.025 * Math.cos(v * 7),
      -v + 0.011 * Math.cos(6 * u),
    )
  }
  g.computeVertexNormals()
  s.place(g, m, x, 0, -0.31)
}
export function television(s: Studio, x: number, y: number, z: number, side: number) {
  const { f, box } = s
  box(f.graphite, x, y, z, 0.067, 1.04, 1.835, 0.031)
  box(f.screen, x - side * 0.038, y, z, 0.014, 1.005, 1.8, 0.006)
  box(f.led, x - side * 0.047, y - 0.507, z, 0.005, 0.005, 0.023)
  box(f.black, x - side * 0.018, y - 0.632, z, 0.11, 0.071, 1.18, 0.029)
}
export function bedrooms(s: Studio) {
  const { f, box, disk, shadow, cushion, lathe, pot } = s
  for (const [x, fabric] of [
    [-5, f.moss],
    [0, f.clay],
    [5.5, f.flax],
  ] as const) {
    box(f.rug, x, 0.014, -0.69, 3.66, 0.028, 3.53, 0.013)
    shadow(x, 0.03, -0.97, 3.67, 3.76)
    box(f.oak, x, 0.187, -1.06, 1.88, 0.25, 2.31, 0.055)
    box(f.flax, x, 0.345, -1.076, 2.016, 0.25, 2.39, 0.079)
    box(f.linen, x, 0.515, -1.064, 2.035, 0.23, 2.4, 0.107)
    box(f.flax, x, 0.73, -2.255, 2.21, 0.94, 0.16, 0.075)
    for (let j = -3; j <= 3; j++)
      box(f.flax, x + j * 0.304, 0.75, -2.162, 0.305, 0.888, 0.061, 0.03)
    for (const dir of [-1, 1]) {
      cushion(f.linen, x + dir * 0.5, 0.819, -1.927, 0.985, 0.58, 0.31).rotation.x = -0.34
      cushion(f.linen, x + dir * 0.475, 0.715, -1.646, 0.937, 0.36, 0.38).rotation.x = -0.33
      cushion(fabric, x + dir * 0.522, 0.779, -1.43, 0.46, 0.4, 0.21).rotation.set(
        -0.3,
        dir * 0.14,
        dir * 0.11,
      )
      const sx = x + dir * 1.37
      shadow(sx, 0.029, -1.78, 1.04, 0.93)
      disk(f.graphite, sx, 0.281, -1.78, 0.14, 0.53, 0.2)
      disk(f.ash, sx, 0.55, -1.78, 0.323, 0.128)
      disk(f.alabaster, sx, 0.624, -1.78, 0.326, 0.029)
      lathe(f.brass, sx, 0.638, -1.78, [
        [0, 0],
        [0.121, 0],
        [0.121, 0.016],
        [0.023, 0.033],
        [0.016, 0.288],
      ])
      lathe(f.shade, sx, 0.903, -1.78, [
        [0.18, 0],
        [0.166, 0.009],
        [0.127, 0.212],
        [0.119, 0.216],
      ])
      disk(f.brass, sx, 1.122, -1.78, 0.121, 0.011)
    }
    throwOver(s, fabric, x)
  }
  for (const side of [-1, 1]) {
    television(s, side * 7.924, 1.52, -0.32, side)
    box(f.ash, side * 7.8, 0.503, -0.35, 0.35, 0.274, 2.3, 0.025)
    pot(side * 7.77, 0.64, 0.48, 0.87)
    shadow(side * 7.876, 0, -0.34, 0.85, 2.6)
    const tx = side * 6.06
    for (const dx of [-0.48, 0.48]) box(f.brass, tx + dx, 1.31, -5.057, 0.036, 0.055, 0.16)
    s.tube(f.brass, 0.014, [
      [tx - 0.5, 1.31, -5.13],
      [tx + 0.5, 1.31, -5.13],
    ])
    for (const dx of [-0.22, 0.22]) {
      box(f.linen, tx + dx, 0.987, -5.151, 0.385, 0.71, 0.073, 0.034)
      for (const dy of [0.683, 0.701]) box(f.flax, tx + dx, dy, -5.19, 0.378, 0.009, 0.005)
    }
    bathroom(s, side)
  }
}
