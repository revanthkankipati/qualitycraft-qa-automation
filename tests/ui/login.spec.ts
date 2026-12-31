import { test, expect } from './fixtures';

test.describe('Login Functionality - Positive Tests', () => {
  test('TC-01: Valid login with admin credentials', async ({ loginPage, dashboardPage }) => {
    await loginPage.loginAndExpectSuccess('admin@qualitycraft.demo', 'Admin@123');

    expect(await dashboardPage.getUserName()).toBe('Admin User');
    expect(await dashboardPage.getWelcomeMessage()).toContain('Welcome back, Admin User');
    expect(await dashboardPage.isAdminNavVisible()).toBe(true);

    const totalUsers = await dashboardPage.getTotalUsersStat();
    expect(parseInt(totalUsers)).toBeGreaterThanOrEqual(2);
  });

  test('TC-02: Valid login with regular user credentials', async ({ loginPage, dashboardPage }) => {
    await loginPage.loginAndExpectSuccess('user@qualitycraft.demo', 'User@123');

    expect(await dashboardPage.getUserName()).toBe('Regular User');
    expect(await dashboardPage.getWelcomeMessage()).toContain('Welcome back, Regular User');
    expect(await dashboardPage.isAdminNavVisible()).toBe(false);
  });

  test('TC-03: Password visibility toggle', async ({ loginPage }) => {
    await loginPage.passwordInput.fill('TestPassword123');

    expect(await loginPage.getPasswordInputType()).toBe('password');

    await loginPage.togglePasswordVisibility();
    expect(await loginPage.getPasswordInputType()).toBe('text');

    await loginPage.togglePasswordVisibility();
    expect(await loginPage.getPasswordInputType()).toBe('password');
  });

  test('TC-04: Remember me checkbox persists session', async ({ loginPage, page }) => {
    await loginPage.login('admin@qualitycraft.demo', 'Admin@123', true);
    await expect(page).toHaveURL(/.*dashboard/);

    const cookies = await page.context().cookies();
    const sessionCookie = cookies.find(c => c.name === 'sessionId');
    expect(sessionCookie).toBeDefined();
    expect(sessionCookie?.expires).toBeGreaterThan(Date.now() / 1000 + 3600);
  });
});