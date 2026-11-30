import * as THREE from 'three'
import { assertLocalGLB } from './avatar-accurig-contract'
import type { StyleV3 } from './avatar-v3-visual'

export const CHEST_FAMILIES = ['brigandina','colete','couraca','couro','dobok','gambeson','laminado','malha','manto','placa','robe','tunica'] as const
export type ChestFamily = typeof CHEST_FAMILIES[number]
export const CHEST_MAX_BYTES = 256_000
export const CHEST_TRIANGLES = 240
export type ChestEntry = { bytes: number; sha256: string; triangles: number; socket: string }
export type ChestManifest = Record<string, ChestEntry>
export type ChestSelection = { file: File; entry: ChestEntry; style: StyleV3; family: ChestFamily }

export function chestFilename(style: StyleV3, family: ChestFamily) {
  return style + '_peitoral_' + family + '.glb'
}
export function readChestManifest(value: unknown): ChestManifest {
  if (!value || typeof value !== 'object' || Array.isArray(value) || Object.keys(value).length !== 24) throw new Error('Manifesto V13 deve listar as 24 peças.')
  const source = value as Record<string, unknown>
  const result: ChestManifest = {}
  for (const style of ['cacador','murim'] as const) for (const family of CHEST_FAMILIES) {
    const name = chestFilename(style,family)
    const raw = source[name]
    if (!raw || typeof raw !== 'object') throw new Error('Peça ausente no manifesto: ' + name)
    const item = raw as Partial<ChestEntry>
    if (typeof item.bytes !== 'number' || !Number.isSafeInteger(item.bytes) || item.bytes < 28 || item.bytes > CHEST_MAX_BYTES || typeof item.sha256 !== 'string' || !/^[a-f0-9]{64}$/.test(item.sha256) || item.triangles !== CHEST_TRIANGLES || item.socket !== 'SOCKET_TESTE_' + style + '_peitoral') throw new Error('Entrada inválida no manifesto: ' + name)
    result[name] = {bytes:item.bytes,sha256:item.sha256,triangles:item.triangles,socket:item.socket}
  }
  return result
}
// The supplied local manifest checks integrity, not authorship or license.
export async function readChestGLB(selection: ChestSelection) {
  const { file, entry, style, family } = selection
  if (file.name !== chestFilename(style,family) || file.size !== entry.bytes || file.size > CHEST_MAX_BYTES || entry.socket !== 'SOCKET_TESTE_' + style + '_peitoral') throw new Error('Arquivo não corresponde à peça selecionada.')
  const buffer = await file.arrayBuffer()
  const digest = Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',buffer)),b=>b.toString(16).padStart(2,'0')).join('')
  if (digest !== entry.sha256) throw new Error('SHA-256 diferente do manifesto local.')
  assertLocalGLB(buffer)
  return buffer
}
export function inspectChest(scene: THREE.Group, clips: readonly THREE.AnimationClip[]) {
  let triangles = 0
  let meshes = 0
  if (clips.length) throw new Error('Peitoral rígido não deve conter animações.')
  scene.traverse(o=>{
    if (o instanceof THREE.Bone || o instanceof THREE.SkinnedMesh || o instanceof THREE.Camera || o instanceof THREE.Light) throw new Error('Peitoral contém objetos não permitidos.')
    if (o instanceof THREE.Mesh) {
      meshes++
      const geometry = o.geometry
      const positions = geometry.getAttribute('position')
      if (!positions || positions.itemSize !== 3) throw new Error('Geometria do peitoral inválida.')
      for (let i=0;i<positions.count;i++) if (![positions.getX(i),positions.getY(i),positions.getZ(i)].every(Number.isFinite)) throw new Error('Coordenadas inválidas.')
      triangles += (geometry.index?.count ?? positions.count)/3
    }
  })
  const box = new THREE.Box3().setFromObject(scene,true)
  const size = box.getSize(new THREE.Vector3())
  const center = box.getCenter(new THREE.Vector3())
  if (meshes<1 || meshes>2 || triangles!==CHEST_TRIANGLES || ![size.x,size.y,size.z,center.x,center.y,center.z].every(Number.isFinite) || size.x<.1 || size.x>.6 || size.y<.1 || size.y>.5 || size.z>.4 || center.length()>.35) throw new Error('Dimensões ou triângulos do peitoral incompatíveis.')
  return triangles
}
