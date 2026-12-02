import { test, expect } from '@playwright/test'
import { assertLocalGLB, accurigSocketNames, ACCURIG_TRIANGLES, inspectAccurig } from '../lib/avatar-accurig-contract'
import * as THREE from 'three'

function glb(doc: object) {
  const json = new TextEncoder().encode(JSON.stringify(doc))
  const length = Math.ceil(json.length/4)*4
  const bytes = new Uint8Array(28+length+4)
  const view = new DataView(bytes.buffer)
  view.setUint32(0,0x46546c67,true);view.setUint32(4,2,true);view.setUint32(8,bytes.length,true)
  view.setUint32(12,length,true);view.setUint32(16,0x4e4f534a,true)
  bytes.fill(32,20,20+length);bytes.set(json,20)
  view.setUint32(20+length,4,true);view.setUint32(24+length,0x004e4942,true)
  return bytes.buffer
}
test('contrato AccuRIG não aceita recursos externos ou GLB inválido',()=>{
  const doc={buffers:[{byteLength:4}],images:[{bufferView:0}],extensionsUsed:['EXT_meshopt_compression']}
  expect(()=>assertLocalGLB(glb(doc))).not.toThrow()
  expect(()=>assertLocalGLB(glb({...doc,images:[{uri:'https://example.invalid/image.png'}]}))).toThrow()
  expect(()=>assertLocalGLB(glb({...doc,buffers:[{byteLength:4,uri:'external.bin'}]}))).toThrow()
  expect(()=>assertLocalGLB(glb({...doc,extensionsUsed:['KHR_draco_mesh_compression']}))).toThrow()
  expect(()=>assertLocalGLB(new ArrayBuffer(32))).toThrow()
})
test('perfis e sockets são explícitos; rig antigo não passa no contrato novo',()=>{
  expect(Object.values(ACCURIG_TRIANGLES)).toEqual([36000,81000,179800,300000])
  for (const style of ['murim','cacador'] as const) {
    expect(new Set(accurigSocketNames(style)).size).toBe(11)
    expect(()=>inspectAccurig(new THREE.Group(),[],style,'high')).toThrow()
  }
})

import { CHEST_FAMILIES, chestFilename, readChestManifest, inspectChest, CHEST_TRIANGLES } from '../lib/avatar-accurig-chest'
test('manifesto de peitorais exige 24 peças, socket correto e SHA256',()=>{
  const manifest=Object.fromEntries((['murim','cacador'] as const).flatMap(style=>CHEST_FAMILIES.map(family=>[chestFilename(style,family),{bytes:8000,sha256:'a'.repeat(64),triangles:240,socket:'SOCKET_TESTE_'+style+'_peitoral'}])))
  expect(Object.keys(readChestManifest(manifest))).toHaveLength(24)
  const key=chestFilename('murim','couraca')
  expect(()=>readChestManifest({...manifest,[key]:{...manifest[key],socket:'SOCKET_TESTE_cacador_peitoral'}})).toThrow()
  expect(()=>readChestManifest({...manifest,[key]:{...manifest[key],sha256:'bad'}})).toThrow()
  expect(()=>readChestManifest({...manifest,[key]:{...manifest[key],triangles:241}})).toThrow()
  expect(()=>readChestManifest({})).toThrow()
  expect(CHEST_TRIANGLES).toBe(240)
  expect(()=>inspectChest(new THREE.Group(),[])).toThrow()
})
