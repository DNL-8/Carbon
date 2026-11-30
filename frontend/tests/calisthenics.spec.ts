import { test, expect } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'
import { login } from './google-login'

test('calistenia registra recorde em segundos e mantém isolamento', async ({ page, request }, info) => {
  expect((await request.post('http://127.0.0.1:38212/__fixture/reset')).ok()).toBeTruthy()
  await login(page, 'a')
  await page.getByRole('link', { name: 'Treinar', exact: true }).filter({ visible: true }).click()
  const section = page.getByRole('region', { name: 'Calistenia', exact: true })
  await section.getByRole('button', { name: 'Abrir árvore de habilidades' }).click()
  await expect(section.getByText('0/24')).toBeVisible()
  await section.getByRole('button', { name: 'Rank E', exact: true }).click()
  await section.getByRole('button', { name: 'Registrar série: Prancha frontal' }).click()
  await section.getByLabel('Valor em segundos').fill('25')
  await section.getByRole('button', { name: 'Salvar tentativa' }).click()
  await expect(section.getByText('Tentativa registrada.', { exact: true })).toBeVisible()
  await expect(section.getByText('Recorde: 25 segundos', { exact: true })).toBeVisible()
  await expect(section.getByText('1/24')).toBeVisible()
  const data = await (await page.request.get('/api/calistenia')).json()
  expect(data.records).toEqual([{ skillId: 'cal-plank', unit: 'seconds', bestValue: 25, attempts: 1 }])
  for (const width of [360, 390, 1280]) {
    await page.setViewportSize({ width, height: 800 })
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true)
    const axe = await new AxeBuilder({ page }).include('#calisthenics-content').withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze()
    expect(axe.violations.map(({ id }) => id)).toEqual([])
    await section.screenshot({ path: info.outputPath('homologacao-calistenia-' + width + '.png'), animations: 'disabled' })
  }
  await page.getByRole('button', { name: 'Sair da conta', exact: true }).click()
  await expect(page.getByRole('heading', { name: 'Acessar o Murim' })).toBeVisible()
  expect((await page.request.get('/api/calistenia')).status()).toBe(401)
  await login(page, 'b')
  await expect(page.getByRole('heading', { name: 'Seu herói' })).toBeVisible()
  const other = await page.request.get('/api/calistenia')
  expect(other.ok()).toBeTruthy()
  expect((await other.json()).records).toEqual([])
})
