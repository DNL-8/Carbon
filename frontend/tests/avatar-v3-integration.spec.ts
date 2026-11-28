import { test, expect } from '@playwright/test'
import { login } from './google-login'
import { FAMILY_KEYS } from '../lib/avatar-v3-visual'
import { readFileSync } from 'node:fs'

test.use({launchOptions:{args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']}})

test('60 famílias do catálogo têm mapeamento visual',()=>{
  const catalog=JSON.parse(readFileSync(new URL('../experiments/avatar-v3/arsenal-v3-catalog.json',import.meta.url),'utf8'))
  const expected=Object.entries(FAMILY_KEYS).flatMap(([slot,keys])=>keys.map(key=>'v3_family_'+slot+'_'+key)).sort()
  expect(expected).toHaveLength(60)
  expect(expected).toEqual(catalog.families.map((x:{id:string})=>x.id).sort())
})

test('GLBs V3 reais carregam e respeitam o orçamento nos dois personagens',async({page,request})=>{
  test.skip(process.env.MURIM_TEST_AVATAR_V3!=='true','V3 assets not packaged')
  test.setTimeout(120_000)
  expect((await request.post('http://127.0.0.1:38212/__fixture/reset')).ok()).toBeTruthy()
  page.on('pageerror',error=>console.error('Avatar page error:',error.message))
  page.on('console',message=>{if(message.type()==='error')console.error('Avatar console:',message.text())})
  await login(page,'a')
  const asset=await page.request.get('/assets/avatar-v3/murim.glb')
  expect(asset.ok()).toBeTruthy()
  expect((await asset.body()).subarray(0,4).toString()).toBe('glTF')
  await page.getByRole('link',{name:'Arsenal',exact:true}).filter({visible:true}).click()
  await page.getByRole('button',{name:'Abrir Arsenal V3 experimental'}).click()
  await page.getByRole('button',{name:'Abrir modelo 3D V3'}).click()
  const metric=page.locator('[data-avatar-v3-style]')
  await expect.poll(async()=>Number(await metric.getAttribute('data-triangles')),{timeout:45000}).toBeGreaterThan(200000)
  expect(Number(await metric.getAttribute('data-triangles'))).toBeLessThanOrEqual(350000)
  await expect(metric).toHaveAttribute('data-bones','21')
  await page.getByRole('button',{name:'Guarda',exact:true}).click()
  await expect(metric).toHaveAttribute('data-pose-changed','5')
  await page.getByRole('button',{name:'Neutra',exact:true}).click()
  await expect(metric).toHaveAttribute('data-pose-changed','0')
  const equipment=JSON.parse(await metric.getAttribute('data-equipment')||'{}')
  expect(equipment.elmo).toBe('elmo_couro_novato')
  await page.getByRole('button',{name:'Girar direita'}).click()
  await page.getByRole('textbox',{name:'Buscar equipamento V3'}).fill('Capuz de Treino')
  await page.getByRole('article',{name:'Capuz de Treino',exact:true}).getByRole('button',{name:'Desequipar',exact:true}).click()
  await expect.poll(async()=>JSON.parse(await metric.getAttribute('data-equipment')||'{}').elmo).toBeUndefined()
  await page.getByRole('combobox',{name:'Personagem V3'}).click()
  await page.getByRole('option',{name:'Caçador',exact:true}).click()
  await expect(metric).toHaveAttribute('data-avatar-v3-style','cacador')
  await expect.poll(async()=>Number(await metric.getAttribute('data-triangles')),{timeout:45000}).toBeGreaterThan(200000)
  expect(Number(await metric.getAttribute('data-triangles'))).toBeLessThanOrEqual(350000)
  await page.screenshot({path:test.info().outputPath('homologacao-avatar-v3.png'),animations:'disabled'})
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true)
})
