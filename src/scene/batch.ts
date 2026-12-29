import * as T from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
export function freezeHouse(source: T.Group) {
  source.updateMatrixWorld(true)
  const built = new T.Group()
  const groups = new Map<T.Material, T.BufferGeometry[]>()
  source.traverseVisible((node) => {
    if (!(node instanceof T.Mesh)) return
    if (
      node instanceof T.InstancedMesh ||
      (node.material.transparent && !node.material.isMeshBasicMaterial)
    ) {
      const copy = node.clone(false)
      node.matrixWorld.decompose(copy.position, copy.quaternion, copy.scale)
      built.add(copy)
      return
    }
    const geometry = node.geometry.clone().applyMatrix4(node.matrixWorld)
    if (!groups.has(node.material)) groups.set(node.material, [])
    if (!geometry.index)
      geometry.setIndex(
        new T.BufferAttribute(
          Uint32Array.from({ length: geometry.getAttribute('position').count }, (_, i) => i),
          1,
        ),
      )
    groups.get(node.material)!.push(geometry)
  })
  for (const [material, pieces] of groups) {
    const geometry = mergeGeometries(pieces)
    const mesh = new T.Mesh(geometry, material)
    mesh.castShadow = mesh.receiveShadow =
      !material.transparent && !(material instanceof T.MeshBasicMaterial)
    built.add(mesh)
    for (const piece of pieces) piece.dispose()
  }
  return built
}
export function batchAssembly(group: T.Group) {
  const byMaterial = new Map<T.Material, T.Mesh[]>()
  for (const node of group.children) {
    if (
      !(node instanceof T.Mesh) ||
      node.material.transparent ||
      node.geometry.type !== 'BoxGeometry' ||
      node.rotation.x ||
      node.rotation.y ||
      node.rotation.z
    )
      continue
    if (!byMaterial.has(node.material)) byMaterial.set(node.material, [])
    byMaterial.get(node.material)!.push(node)
  }
  const updates: (() => void)[] = []
  const cloth = group.children.filter(
    (m): m is T.Mesh => m instanceof T.Mesh && m.geometry.type === 'RoundedBoxGeometry',
  )
  if (cloth.length) {
    const instances = new T.InstancedMesh(cloth[0].geometry, cloth[0].material, cloth.length)
    instances.castShadow = instances.receiveShadow = true
    instances.frustumCulled = false
    group.remove(...cloth)
    group.add(instances)
    updates.push(() => {
      instances.count = 0
      for (const part of cloth) {
        if (!part.visible) continue
        part.updateMatrix()
        instances.setMatrixAt(instances.count++, part.matrix)
      }
      instances.visible = instances.count > 0
      if (instances.visible) instances.instanceMatrix.needsUpdate = true
    })
  }
  for (const [material, parts] of byMaterial) {
    if (parts.length < 2) continue
    const combined = mergeGeometries(parts.map((p) => p.geometry))
    const positions = combined.getAttribute('position') as T.BufferAttribute
    positions.setUsage(T.DynamicDrawUsage)
    const base = positions.array.slice()
    const batch = new T.Mesh(combined, material)
    batch.castShadow = batch.receiveShadow = true
    batch.frustumCulled = false
    const stride = parts[0].geometry.getAttribute('position').count * 3
    const previous = parts.map(() => new T.Matrix4())
    group.remove(...parts)
    group.add(batch)
    updates.push(() => {
      let dirty = false,
        visible = false
      for (let i = 0; i < parts.length; i++) {
        const part = parts[i]
        visible ||= part.visible
        part.updateMatrix()
        if (previous[i].equals(part.matrix)) continue
        previous[i].copy(part.matrix)
        dirty = true
        const last = stride * (i + 1)
        const { scale, position } = part
        for (let j = i * stride; j < last; j += 3) {
          positions.array[j] = part.visible ? base[j] * scale.x + position.x : 0
          positions.array[j + 1] = part.visible ? base[j + 1] * scale.y + position.y : 0
          positions.array[j + 2] = part.visible ? base[j + 2] * scale.z + position.z : 0
        }
      }
      batch.visible = visible
      if (dirty) positions.needsUpdate = true
    })
  }
  return () => {
    for (const update of updates) update()
  }
}
