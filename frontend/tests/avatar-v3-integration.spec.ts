import { test, expect } from '@playwright/test'
import { login } from './google-login'
import { motionRotations, applyAvatarMotion, applyAvatarPose, MOTION_DURATION } from '../lib/avatar-v3-pose'
import * as THREE from 'three'
import { CONTACT_SHADOW_TRIANGLES } from '../lib/avatar-v3-stage'
import { createEnergyAura, createEnergySprite, ENERGY_COLORS } from '../lib/avatar-v3-energy'
import { createSurfaceLibrary, createSurfaceTextures, SURFACE_KINDS, TEXTURE_SIZE, withSurfaceUV, surfaceKind } from '../lib/avatar-v3-materials'
import { QUALITY_BUDGETS, QUALITY_ORDER, assetURL, nextLowerQuality, slowFrameCount } from '../lib/avatar-v3-quality'
import { FAMILY_KEYS } from '../lib/avatar-v3-visual'
import { avatarFraming, AVATAR_FOV } from '../lib/avatar-v3-framing'
import { readFileSync } from 'node:fs'

test.use({launchOptions:{args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']}})

test('60 famílias do catálogo têm mapeamento visual',()=>{
  const catalog=JSON.parse(readFileSync(new URL('../experiments/avatar-v3/arsenal-v3-catalog.json',import.meta.url),'utf8'))
  const expected=Object.entries(FAMILY_KEYS).flatMap(([slot,keys])=>keys.map(key=>'v3_family_'+slot+'_'+key)).sort()
  expect(expected).toHaveLength(60)
  expect(expected).toEqual(catalog.families.map((x:{id:string})=>x.id).sort())
})

test('animações determinísticas, ciclos e restauração de ossos',()=>{
  for(const style of ['murim','cacador'] as const){
    for(const motion of ['idle','cultivate','attack'] as const){
      const duration=MOTION_DURATION[motion]
      const first=motionRotations(motion,0,style)
      const last=motionRotations(motion,duration,style)
      for(const key of new Set([...Object.keys(first),...Object.keys(last)])){
        for(let axis=0;axis<3;axis++)expect(first[key]?.[axis]??0).toBeCloseTo(last[key]?.[axis]??0,6)
      }
      for(let frame=0;frame<=60;frame++){
        const rotation=motionRotations(motion,duration*frame/60,style)
        expect(Object.values(rotation).flat().every(v=>Number.isFinite(v)&&Math.abs(v)<1)).toBe(true)
      }
    }
    const scene=new THREE.Group(),bone=new THREE.Bone()
    bone.name='RIG_Forearm_R';bone.rotateY(.27);scene.add(bone)
    const rest=bone.quaternion.clone()
    applyAvatarMotion(scene,'attack',MOTION_DURATION.attack*.4,style)
    expect(bone.quaternion.angleTo(rest)).toBeGreaterThan(.1)
    const current=bone.quaternion.clone()
    applyAvatarMotion(scene,'attack',MOTION_DURATION.attack*.4,style)
    expect(bone.quaternion.angleTo(current)).toBeLessThan(.000001)
    applyAvatarPose(scene,'rest')
    expect(bone.quaternion.angleTo(rest)).toBeLessThan(.000001)
  }
})

test('Qi e Mana têm geometria limitada, cores próprias e partículas finitas',()=>{
  expect(ENERGY_COLORS.murim).not.toEqual(ENERGY_COLORS.cacador)
  const sprite=createEnergySprite()
  const data=sprite.image.data as Uint8Array
  expect(data.length).toBe(32*32*4)
  expect(data[3]).toBe(0)
  expect(data[(16*32+16)*4+3]).toBeGreaterThan(220)
  sprite.dispose()
  expect(CONTACT_SHADOW_TRIANGLES).toBe(2)
  for(const style of ['murim','cacador'] as const){
    expect(createEnergyAura(style,'off')).toBeNull()
    const low=createEnergyAura(style,'low')!
    const high=createEnergyAura(style,'high')!
    expect(low.triangles).toBeGreaterThan(0)
    expect(high.triangles).toBeGreaterThan(low.triangles)
    expect(high.triangles).toBeLessThanOrEqual(2000)
    expect(high.particles).toBe(64)
    for(const motion of ['idle','cultivate','attack'] as const){
      high.update(1.2,motion)
      high.group.traverse(object=>{
        if(object instanceof THREE.Points){
          expect(Array.from(object.geometry.attributes.position.array).every(Number.isFinite)).toBe(true)
        }
      })
    }
    let disposedSprites=0
    high.group.traverse(object=>{
      if(object instanceof THREE.Points&&object.material instanceof THREE.PointsMaterial){
        expect(object.material.map).not.toBeNull()
        object.material.map?.addEventListener('dispose',()=>disposedSprites++)
      }
    })
    low.dispose();high.dispose()
    expect(disposedSprites).toBe(1)
  }
})

test('mapas PBR determinísticos, UV sem alteração da geometria e liberação de memória',()=>{
  const material=new THREE.MeshStandardMaterial({name:'Mercenary dark skin',color:'#996644'})
  expect(surfaceKind('murim_desktop_blockout',material)).toBe('skin')
  const original=material.color.clone(),library=createSurfaceLibrary()
  for(const kind of SURFACE_KINDS){
    const first=createSurfaceTextures(kind),second=createSurfaceTextures(kind)
    expect(first.color.image.data).toEqual(second.color.image.data)
    expect(first.roughness.image.data).toEqual(second.roughness.image.data)
    expect(first.normal.image.data).toEqual(second.normal.image.data)
    const roughness=Array.from(first.roughness.image.data as Uint8Array).filter((_,index)=>index%4===1)
    expect(Math.max(...roughness)-Math.min(...roughness)).toBeGreaterThan(2)
    expect(first.normal.image.data).not.toBeNull()
    expect(first.normal.image.data?.length).toBe(TEXTURE_SIZE*TEXTURE_SIZE*4)
    expect(first.color.colorSpace).toBe(THREE.SRGBColorSpace)
    expect(first.roughness.colorSpace).toBe(THREE.NoColorSpace)
    const baseRoughness=material.roughness
    library.apply(material,kind)
    expect(material.roughness).toBe(baseRoughness)
    expect(material.normalScale.x).toBeGreaterThan(0)
    expect(material.normalScale.x).toBeLessThanOrEqual(1)
    expect(material.normalScale.x).toBe(material.normalScale.y)
    for(const maps of [first,second]){maps.color.dispose();maps.roughness.dispose();maps.normal.dispose()}
  }
  expect(material.color.equals(original)).toBe(true)
  expect(library.kinds).toHaveLength(6)
  expect(library.bytes).toBeLessThanOrEqual(1200000)
  const source=new THREE.BoxGeometry()
  source.deleteAttribute('uv')
  const mapped=withSurfaceUV(source)
  expect(mapped).not.toBe(source)
  expect(source.getAttribute('uv')).toBeUndefined()
  expect(mapped.getAttribute('uv').count).toBe(source.getAttribute('position').count)
  expect(mapped.index?.count).toBe(source.index?.count)
  expect(withSurfaceUV(mapped)).toBe(mapped)
  mapped.dispose();source.dispose();material.dispose();library.dispose()
  expect(library.bytes).toBe(0)
})

test('PBR respeita materiais autorais e protege detalhes faciais',()=>{
  const cases=[
    ['Cloth_BootCuff_L','Aged steel hardware',.75,'metal'],
    ['Cape_Clasp_R','Weapon fittings',.78,'metal'],
    ['Cloth_CollarBinding','Murim bronze embroidery',0,'metal'],
    ['Cloth_BootToe_L','Worn boot leather',0,'leather'],
    ['Cloth_RobeTorso','Murim ink silk',0,'fabric'],
    ['Hair_Nape','Hair base',0,'hair'],
    ['Beard_Jaw_L','Mercenary beard',0,'hair'],
    ['LowerLip','Lip clay',0,null],
    ['Eyelid_L','Mercenary dark skin',0,null],
    ['Weapon_Grip','Madeira',0,'wood'],
  ] as const
  for(const [name,materialName,metalness,expected] of cases){
    const material=new THREE.MeshStandardMaterial({name:materialName,metalness,roughness:.57})
    expect(surfaceKind(name,material)).toBe(expected)
    material.dispose()
  }
  const library=createSurfaceLibrary()
  for(const kind of SURFACE_KINDS){
    const material=new THREE.MeshStandardMaterial({metalness:.75,roughness:.42,color:'#947050'})
    const base=material.color.clone()
    library.apply(material,kind)
    expect(material.metalness).toBe(.75)
    expect(material.roughness).toBe(.42)
    expect(material.color.equals(base)).toBe(true)
    expect(material.map?.wrapS).toBe(THREE.RepeatWrapping)
    expect(material.normalMap?.generateMipmaps).toBe(true)
    material.dispose()
  }
  expect(library.bytes).toBe(6*3*128*128*4)
  library.dispose()
  expect(library.bytes).toBe(0)
})

test('câmera preserva enquadramento em telas estreitas e permite inspeção facial',()=>{
  const wide=avatarFraming('full',680,480)
  const narrow=avatarFraming('full',280,360)
  expect(narrow.distance).toBeGreaterThan(wide.distance)
  const visibleWidth=2*(narrow.distance-.32)*Math.tan(AVATAR_FOV*Math.PI/360)*280/360
  expect(visibleWidth).toBeGreaterThanOrEqual(1.75-1e-9)
  const face=avatarFraming('face',280,360)
  expect(face.distance).toBeLessThan(narrow.distance)
  expect(face.targetY).toBeGreaterThan(narrow.targetY)
  expect(Number.isFinite(avatarFraming('full',0,0).distance)).toBe(true)
})

test('perfis e adaptação conservadora sem oscilação',()=>{
  expect(QUALITY_ORDER.map(q=>QUALITY_BUDGETS[q])).toEqual([350000,200000,100000,50000])
  expect(nextLowerQuality('ultra')).toBe('high')
  expect(nextLowerQuality('economy')).toBe('economy')
  expect(slowFrameCount(10,.016)).toBe(8)
  expect(slowFrameCount(10,.08)).toBe(11)
  expect(slowFrameCount(10,2)).toBe(0)
  expect(assetURL('murim','economy')).toBe('/assets/avatar-v3/murim-economy.glb')
})

test('GLBs V3 reais carregam e respeitam o orçamento nos dois personagens',async({page,request})=>{
  test.skip(process.env.MURIM_TEST_AVATAR_V3!=='true','V3 assets not packaged')
  test.setTimeout(240_000)
  expect((await request.post('http://127.0.0.1:38212/__fixture/reset')).ok()).toBeTruthy()
  page.on('pageerror',error=>console.error('Avatar page error:',error.message))
  page.on('console',message=>{if(message.type()==='error')console.error('Avatar console:',message.text())})
  await login(page,'a')
  const asset=await page.request.get('/assets/avatar-v3/murim-high.glb')
  expect(asset.ok()).toBeTruthy()
  expect((await asset.body()).subarray(0,4).toString()).toBe('glTF')
  await page.getByRole('link',{name:'Arsenal',exact:true}).filter({visible:true}).click()
  await page.getByRole('button',{name:'Abrir Arsenal V3 experimental'}).click()
  await page.getByRole('button',{name:'Abrir modelo 3D V3'}).click()
  const metric=page.locator('[data-avatar-v3-style]')
  await expect(metric).toHaveAttribute('data-quality','high')
  await expect(metric).toHaveAttribute('data-loaded-quality','high',{timeout:45000})
  expect(Number(await metric.getAttribute('data-triangles'))).toBeLessThanOrEqual(200000)
  await expect(metric).toHaveAttribute('data-contact-shadow-triangles','2')
  await expect(metric).toHaveAttribute('data-view','full')
  await page.getByRole('button',{name:'Detalhe do rosto',exact:true}).click()
  await expect(metric).toHaveAttribute('data-view','face')
  await expect(page.getByRole('button',{name:'Detalhe do rosto',exact:true})).toHaveAttribute('aria-pressed','true')
  await page.getByRole('region',{name:'Modelo 3D V3',exact:true}).locator('canvas').screenshot({path:test.info().outputPath('murim-rosto.png'),animations:'disabled'})
  await page.getByRole('button',{name:'Corpo inteiro',exact:true}).click()
  await expect(metric).toHaveAttribute('data-view','full')
  await page.getByRole('button',{name:'Ajuste automático'}).click()
  for(const [label,quality,budget] of [['Econômico','economy',50000],['Médio','medium',100000],['Ultra','ultra',350000]] as const){
    await page.getByRole('combobox',{name:'Qualidade gráfica'}).selectOption({label})
    await expect(metric).toHaveAttribute('data-loaded-quality',quality,{timeout:45000})
    const total=Number(await metric.getAttribute('data-triangles'))
    expect(total).toBeGreaterThan(0)
    expect(total).toBeLessThanOrEqual(budget)
    await expect(metric).toHaveAttribute('data-bones','21')
    await page.getByRole('button',{name:'Guarda',exact:true}).click()
    await expect(metric).toHaveAttribute('data-pose-changed','5')
    await page.getByRole('button',{name:'Neutra',exact:true}).click()
    await page.screenshot({path:test.info().outputPath('murim-'+quality+'.png'),animations:'disabled'})
  }
  await expect(metric).toHaveAttribute('data-bones','21')
  const surfaces=JSON.parse(await metric.getAttribute('data-pbr-surfaces')||'[]')
  expect(surfaces).toContain('skin')
  expect(surfaces).toContain('fabric')
  expect(Number(await metric.getAttribute('data-texture-bytes'))).toBeGreaterThan(0)
  expect(Number(await metric.getAttribute('data-texture-bytes'))).toBeLessThanOrEqual(1200000)
  await page.getByRole('button',{name:'Guarda',exact:true}).click()
  await expect(metric).toHaveAttribute('data-pose-changed','5')
  await page.getByRole('button',{name:'Neutra',exact:true}).click()
  await expect(metric).toHaveAttribute('data-pose-changed','0')
  await page.getByRole('button',{name:'Respiração',exact:true}).click()
  await expect(metric).toHaveAttribute('data-motion','idle')
  await page.getByRole('button',{name:'Parar animação',exact:true}).click()
  await expect(metric).toHaveAttribute('data-motion','stopped')
  await page.getByRole('button',{name:'Ataque',exact:true}).click()
  await expect(metric).toHaveAttribute('data-motion','attack')
  await expect(metric).toHaveAttribute('data-motion','stopped',{timeout:20000})
  await expect(metric).toHaveAttribute('data-pose-changed','5')
  await page.getByRole('button',{name:'Neutra',exact:true}).click()
  await page.emulateMedia({reducedMotion:'reduce'})
  await expect(page.getByRole('button',{name:'Respiração',exact:true})).toBeDisabled()
  await page.emulateMedia({reducedMotion:'no-preference'})
  await expect(page.getByRole('button',{name:'Respiração',exact:true})).toBeEnabled()
  await page.getByRole('button',{name:'Aura intensa',exact:true}).click()
  await expect(metric).toHaveAttribute('data-energy-particles','64')
  expect(Number(await metric.getAttribute('data-energy-triangles'))).toBeLessThanOrEqual(2000)
  expect(Number(await metric.getAttribute('data-triangles'))).toBeLessThanOrEqual(350000)
  await expect(page.getByText('Qi dourado',{exact:true})).toBeVisible()
  await page.screenshot({path:test.info().outputPath('qi-v3.png'),animations:'disabled'})
  await page.getByRole('button',{name:'Sem aura',exact:true}).click()
  await expect(metric).toHaveAttribute('data-energy-particles','0')
  const equipment=JSON.parse(await metric.getAttribute('data-equipment')||'{}')
  expect(equipment.elmo).toBe('elmo_couro_novato')
  await page.getByRole('button',{name:'Girar direita'}).click()
  await page.getByRole('textbox',{name:'Buscar equipamento V3'}).fill('Capuz de Treino')
  await page.getByRole('article',{name:'Capuz de Treino',exact:true}).getByRole('button',{name:'Desequipar',exact:true}).click()
  await expect.poll(async()=>JSON.parse(await metric.getAttribute('data-equipment')||'{}').elmo).toBeUndefined()
  const settings = page.getByRole('button',{name:'Configurações do Arsenal'})
  await expect(settings).toHaveAttribute('aria-expanded','false')
  await settings.click()
  await expect(settings).toHaveAttribute('aria-expanded','true')
  await page.getByRole('combobox',{name:'Personagem V3'}).selectOption('cacador')
  await expect(metric).toHaveAttribute('data-avatar-v3-style','cacador')
  await expect(metric).toHaveAttribute('data-loaded-quality','high',{timeout:45000})
  expect(Number(await metric.getAttribute('data-triangles'))).toBeLessThanOrEqual(200000)
  for(const [label,quality,budget] of [['Econômico','economy',50000],['Médio','medium',100000],['Ultra','ultra',350000]] as const){
    await page.getByRole('combobox',{name:'Qualidade gráfica'}).selectOption({label})
    await expect(metric).toHaveAttribute('data-loaded-quality',quality,{timeout:45000})
    expect(Number(await metric.getAttribute('data-triangles'))).toBeLessThanOrEqual(budget)
    await expect(metric).toHaveAttribute('data-bones','21')
  }
  await page.getByRole('button',{name:'Detalhe do rosto',exact:true}).click()
  await expect(metric).toHaveAttribute('data-view','face')
  await page.getByRole('region',{name:'Modelo 3D V3',exact:true}).locator('canvas').screenshot({path:test.info().outputPath('cacador-rosto.png'),animations:'disabled'})
  await page.getByRole('button',{name:'Corpo inteiro',exact:true}).click()
  await expect(metric).toHaveAttribute('data-view','full')
  await page.getByRole('button',{name:'Aura suave',exact:true}).click()
  await expect(metric).toHaveAttribute('data-energy-particles','24')
  await expect(page.getByText('Mana azul',{exact:true})).toBeVisible()
  expect(Number(await metric.getAttribute('data-triangles'))).toBeLessThanOrEqual(350000)
  await page.screenshot({path:test.info().outputPath('homologacao-avatar-v3.png'),animations:'disabled'})
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true)
})
