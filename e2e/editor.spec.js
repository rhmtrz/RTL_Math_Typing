import { test, expect } from '@playwright/test'

test.describe('RTL Math editor', () => {
  test('registers MathLive and defaults to Persian RTL', async ({ page }) => {
    await page.goto('/')
    await expect.poll(() => page.evaluate(() => !!customElements.get('math-field'))).toBe(true)
    await expect(page.locator('.editor')).toHaveAttribute('dir', 'rtl')
  })

  test('types Persian prose with an inline equation and serializes to LaTeX', async ({ page }) => {
    await page.goto('/')
    await page.locator('.editor').click()
    await page.keyboard.type('مساحت مثلث برابر است با ')

    await page.getByRole('button', { name: /درج معادله|Insert equation/ }).click()
    const field = page.locator('.math-island math-field')
    await expect(field).toBeVisible()
    await field.type('\\frac{1}{2}bh')

    await page.locator('.editor').click()
    await page.keyboard.type(' .')

    await page.getByRole('button', { name: /نمایش خروجی|Show output/ }).click()
    await expect(page.locator('.output pre')).toContainText('\\frac12bh')
    await expect(page.locator('.output pre')).toContainText('مساحت مثلث')
  })

  test('language toggle flips text direction to LTR', async ({ page }) => {
    await page.goto('/')
    await page.selectOption('select', 'en')
    await expect(page.locator('.editor')).toHaveAttribute('dir', 'ltr')
  })

  test('clear empties the editor', async ({ page }) => {
    await page.goto('/')
    await page.locator('.editor').click()
    await page.keyboard.type('سلام')
    await page.getByRole('button', { name: /پاک کردن|Clear/ }).click()
    await expect(page.locator('.editor')).toHaveText('')
  })
})
