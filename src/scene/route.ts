export const stops = [
  [2, 'La piscina'],
  [5, 'La terraza'],
  [8, 'La sala'],
  [11, 'El comedor'],
  [14, 'La cocina'],
  [18, 'El estudio'],
  [22, 'La escalera'],
  [26, 'Segunda planta'],
  [29, 'Baño este'],
  [33, 'Dormitorio este'],
  [38, 'Dormitorio central'],
  [43, 'Baño oeste'],
  [47, 'La suite'],
  [51, 'El balcón'],
] as const
export const end = 52
export function chapterAt(knot: number) {
  let index = 0
  while (index + 1 < stops.length && knot >= (stops[index][0] + stops[index + 1][0]) / 2) index++
  return index
}
export const assembly = 3.7,
  approach = 0.65,
  visit = 12
export function distance(value: number) {
  return value <= 5
    ? (assembly * value) / 5
    : value < 6
      ? assembly + (value - 5) * approach
      : assembly + approach + ((value - 6) * visit) / end
}
