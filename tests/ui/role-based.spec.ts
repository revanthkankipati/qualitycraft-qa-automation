import { test, expect } from './fixtures';

let adminUserId = '';
let regularUserId = '';

test.describe('Role-Based Access Control Tests', () => {
  test.beforeAll(async ({ request }) => {
    const adminLogin = await request.post('/api/auth/login', {
      data: { email: 'admin@qualitycraft.demo', password: 'Admin@123' }
    });
    expect(adminLogin.ok()).toBeTruthy();
    const { sessionId } = await adminLogin.json();

    const usersResponse = await request.get('/api/users', {
      headers: { 'x-session-id': sessionId }
    });
    expect(usersResponse.ok()).toBeTruthy();
    const { users } = await usersResponse.json();

    adminUserId = users.find((u: any) => u.email === 'admin@qualitycraft.demo').id;
    regularUserId = users.find((u: any) => u.email === 'user@qualitycraft.demo').id;
  });

  test('TC-19: Admin can access user management', async ({ loginPage, dashboardPage }) => {
    await loginPage.loginAndExpectSuccess('admin@qualitycraft.demo', 'Admin@123');
    await dashboardPage.waitForLoad();

    await dashboardPage.clickViewUsers();
    const rows = await dashboardPage.getUserTableRows();

    expect(rows.length).toBeGreaterThanOrEqual(2);
    const adminRow = rows.find(r => r[1].includes('admin@qualitycraft.demo'));
    const userRow = rows.find(r => r[1].includes('user@qualitycraft.demo'));
    expect(adminRow).toBeDefined();
    expect(userRow).toBeDefined();
    expect(adminRow?.[2]).toContain('admin');
    expect(userRow?.[2]).toContain('user');
  });

  test('TC-20: Regular user denied admin API', async ({ loginPage, page }) => {
    await loginPage.loginAndExpectSuccess('user@qualitycraft.demo', 'User@123');

    const sessionId = await getSessionId(page);
    const usersResponse = await page.request.get('/api/users', {
      headers: { 'x-session-id': sessionId }
    });
    expect(usersResponse.status()).toBe(403);

    const statsResponse = await page.request.get('/api/admin/stats', {
      headers: { 'x-session-id': sessionId }
    });
    expect(statsResponse.status()).toBe(403);
  });

  test('TC-21: User can only access own profile', async ({ loginPage, page }) => {
    await loginPage.loginAndExpectSuccess('user@qualitycraft.demo', 'User@123');

    const sessionId = await getSessionId(page);
    const ownProfile = await page.request.get(`/api/users/${regularUserId}`, {
      headers: { 'x-session-id': sessionId }
    });
    expect(ownProfile.status()).toBe(200);

    const adminProfile = await page.request.get(`/api/users/${adminUserId}`, {
      headers: { 'x-session-id': sessionId }
    });
    expect(adminProfile.status()).toBe(403);
  });

  test('TC-22: Admin can access any user profile', async ({ loginPage, page }) => {
    await loginPage.loginAndExpectSuccess('admin@qualitycraft.demo', 'Admin@123');

    const sessionId = await getSessionId(page);
    const userProfile = await page.request.get(`/api/users/${regularUserId}`, {
      headers: { 'x-session-id': sessionId }
    });
    expect(userProfile.status()).toBe(200);

    const adminProfile = await page.request.get(`/api/users/${adminUserId}`, {
      headers: { 'x-session-id': sessionId }
    });
    expect(adminProfile.status()).toBe(200);
  });
});

async function getSessionId(page: any): Promise<string> {
  const cookies = await page.context().cookies();
  const sessionCookie = cookies.find((c: any) => c.name === 'sessionId');
  return sessionCookie?.value || '';
}