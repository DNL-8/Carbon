import { test, expect } from '@playwright/test'
import * as THREE from 'three'
import { login, origin } from './google-login'
import { assembleV3, equipmentColor, familyOf, triangles } from '../lib/avatar-v3-visual'
import { maskCoveredSkin } from '../lib/avatar-v3-skin-mask'
import { CONTACT_SHADOW_TRIANGLES } from '../lib/avatar-v3-stage'
import { summarizeFrameTimes } from '../lib/avatar-v3-performance'
import { applyAvatarMotion } from '../lib/avatar-v3-pose'
import { QUALITY_BUDGETS, QUALITY_ORDER } from '../lib/avatar-v3-quality'
import type { ArsenalV3Data, ArsenalV3Item } from '../components/arsenal-v3'

test.use({launchOptions:{args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']}})
const path='/api/arsenal/v3'
const slots=['elmo','peitoral','calca','botas','arma','cosmetico_capa'] as const
const headers={Origin:origin,'X-Murim-Owner':'python-auth-browser-a'}

test('estatísticas locais de intervalos de quadro',()=>{
  expect(summarizeFrameTimes([])).toBeNull()
  expect(summarizeFrameTimes([10,20,30,40,NaN,-1,0])).toEqual({frames:4,medianFps:40,p95Ms:40})
  expect(summarizeFrameTimes(Array(60).fill(1000/60))).toEqual({frames:60,medianFps:60,p95Ms:16.7})
})

test('máscara preserva triângulos expostos e não modifica a malha original',()=>{
  const source=new THREE.BufferGeometry()
  source.setAttribute('position',new THREE.Float32BufferAttribute([0,1.7,0,.03,1.7,0,0,1.75,0,0,1.2,0,.03,1.2,0,0,1.25,0,.48,.91,0,.5,.91,0,.48,.95,0],3))
  source.setIndex([0,1,2,3,4,5,6,7,8])
  source.setAttribute('skinIndex',new THREE.Uint16BufferAttribute(new Uint16Array(36),4))
  const masked=maskCoveredSkin(source,new THREE.Matrix4(),1)
  expect(masked.removed).toBe(1)
  expect(masked.regions).toEqual({head:3,leftHand:0,rightHand:3})
  expect(Array.from(masked.geometry.index!.array)).toEqual([0,1,2,6,7,8])
  expect(source.index!.count).toBe(9)
  expect(masked.geometry.getAttribute('skinIndex').count).toBe(9)
  // Simulate quantized local vertices with dequantization via skinning.
  const compressed=source.clone()
  compressed.getAttribute('position').setXYZ(0,0,0,0)
  const restored=maskCoveredSkin(compressed,new THREE.Matrix4(),1,(index,target)=>{target.fromBufferAttribute(source.getAttribute('position'),index)})
  expect(restored.regions).toEqual(masked.regions)
  expect(Array.from(restored.geometry.index!.array)).toEqual(Array.from(masked.geometry.index!.array))
  restored.geometry.dispose();compressed.dispose();masked.geometry.dispose();source.dispose()
})

test('catálogo completo: montagem cruzada e orçamento conservador de todos os itens',async({page,request},info)=>{
  test.skip(process.env.MURIM_TEST_AVATAR_V3!=='true'||info.project.name!=='desktop','asset audit once')
  test.setTimeout(180000)
  expect((await request.post('http://127.0.0.1:38212/__fixture/reset?funded=true')).ok()).toBeTruthy()
  await login(page,'a')
  await expect(page.getByRole('link',{name:'Arsenal',exact:true}).filter({visible:true})).toBeVisible()
  const response=await page.request.get(path)
  expect(response.ok()).toBeTruthy()
  const data:ArsenalV3Data=await response.json()
  expect(data.items).toHaveLength(276)
  const murim=data.items.find(x=>x.track==='murim'&&x.rarity==='comum')!
  const hunter=data.items.find(x=>x.track==='cacador'&&x.rarity==='comum')!
  expect(equipmentColor(murim,'fabric').r).toBeGreaterThan(equipmentColor(murim,'fabric').b)
  expect(equipmentColor(hunter,'fabric').b).toBeGreaterThan(equipmentColor(hunter,'fabric').r)
  expect(equipmentColor(murim,'leather').r).toBeLessThan(equipmentColor(murim,'fabric').r)
  expect(equipmentColor(murim,'metal',true).r).toBeGreaterThan(equipmentColor(murim,'fabric').r)
  const manifestResponse=await page.request.get('/assets/avatar-v3/manifest.json')
  expect(manifestResponse.ok()).toBeTruthy()
  const manifest=await manifestResponse.json()
  const groups=slots.map(slot=>data.items.filter(item=>item.slot===slot))
  expect(groups.map(group=>group.length)).toEqual([50,50,50,50,50,26])
  const results=[]
  for(const style of ['murim','cacador'] as const){
    // Isolated attachment geometry audit. Real skinned GLBs are exercised in browser below.
    const source=new THREE.Group()
    for(const name of ['Head','Chest','Spine','Hand_R','Hand_L','Thigh_L','Thigh_R','Shin_L','Shin_R']){
      const bone=new THREE.Bone();bone.name='RIG_'+name;source.add(bone)
    }
    const maxima:Record<string,number>={}
    const seen=new Set<string>()
    const started=performance.now()
    let disposedGeometries=0,disposedMaterials=0,disposedTextures=0
    for(let i=0;i<50;i++){
      const selected=groups.map(group=>group[i]).filter((item):item is ArsenalV3Item=>Boolean(item))
      const assembly=assembleV3(source,style,selected)
      expect(Object.keys(assembly.equipment)).toHaveLength(selected.length)
      const byItem:Record<string,number>={}
      const geometries=new Set<THREE.BufferGeometry>(),materials=new Set<THREE.Material>(),textures=new Set<THREE.Texture>()
      assembly.scene.traverse(object=>{
        if(object instanceof THREE.Mesh){
          const id=object.userData.itemId
          expect(typeof id).toBe('string')
          expect(object.matrixWorld.elements.every(Number.isFinite)).toBe(true)
          byItem[id]=(byItem[id]??0)+triangles(object)
          geometries.add(object.geometry)
          for(const material of Array.isArray(object.material)?object.material:[object.material]){
            materials.add(material)
            if(material instanceof THREE.MeshStandardMaterial){
              for(const map of [material.map,material.normalMap,material.roughnessMap])if(map)textures.add(map)
            }
          }
        }
      })
      for(const item of selected){
        seen.add(item.id)
        expect(assembly.equipment[item.slot]).toBe(item.id)
        expect(assembly.families[item.slot]).toBe(familyOf(item))
        const added=byItem[item.id]??0
        if(item.slot!=='cosmetico_capa')expect(added).toBeGreaterThan(0)
        maxima[item.slot]=Math.max(maxima[item.slot]??0,added)
      }
      const weapon=selected.find(item=>item.slot==='arma')
      if(weapon){
        const right=assembly.scene.getObjectByName('V3_Item_'+weapon.id)!
        expect(right.parent?.name).toBe('RIG_Hand_R')
        expect(right.getWorldPosition(new THREE.Vector3()).x).toBeGreaterThan(0)
        if(familyOf(weapon)==='duplas'){
          const left=assembly.scene.getObjectByName('V3_Item_'+weapon.id+'_L')!
          expect(left.parent?.name).toBe('RIG_Hand_L')
          expect(left.getWorldPosition(new THREE.Vector3()).x).toBeLessThan(0)
        }
      }
      expect(Object.values(byItem).reduce((a,b)=>a+b,0)).toBe(assembly.triangles)
      expect(assembly.textureBytes).toBeLessThanOrEqual(1200000)
      applyAvatarMotion(assembly.scene,'attack',.7,style)
      for(const g of geometries)g.addEventListener('dispose',()=>disposedGeometries++)
      for(const m of materials)m.addEventListener('dispose',()=>disposedMaterials++)
      for(const t of textures)t.addEventListener('dispose',()=>disposedTextures++)
      const before=[disposedGeometries,disposedMaterials,disposedTextures]
      assembly.dispose()
      expect([disposedGeometries-before[0],disposedMaterials-before[1],disposedTextures-before[2]]).toEqual([geometries.size,materials.size,textures.size])
    }
    expect(seen.size).toBe(276)
    expect(source.children).toHaveLength(9)
    const extra=Object.values(maxima).reduce((a,b)=>a+b,0)+1728+CONTACT_SHADOW_TRIANGLES
    for(const quality of QUALITY_ORDER)expect(manifest.models[style][quality].triangles+extra).toBeLessThanOrEqual(QUALITY_BUDGETS[quality])
    results.push({style,items:seen.size,maxAdditionalTrianglesWithAura:extra,maxima,elapsedMs:Math.round(performance.now()-started),disposedGeometries,disposedMaterials,disposedTextures})
  }
  await info.attach('audit-276-items',{body:JSON.stringify(results,null,2),contentType:'application/json'})
  console.log('AVATAR_V3_EQUIPMENT_AUDIT',JSON.stringify(results))
})

test('conjunto completo misto, compra real, persistência e dois personagens',async({page,request},info)=>{
  test.skip(process.env.MURIM_TEST_AVATAR_V3!=='true','assets required')
  test.setTimeout(240000)
  expect((await request.post('http://127.0.0.1:38212/__fixture/reset?funded=true')).ok()).toBeTruthy()
  const assetRequests:string[]=[]
  page.on('request',req=>{if(req.url().includes('/assets/avatar-v3/')&&req.url().endsWith('.glb'))assetRequests.push(req.url())})
  await login(page,'a')
  await page.getByRole('link',{name:'Arsenal',exact:true}).filter({visible:true}).click()
  await page.getByRole('button',{name:'Abrir Arsenal V3 experimental'}).click()
  const initial:ArsenalV3Data=await page.request.get(path).then(r=>r.json())
  const selected=slots.map((slot,i)=>{
    const item=initial.items.find(x=>x.slot===slot&&x.track===(i%2===0?'murim':'cacador')&&x.unlocked&&x.acquisition==='purchase')
    expect(item,slot).toBeTruthy()
    return item!
  })
  let cost=0
  for(const item of selected){
    if(!item.owned){
      const buy=await page.request.post(path,{headers,data:{id:item.id,action:'buy'}})
      expect(buy.ok(),await buy.text()).toBeTruthy()
      cost+=item.priceCoins
    }
    const equip=await page.request.post(path,{headers,data:{id:item.id,action:'equip'}})
    expect(equip.ok(),await equip.text()).toBeTruthy()
  }
  const final:ArsenalV3Data=await page.request.get(path).then(r=>r.json())
  expect(final.coins).toBe(initial.coins-cost)
  expect(final.items.filter(x=>x.equipped).map(x=>x.id).sort()).toEqual(selected.map(x=>x.id).sort())
  await page.reload()
  await page.getByRole('button',{name:'Abrir Arsenal V3 experimental'}).click()
  expect(assetRequests).toHaveLength(0)
  await page.getByRole('button',{name:'Abrir modelo 3D V3'}).click()
  const metric=page.locator('[data-avatar-v3-style]')
  const expected=Object.fromEntries(selected.map(item=>[item.slot,item.id]))
  for(const style of ['murim','cacador'] as const){
    if(style==='cacador'){
      const settings = page.getByRole('button',{name:'Configurações do Arsenal'})
      await expect(settings).toHaveAttribute('aria-expanded','false')
      await settings.click()
      await expect(settings).toHaveAttribute('aria-expanded','true')
      await page.getByRole('combobox',{name:'Personagem V3'}).click()
      await page.getByRole('option',{name:'Caçador',exact:true}).click()
    }
    await expect(metric).toHaveAttribute('data-avatar-v3-style',style)
    await expect(metric).toHaveAttribute('data-loaded-quality','high',{timeout:45000})
    await expect.poll(async()=>JSON.parse(await metric.getAttribute('data-equipment')||'{}')).toEqual(expected)
    await page.getByRole('combobox',{name:'Qualidade gráfica'}).click()
    await page.getByRole('option',{name:'Econômico',exact:true}).click()
    await expect(metric).toHaveAttribute('data-loaded-quality','economy',{timeout:45000})
    expect(Number(await metric.getAttribute('data-masked-skin-triangles'))).toBeGreaterThan(1000)
    const regions=JSON.parse(await metric.getAttribute('data-exposed-skin-regions')||'{}')
    for(const key of ['head','leftHand','rightHand'])expect(regions[key],style+' '+key).toBeGreaterThan(20)
    await page.getByRole('button',{name:'Aura intensa',exact:true}).click()
    await expect(metric).toHaveAttribute('data-energy-particles','64')
    expect(Number(await metric.getAttribute('data-triangles'))).toBeLessThanOrEqual(50000)
    await page.getByRole('button',{name:'Guarda',exact:true}).click()
    await expect(metric).toHaveAttribute('data-pose-changed','5')
    const canvas=page.getByRole('region',{name:'Modelo 3D V3',exact:true}).locator('canvas')
    await expect(canvas).toBeVisible()
    const capture=async(view:string)=>{
      await page.getByRole('button',{name:'Centralizar modelo 3D',exact:true}).click()
      await expect.poll(()=>canvas.evaluate(element=>{
        const rect=element.getBoundingClientRect()
        const menu=document.querySelector('.bottom-menu')
        const boundary=menu&&getComputedStyle(menu).display!=='none'?menu.getBoundingClientRect().top:innerHeight
        return rect.top>=-1&&rect.bottom<=boundary+1
      })).toBe(true)
      await canvas.screenshot({path:info.outputPath('misto-'+style+'-'+view+'.png'),animations:'disabled'})
    }
    await capture('guarda')
    await page.getByRole('button',{name:'Neutra',exact:true}).click()
    await expect(metric).toHaveAttribute('data-pose-changed','0')
    await page.getByRole('button',{name:'Frente',exact:true}).click()
    await capture('frente')
    for(let i=0;i<2;i++)await page.getByRole('button',{name:'Girar direita'}).click()
    await capture('perfil')
    for(let i=0;i<2;i++)await page.getByRole('button',{name:'Girar direita'}).click()
    await capture('costas')
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true)
  }
  if(info.project.name==='desktop'){
    await page.getByText('Diagnóstico de desempenho',{exact:true}).click()
    await page.getByRole('button',{name:'Medir 30 segundos'}).click()
    await expect(page.getByRole('button',{name:'Cancelar medição'})).toBeVisible()
    await expect(page.getByRole('button',{name:'Girar direita'})).toBeDisabled()
    await page.getByRole('button',{name:'Cancelar medição'}).click()
    await expect(page.getByText('Medição interrompida. Inicie novamente.')).toBeVisible()
    await page.getByRole('button',{name:'Medir 30 segundos'}).click()
    const report=page.locator('[data-avatar-v3-audit]')
    await expect(report).toBeVisible({timeout:60000})
    const result=JSON.parse(await report.getAttribute('data-avatar-v3-audit')||'{}')
    for(const key of ['frames','medianFps','p95Ms','width','height','drawCalls','geometries','textures'])expect(result[key],key).toBeGreaterThan(0)
    await info.attach('software-renderer-frame-audit',{body:JSON.stringify(result,null,2),contentType:'application/json'})
    console.log('AVATAR_V3_FRAME_AUDIT_SOFTWARE',JSON.stringify(result))
    await expect(metric).toHaveAttribute('data-motion','stopped')
  }
  await page.getByRole('button',{name:'Fechar modelo 3D V3'}).click()
  await expect(page.locator('[data-avatar-v3-style]')).toHaveCount(0)
  const saved:ArsenalV3Data=await page.request.get(path).then(r=>r.json())
  expect(saved.equipped).toEqual(expected)
  expect(saved.rewardMode).toBe('legacy')
  expect(assetRequests.some(url=>url.endsWith('/murim-high.glb'))).toBe(true)
  expect(assetRequests.some(url=>url.endsWith('/cacador-economy.glb'))).toBe(true)
  expect(assetRequests.some(url=>url.endsWith('/murim.glb')||url.endsWith('/cacador.glb'))).toBe(false)
})
