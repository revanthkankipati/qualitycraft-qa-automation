import { test, expect } from './fixtures';

test.describe('Authentication Tests', () => {
  test('TC-10: Non-existent user login fails', async ({ loginPage }) => {
    await loginPage.emailInput.fill('nonexistent@qualitycraft.demo');
    await loginPage.passwordInput.fill('AnyPassword123');
    await loginPage.loginAndExpectFailure('Invalid credentials');
  });

  test('TC-16: Session expiration redirects to login', async ({ loginPage, page }) => {
    await loginPage.loginAndExpectSuccess('admin@qualitycraft.demo', 'Admin@123');

    await page.context().clearCookies();
    await page.reload();

    await expect(page.locator('#loginPage')).toBeVisible();
    await expect(page).toHaveURL('http://localhost:3000/');
  });

  test('TC-17: Unauthorized dashboard access redirects to login', async ({ page }) => {
    await page.goto('/dashboard');
    await expect(page.locator('#loginPage')).toBeVisible();
  });

  test('TC-18: Logout destroys session', async ({ loginPage, dashboardPage, page }) => {
    await loginPage.loginAndExpectSuccess('admin@qualitycraft.demo', 'Admin@123');
    await dashboardPage.logout();

    await expect(page.locator('#loginPage')).toBeVisible();

    await page.goto('/dashboard');
    await expect(page.locator('#loginPage')).toBeVisible();

    const cookies = await page.context().cookies();
    const sessionCookie = cookies.find(c => c.name === 'sessionId');
    expect(sessionCookie).toBeUndefined();
  });
});