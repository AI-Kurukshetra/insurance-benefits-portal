import { test, expect } from '@playwright/test'

const base = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'

test.describe('E2E smoke', () => {
  test('landing page loads', async ({ page }) => {
    const r = await page.goto(base)
    expect(r?.status()).toBeGreaterThan(0)
    await expect(page).toHaveTitle(/Insurance|Benefits|Portal|Landing/i)
  })

  test('login page loads', async ({ page }) => {
    await page.goto(`${base}/auth/login`)
    await expect(page).toHaveURL(/auth\/login/)
  })

  test('policy listing loads', async ({ page }) => {
    await page.goto(`${base}/marketing/plans`)
    await expect(page).toHaveURL(/plans|policies/)
  })

  test('dashboard requires auth (redirects)', async ({ page }) => {
    await page.goto(`${base}/member/dashboard`)
    // unauthenticated should redirect to login
    expect(page.url()).toContain('/auth/login')
  })
})
