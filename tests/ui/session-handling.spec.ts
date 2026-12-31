import { test, expect } from './fixtures';

test.describe('Session Handling Tests', () => {
  test('TC-16: Expired session redirects to login', async ({ loginPage, page }) => {
    await loginPage.loginAndExpectSuccess('admin@qualitycraft.demo', 'Admin@123');

    await page.context().clearCookies();
    await page.reload();

    await expect(page.locator('#loginPage')).toBeVisible();
  });

  test('TC-18: Logout clears session and redirects', async ({ loginPage, dashboardPage, page }) => {
    await loginPage.loginAndExpectSuccess('user@qualitycraft.demo', 'User@123');
    await dashboardPage.waitForLoad();

    await dashboardPage.logout();

    await expect(page.locator('#loginPage')).toBeVisible();

    await page.goto('/dashboard');
    await expect(page.locator('#loginPage')).toBeVisible();
  });

  test('Session persists across page reloads', async ({ loginPage, dashboardPage, page }) => {
    await loginPage.loginAndExpectSuccess('admin@qualitycraft.demo', 'Admin@123');
    await dashboardPage.waitForLoad();

    const userNameBefore = await dashboardPage.getUserName();

    await page.reload();
    await dashboardPage.waitForLoad();

    const userNameAfter = await dashboardPage.getUserName();
    expect(userNameAfter).toBe(userNameBefore);
  });

  test('Session cookie has correct attributes', async ({ loginPage, page }) => {
    await loginPage.loginAndExpectSuccess('user@qualitycraft.demo', 'User@123');

    const cookies = await page.context().cookies();
    const sessionCookie = cookies.find(c => c.name === 'sessionId');

    expect(sessionCookie).toBeDefined();
    expect(sessionCookie?.httpOnly).toBe(true);
    expect(sessionCookie?.secure).toBe(false);
  });
});