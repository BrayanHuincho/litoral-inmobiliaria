import * as T from 'three'
import type { Studio } from './craft'
function print(s: Studio, cell: number, x: number, y: number, z: number, width: number) {
  const { box, f, place } = s
  const h = width * 0.5
  const frameWidth = width + 0.148,
    frameHeight = h + 0.148
  box(f.oak, x, y, z + 0.038, frameWidth, frameHeight, 0.07)
  box(f.parchment, x, y, z + 0.075, width + 0.108, h + 0.108, 0.012)
  for (const sign of [-1, 1]) {
    box(f.brass, x + (sign * (frameWidth - 0.019)) / 2, y, z + 0.082, 0.019, frameHeight, 0.021)
    box(
      f.brass,
      x,
      y + (sign * (frameHeight - 0.019)) / 2,
      z + 0.082,
      frameWidth - 0.038,
      0.019,
      0.021,
    )
  }
  const page = new T.PlaneGeometry(width, h)
  const uv = page.getAttribute('uv')
  for (let i = 0; i < 4; i++)
    uv.setXY(
      i,
      (cell % 2) * 0.5 + 0.006 + 0.488 * uv.getX(i),
      cell < 2 ? 0.51 + 0.48 * uv.getY(i) : 0.01 + 0.48 * uv.getY(i),
    )
  place(page, f.print, x, y, z + 0.083)
  const top = y + frameHeight * 0.5 + 0.085
  for (const sign of [-1, 1]) box(f.brass, x + sign * 0.19, top, z + 0.092, 0.012, 0.016, 0.185)
  box(f.brass, x, top, z + 0.18, width * 0.44, 0.033, 0.054)
  box(f.led, x, top - 0.02, z + 0.18, width * 0.425, 0.006, 0.032)
}
export function livingWalls(s: Studio) {
  const { box, f } = s
  print(s, 0, -5.35, 1.756, -3.899, 2.38)
  for (let j = 0; j < 17; j++) box(f.ash, -7.74 + j * 0.053, 1.548, -3.864, 0.034, 3.078, 0.056)
  box(f.brass, -6.835, 1.55, -3.87, 0.01, 3.07, 0.025)
  for (let j = 0; j < 4; j++) {
    const z = -6.95 + j * 0.75
    box(f.ash, -7.56, 0.38, z, 0.462, 0.752, 0.741)
    box(f.brass, -7.32, 0.617, z, 0.015, 0.015, 0.18)
  }
  for (let j = 0; j < 3; j++) box(f.led, -7.39, 1.173 + j * 0.56, -5.85, 0.017, 0.009, 2.89)
  for (const sign of [-1, 1]) {
    const cx = -5.72 + sign * 0.98
    for (let j = 0; j < 10; j++) box(f.ash, cx + sign * j * 0.056, 1.55, -7.76, 0.035, 3.058, 0.079)
    box(f.brass, cx - sign * 0.047, 1.55, -7.773, 0.016, 3.055, 0.047)
    box(f.led, cx - sign * 0.065, 1.55, -7.77, 0.009, 2.986, 0.02)
  }
  box(f.ash, -5.37, 3.02, -7.718, 4.38, 0.114, 0.163)
  box(f.led, -5.5, 2.948, -7.722, 4.15, 0.014, 0.031)
  for (const x of [-7.77, -3.14]) {
    box(f.ash, x, 0.08, -5.96, 0.055, 0.15, 3.8)
    box(f.brass, x, 0.159, -5.96, 0.063, 0.012, 3.8)
  }
  for (let j = 0; j < 19; j++) {
    const z = -4.225 - j * 0.126
    box(f.ash, -1, 3.21, z, 0.078, 6.4, 0.052)
    if (j % 4 === 0) box(f.brass, -1.041, 3.18, z, 0.008, 6.3, 0.012)
  }
  for (const side of [-1, 1]) {
    const x = -1 + side * 0.55
    const yFront = side === 1 ? 4.435 : 1.042,
      yBack = side === 1 ? 2.87 : 2.605
    s.tube(f.ash, 0.034, [
      [x, yFront, -4.18],
      [x, yBack, -6.56],
    ])
    for (let i = 0; i < 5; i++) {
      const z = -4.24 - i * 0.56,
        y = yFront + ((yBack - yFront) * (-4.18 - z)) / 2.38
      box(f.brass, x, y - 0.5, z, 0.025, 0.96, 0.025)
    }
  }
  box(f.alabaster, -1, 3.224, -7.635, 3.75, 6.4, 0.098)
  print(s, 1, -1, 3.82, -7.583, 2.32)
  for (const side of [-1, 1]) box(f.led, -1 + side * 1.653, 3.83, -7.572, 0.021, 3.53, 0.032)
  for (let i = 0; i < 18; i++) box(f.ash, 7.76, 1.551, -5.55 + i * 0.074, 0.054, 3.08, 0.04)
}
export function upperWalls(s: Studio) {
  const { box, f } = s
  for (const [x, art] of [
    [-5, 3],
    [0, 2],
    [5.5, 1],
  ]) {
    print(s, art, x, 1.919, -2.458, 1.877)
    for (const sign of [-1, 1]) {
      for (let j = 0; j < 10; j++)
        box(f.ash, x + sign * (1.149 + j * 0.052), 1.476, -2.434, 0.033, 2.914, 0.047)
      box(f.brass, x + sign * 1.105, 1.479, -2.45, 0.012, 2.92, 0.017)
      box(f.led, x + sign * 1.128, 1.478, -2.448, 0.006, 2.89, 0.016)
    }
    for (let j = 0; j < 6; j++) {
      const xx = x - 1.36 + j * 0.544
      box(f.ash, xx, 1.47, -2.71, 0.538, 2.793, 0.211)
      box(f.brass, xx + (j % 2 ? -0.22 : 0.22), 1.062, -2.83, 0.012, 0.382, 0.024)
    }
    box(f.graphite, x, 0.059, -2.684, 3.23, 0.118, 0.12)
  }
  for (const x of [-2.18, -2.02, 3.02, 3.18]) {
    const sign = x === -2.18 || x === 3.02 ? -1 : 1
    for (let j = 0; j < 11; j++)
      box(f.ash, x + sign * 0.021, 1.47, -2.37 + j * 0.057, 0.039, 2.92, 0.033)
    for (const z of [-1.723, 1.18]) {
      box(f.brass, x + sign * 0.012, 1.47, z, 0.023, 2.91, 0.018)
      box(f.led, x + sign * 0.014, 1.47, z + 0.022, 0.021, 2.88, 0.009)
    }
    box(f.ash, x + sign * 0.023, 0.08, -0.23, 0.039, 0.142, 4.44)
    box(f.ash, x + sign * 0.03, 2.85, -0.23, 0.067, 0.17, 4.44)
    box(f.led, x + sign * 0.039, 2.757, -0.23, 0.028, 0.013, 4.42)
  }
  for (const side of [-1, 1]) {
    const panel = side * 7.962
    for (let j = 0; j < 3; j++) box(f.alabaster, panel, 1.48, -1.22 + j * 0.871, 0.032, 2.9, 0.864)
    for (let j = 0; j < 11; j++)
      box(f.ash, side * 7.935, 1.482, 1.03 + j * 0.064, 0.084, 2.91, 0.04)
    box(f.led, side * 7.932, 1.47, 0.974, 0.028, 2.84, 0.009)
    box(f.led, side * 7.86, 0.359, -0.35, 0.023, 0.009, 2.14)
    const cx = side * 5.38
    box(f.ash, cx, 2.818, -8.032, 4.45, 0.227, 0.118)
    box(f.led, cx, 2.696, -8.024, 4.42, 0.015, 0.056)
    for (const dx of [-1.41, 1.41]) box(f.brass, cx + dx, 1.354, -8.086, 0.013, 2.68, 0.025)
    for (let j = 0; j < 10; j++)
      box(f.oak, side * (3.244 + j * 0.066), 1.93, -8.055, 0.045, 1.475, 0.081)
    for (let j = 0; j < 14; j++)
      box(f.celadon, side * (6.803 + j * 0.084), 1.485, -8.085, 0.081, 2.902, 0.026)
    for (let j = 0; j < 34; j++)
      box(f.celadon, side * 7.965, 1.484, -8.038 + j * 0.085, 0.026, 2.906, 0.082)
    for (let j = 0; j < 3; j++)
      box(f.brass, side * 7.943, 0.759 + j * 0.717, -6.627, 0.025, 0.009, 2.897)
    for (let j = 0; j < 10; j++)
      box(f.ash, side * (4.738 + j * 0.069), 1.476, -4.834, 0.04, 2.92, 0.05)
    box(f.brass, side * 5.425, 1.476, -4.844, 0.012, 2.91, 0.018)
  }
}
