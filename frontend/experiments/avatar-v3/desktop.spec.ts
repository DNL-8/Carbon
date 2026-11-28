import { test,expect } from '@playwright/test';
import { readFile,writeFile } from 'node:fs/promises';
test('GLB Meshopt desktop: decode, orçamento e vistas',async({page},info)=>{
  const errors:string[]=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.setViewportSize({width:1440,height:1000});
  await page.goto('http://127.0.0.1:8765/preview.html');
  await expect(page.locator('#status')).toHaveAttribute('data-ready','true',{timeout:60000});
  const metrics=await page.evaluate(()=> (window as any).avatarMetrics);
  const expected=JSON.parse(await readFile(process.env.VALIDATION_REPORT!,'utf8'));
  expect(metrics.triangles).toBe(expected.triangles);
  expect(metrics.triangles).toBeLessThanOrEqual(350000);
  expect(metrics.dimensions[1]).toBeGreaterThan(1.75);
  expect(metrics.dimensions[1]).toBeLessThan(2);
  expect(errors).toEqual([]);
  for(const [name,angle] of [['front',0],['profile',Math.PI/2],['back',Math.PI],['three-quarter',Math.PI/4]] as const){
    await page.evaluate(a=>(window as any).pose(a),angle);
    await page.locator('canvas').screenshot({path:info.outputPath(name+'.png')});
  }
  expect(metrics.expressions).toEqual(['Blink','Focus','Smile']);
  expect(metrics.hairParts).toBeGreaterThanOrEqual(20);
  expect(metrics.helmetParts).toBeGreaterThanOrEqual(8);
  expect(metrics.armorParts).toBeGreaterThanOrEqual(20);
  expect(metrics.armorTriangles).toBeLessThanOrEqual(40000);
  expect(await page.evaluate(()=> (window as any).equip(true,true))).toEqual({helmet:metrics.helmetParts,armor:metrics.armorParts,hair:0});
  await page.evaluate(()=> (window as any).pose(Math.PI/4));
  await page.locator('canvas').screenshot({path:info.outputPath('equipped.png')});
  expect(await page.evaluate(()=> (window as any).equip(false,true))).toEqual({helmet:0,armor:metrics.armorParts,hair:metrics.hairParts});
  await page.evaluate(()=> (window as any).face());
  await page.locator('canvas').screenshot({path:info.outputPath('armor-no-helmet.png')});
  expect(await page.evaluate(()=> (window as any).equip(false,false))).toEqual({helmet:0,armor:0,hair:metrics.hairParts});
  const hunter=process.env.STYLE==='cacador';
  expect(metrics.beardParts).toBe(hunter?7:0);
  expect(metrics.garmentParts.length).toBeGreaterThanOrEqual(15);
  expect(metrics.garmentParts).toContain(hunter?'Cloth_Gambeson':'Cloth_RobeTorso');
  expect(metrics.garmentMaterials).toContain(hunter?'Mercenary navy gambeson':'Murim ink silk');
  await page.evaluate(()=> (window as any).garmentView());
  await page.locator('canvas').screenshot({path:info.outputPath('garment.png')});
  const skin=metrics.skinColors.find((s:any)=>s.name===(hunter?'Mercenary dark skin':'Neutral sculpt clay'));
  expect(skin).toBeTruthy();
  const target=hunter?[.220,.105,.060]:[.37,.29,.24];
  for(let i=0;i<3;i++)expect(skin.rgb[i]).toBeCloseTo(target[i],2);
  await page.evaluate(()=> (window as any).hairView(Math.PI/2));
  await page.locator('canvas').screenshot({path:info.outputPath('hair-profile.png')});
  await page.evaluate(()=> (window as any).hairView(Math.PI));
  await page.locator('canvas').screenshot({path:info.outputPath('hair-back.png')});
  expect(await page.evaluate(()=> (window as any).hairVisible(false))).toBe(0);
  await page.locator('canvas').screenshot({path:info.outputPath('hair-hidden.png')});
  expect(await page.evaluate(()=> (window as any).hairVisible(true))).toBe(metrics.hairParts);
  await page.evaluate(()=> (window as any).face());
  await page.locator('canvas').screenshot({path:info.outputPath('face-neutral.png')});
  for(const expression of ['Blink','Focus','Smile']){
    const affected=await page.evaluate(name=>(window as any).expression(name),expression);
    expect(affected).toBeGreaterThan(0);
    await page.locator('canvas').screenshot({path:info.outputPath('face-'+expression.toLowerCase()+'.png')});
  }
  expect(errors).toEqual([]);
  await writeFile(info.outputPath('browser-metrics.json'),JSON.stringify(metrics,null,2));
});
