import * as T from 'three'
export function dressRooms(scene: T.Group, marble: T.Texture, wood: T.Texture) {
  function place(geo: T.BufferGeometry, material: T.Material, x: number, y: number, z: number) {
    const m = new T.Mesh(geo, material)
    m.position.set(x, y, z)
    m.castShadow = m.receiveShadow = true
    scene.add(m)
    return m
  }
  const bronze = new T.MeshStandardMaterial({ color: 0x443324, metalness: 0.55 })
  const ceramic = new T.MeshStandardMaterial({ map: marble, color: 0x985b36 })
  const vase = new T.LatheGeometry(
    [
      [0, 0],
      [0.14, 0],
      [0.16, 0.1],
      [0.14, 0.24],
      [0.065, 0.32],
      [0.065, 0.36],
      [0.045, 0.36],
    ].map(([x, y]) => new T.Vector2(x, y)),
    48,
  )
  place(vase, ceramic, -4.6, 0.4, -0.58)
  const leaf = new T.MeshStandardMaterial({ color: 0x64602c })
  for (let i = 0; i < 11; i++) {
    const stem = place(new T.CylinderGeometry(0.003, 0.005, 0.51), bronze, -4.6, 0.74, -0.58)
    stem.geometry.translate(0, 0.25, 0)
    stem.rotation.set(0.62 * Math.cos(i * 2.4), 0, 0.74 * Math.sin(i * 2.4))
    for (let j = 0; j < 7; j++) {
      const petal = new T.Mesh(new T.SphereGeometry(1, 8, 6), leaf)
      petal.position.set(j % 2 ? 0.036 : -0.036, 0.19 + j * 0.05, 0)
      petal.scale.set(0.021, 0.082, 0.012)
      petal.rotation.z = j % 2 ? -0.64 : 0.64
      stem.add(petal)
    }
  }
  const strips = new T.MeshStandardMaterial({ map: wood, color: 0x926548 })
  for (let i = 0; i < 82; i++)
    place(new T.BoxGeometry(0.092, 0.048, 7.65), strips, -8 + i * 0.1, 3.074, -2.05)
}
