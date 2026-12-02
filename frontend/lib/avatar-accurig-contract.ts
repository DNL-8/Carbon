import * as THREE from 'three'
import type { AvatarQuality } from './avatar-v3-quality'
import type { StyleV3 } from './avatar-v3-visual'

export const ACCURIG_MAX_BYTES = 20_000_000
export const ACCURIG_TRIANGLES: Record<AvatarQuality, number> = { economy: 36000, medium: 81000, high: 179800, ultra: 300000 }
export const ACCURIG_CLIPS = ['idle', 'cultivate', 'attack'] as const
export type AccurigClip = typeof ACCURIG_CLIPS[number]
export const ACCURIG_SLOTS = ['arma_L','arma_R','botas_L','botas_R','calca_L','calca_R','capa_inferior','cosmetico_capa','elmo','peitoral','peitoral_cintura'] as const
export function accurigSocketNames(style: StyleV3) {
  return ACCURIG_SLOTS.map(slot => 'SOCKET_TESTE_' + style + '_' + slot)
}

// Only self-contained, locally selected GLBs may reach the experimental loader.
export function assertLocalGLB(buffer: ArrayBuffer) {
  if (buffer.byteLength < 28 || buffer.byteLength > ACCURIG_MAX_BYTES) throw new Error('GLB fora do limite de 20 MB.')
  const view = new DataView(buffer)
  const length = view.getUint32(12, true)
  if (view.getUint32(0, true) !== 0x46546c67 || view.getUint32(4, true) !== 2 || view.getUint32(8, true) !== buffer.byteLength || view.getUint32(16, true) !== 0x4e4f534a || length % 4 !== 0 || length > buffer.byteLength - 28) throw new Error('Cabeçalho GLB inválido.')
  const binOffset = 20 + length
  if (view.getUint32(binOffset + 4, true) !== 0x004e4942 || view.getUint32(binOffset, true) !== buffer.byteLength - binOffset - 8) throw new Error('GLB deve conter um único BIN interno.')
  const doc = JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(new Uint8Array(buffer, 20, length))) as {
    buffers?: { uri?: string; byteLength: number }[]
    images?: { uri?: string; bufferView?: number }[]
    extensionsUsed?: string[]
  }
  // Meshopt GLBs may declare a virtual fallback buffer with no URI.
  if (!doc.buffers?.length || doc.buffers.some(b => b.uri !== undefined || !Number.isSafeInteger(b.byteLength) || b.byteLength < 0 || b.byteLength > 160_000_000) || doc.images?.some(i => i.uri !== undefined || !Number.isInteger(i.bufferView))) throw new Error('Recursos externos ou buffers inválidos.')
  const allowed = new Set(['EXT_meshopt_compression','KHR_mesh_quantization','KHR_materials_specular'])
  if (doc.extensionsUsed?.some(x => !allowed.has(x))) throw new Error('Extensão GLB não aprovada no laboratório.')
}
export function inspectAccurig(scene: THREE.Group, clips: readonly THREE.AnimationClip[], style: StyleV3, quality: AvatarQuality) {
  const meshes: THREE.SkinnedMesh[] = []
  const sockets = new Map<string, THREE.Object3D>()
  const expected = accurigSocketNames(style)
  let meshCount = 0
  scene.traverse(o => {
    if (o instanceof THREE.Mesh) meshCount++
    if (o instanceof THREE.SkinnedMesh) meshes.push(o)
    if (expected.includes(o.name)) {
      if (sockets.has(o.name)) throw new Error('Socket duplicado.')
      sockets.set(o.name,o)
    }
  })
  const mesh = meshes[0]
  if (meshCount !== 1 || meshes.length !== 1 || !mesh || mesh.skeleton.bones.length !== 103 || sockets.size !== expected.length) throw new Error('Contrato AccuRIG: uma malha, 103 ossos e 11 sockets.')
  const geometry = mesh.geometry
  const triangles = (geometry.index?.count ?? geometry.attributes.position.count) / 3
  if (triangles !== ACCURIG_TRIANGLES[quality]) throw new Error('LOD incompatível com o perfil selecionado.')
  if (!['Blink','Focus','Smile'].every(x => x in (mesh.morphTargetDictionary ?? {}))) throw new Error('Expressões ausentes.')
  if (clips.length !== 3 || !ACCURIG_CLIPS.every(name => clips.some(c => c.name === name && Number.isFinite(c.duration) && c.duration > 0 && c.tracks.length > 0))) throw new Error('Clipes ausentes ou inválidos.')
  const weights = geometry.getAttribute('skinWeight')
  const joints = geometry.getAttribute('skinIndex')
  if (!weights || !joints || weights.itemSize !== 4 || joints.itemSize !== 4 || weights.count !== geometry.attributes.position.count || joints.count !== weights.count) throw new Error('Pesos ou joints ausentes.')
  for (let i=0; i<weights.count; i++) {
    const w = [weights.getX(i),weights.getY(i),weights.getZ(i),weights.getW(i)]
    const j = [joints.getX(i),joints.getY(i),joints.getZ(i),joints.getW(i)]
    if (w.some(x => !Number.isFinite(x) || x < 0) || j.some(x => !Number.isInteger(x) || x < 0 || x >= 103) || Math.abs(w.reduce((a,b)=>a+b,0)-1)>1e-4) throw new Error('Skinning inválido.')
  }
  return { triangles, sockets, bones: mesh.skeleton.bones.length }
}
export function disposeAccurig(scene: THREE.Group) {
  const geometries = new Set<THREE.BufferGeometry>(), materials = new Set<THREE.Material>(), textures = new Set<THREE.Texture>(), skeletons = new Set<THREE.Skeleton>()
  scene.traverse(o => {
    if (o instanceof THREE.SkinnedMesh) skeletons.add(o.skeleton)
    if (!(o instanceof THREE.Mesh)) return
    geometries.add(o.geometry)
    for (const material of Array.isArray(o.material)?o.material:[o.material]) {
      materials.add(material)
      for (const value of Object.values(material)) if (value instanceof THREE.Texture) textures.add(value)
    }
  })
  const images = new Set<unknown>()
  for (const texture of textures) { images.add(texture.image); texture.dispose() }
  for (const image of images) if (typeof ImageBitmap !== 'undefined' && image instanceof ImageBitmap) image.close()
  for (const skeleton of skeletons) skeleton.dispose()
  for (const material of materials) material.dispose()
  for (const geometry of geometries) geometry.dispose()
}
