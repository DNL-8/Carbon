import { test, expect } from '@playwright/test'

test('visitante usa somente demonstração local e descarta o progresso', async ({ page }) => {
  await page.goto('/')
  const calls:string[]=[]
  page.on('request', request => {
    if(new URL(request.url()).pathname.startsWith('/api/'))calls.push(request.url())
  })
  await page.getByRole('button',{name:'Entrar como visitante'}).click()
  await page.getByRole('button',{name:'Experimentar treino'}).click()
  await page.getByRole('button',{name:'Simular conclusão'}).click()
  await expect(page.getByText('+50 XP fictícios.',{exact:false})).toBeVisible()
  await page.getByRole('tab',{name:'Saúde'}).click()
  await expect(page.getByText('Valores fictícios.',{exact:false})).toBeVisible()
  await page.getByRole('tab',{name:'Arsenal'}).click()
  await page.getByRole('button',{name:'Equipar exemplo'}).click()
  await expect(page.getByText('Equipamento simulado ativo',{exact:true})).toBeVisible()
  await page.getByRole('button',{name:'Voltar ao login'}).click()
  await page.getByRole('button',{name:'Entrar como visitante'}).click()
  await expect(page.getByText('Rank F · Nível 1 · 0 XP de demonstração',{exact:true})).toBeVisible()
  expect(calls).toEqual([])
})
