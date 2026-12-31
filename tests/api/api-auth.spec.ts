import { test, expect } from '@playwright/test';

const BASE_URL = 'http://localhost:3000/api';

test.describe('API Authentication Tests', () => {
  let adminSessionId: string;
  let userSessionId: string;

  test.beforeAll(async ({ request }) => {
    const adminLogin = await request.post(`${BASE_URL}/auth/login`, {
      data: { email: 'admin@qualitycraft.demo', password: 'Admin@123' }
    });
    expect(adminLogin.ok()).toBeTruthy();
    const adminData = await adminLogin.json();
    adminSessionId = adminData.sessionId;

    const userLogin = await request.post(`${BASE_URL}/auth/login`, {
      data: { email: 'user@qualitycraft.demo', password: 'User@123' }
    });
    expect(userLogin.ok()).toBeTruthy();
    const userData = await userLogin.json();
    userSessionId = userData.sessionId;
  });

  test('Successful authentication - Admin', async ({ request }) => {
    const response = await request.post(`${BASE_URL}/auth/login`, {
      data: { email: 'admin@qualitycraft.demo', password: 'Admin@123' }
    });
    
    expect(response.ok()).toBeTruthy();
    expect(response.status()).toBe(200);
    
    const data = await response.json();
    expect(data).toHaveProperty('message', 'Login successful');
    expect(data).toHaveProperty('user');
    expect(data.user).toHaveProperty('email', 'admin@qualitycraft.demo');
    expect(data.user).toHaveProperty('role', 'admin');
    expect(data).toHaveProperty('sessionId');
    expect(data).toHaveProperty('expiresAt');
  });

  test('Successful authentication - User', async ({ request }) => {
    const response = await request.post(`${BASE_URL}/auth/login`, {
      data: { email: 'user@qualitycraft.demo', password: 'User@123' }
    });
    
    expect(response.ok()).toBeTruthy();
    expect(response.status()).toBe(200);
    
    const data = await response.json();
    expect(data.user).toHaveProperty('role', 'user');
  });

  test('Invalid credentials returns 401', async ({ request }) => {
    const response = await request.post(`${BASE_URL}/auth/login`, {
      data: { email: 'admin@qualitycraft.demo', password: 'WrongPassword' }
    });
    
    expect(response.status()).toBe(401);
    const data = await response.json();
    expect(data).toHaveProperty('error', 'Invalid credentials');
    expect(data).toHaveProperty('code', 'INVALID_CREDENTIALS');
  });

  test('Non-existent user returns 401 (no user enumeration)', async ({ request }) => {
    const response = await request.post(`${BASE_URL}/auth/login`, {
      data: { email: 'nonexistent@qualitycraft.demo', password: 'AnyPassword' }
    });
    
    expect(response.status()).toBe(401);
    const data = await response.json();
    expect(data).toHaveProperty('code', 'INVALID_CREDENTIALS');
  });

  test('Missing email returns 400', async ({ request }) => {
    const response = await request.post(`${BASE_URL}/auth/login`, {
      data: { password: 'Admin@123' }
    });
    
    expect(response.status()).toBe(400);
    const data = await response.json();
    expect(data).toHaveProperty('code', 'MISSING_CREDENTIALS');
  });

  test('Missing password returns 400', async ({ request }) => {
    const response = await request.post(`${BASE_URL}/auth/login`, {
      data: { email: 'admin@qualitycraft.demo' }
    });
    
    expect(response.status()).toBe(400);
    const data = await response.json();
    expect(data).toHaveProperty('code', 'MISSING_CREDENTIALS');
  });

  test('Invalid email format returns 400', async ({ request }) => {
    const response = await request.post(`${BASE_URL}/auth/login`, {
      data: { email: 'invalid-email', password: 'Test@123' }
    });
    
    expect(response.status()).toBe(400);
    const data = await response.json();
    expect(data).toHaveProperty('code', 'INVALID_EMAIL_FORMAT');
  });

  test('Empty request body returns 400', async ({ request }) => {
    const response = await request.post(`${BASE_URL}/auth/login`, {
      data: {}
    });
    
    expect(response.status()).toBe(400);
  });
});

test.describe('API Authorization Tests', () => {
  let adminSessionId: string;
  let userSessionId: string;

  test.beforeAll(async ({ request }) => {
    const adminLogin = await request.post(`${BASE_URL}/auth/login`, {
      data: { email: 'admin@qualitycraft.demo', password: 'Admin@123' }
    });
    const adminData = await adminLogin.json();
    adminSessionId = adminData.sessionId;

    const userLogin = await request.post(`${BASE_URL}/auth/login`, {
      data: { email: 'user@qualitycraft.demo', password: 'User@123' }
    });
    const userData = await userLogin.json();
    userSessionId = userData.sessionId;
  });

  test('Get current user profile - Admin', async ({ request }) => {
    const response = await request.get(`${BASE_URL}/auth/me`, {
      headers: { 'x-session-id': adminSessionId }
    });
    
    expect(response.ok()).toBeTruthy();
    const data = await response.json();
    expect(data.user).toHaveProperty('role', 'admin');
  });

  test('Get current user profile - User', async ({ request }) => {
    const response = await request.get(`${BASE_URL}/auth/me`, {
      headers: { 'x-session-id': userSessionId }
    });
    
    expect(response.ok()).toBeTruthy();
    const data = await response.json();
    expect(data.user).toHaveProperty('role', 'user');
  });

  test('Unauthorized access to /auth/me returns 401', async ({ request }) => {
    const response = await request.get(`${BASE_URL}/auth/me`);
    expect(response.status()).toBe(401);
    
    const data = await response.json();
    expect(data).toHaveProperty('code', 'AUTH_REQUIRED');
  });

  test('Invalid session returns 401', async ({ request }) => {
    const response = await request.get(`${BASE_URL}/auth/me`, {
      headers: { 'x-session-id': 'invalid-session-id' }
    });
    expect(response.status()).toBe(401);
  });

  test('Admin can access user list', async ({ request }) => {
    const response = await request.get(`${BASE_URL}/users`, {
      headers: { 'x-session-id': adminSessionId }
    });
    
    expect(response.ok()).toBeTruthy();
    const data = await response.json();
    expect(data).toHaveProperty('users');
    expect(Array.isArray(data.users)).toBeTruthy();
    expect(data.users.length).toBeGreaterThanOrEqual(2);
  });

  test('Regular user denied access to user list (403)', async ({ request }) => {
    const response = await request.get(`${BASE_URL}/users`, {
      headers: { 'x-session-id': userSessionId }
    });
    
    expect(response.status()).toBe(403);
    const data = await response.json();
    expect(data).toHaveProperty('code', 'FORBIDDEN');
  });

  test('Admin can access admin stats', async ({ request }) => {
    const response = await request.get(`${BASE_URL}/admin/stats`, {
      headers: { 'x-session-id': adminSessionId }
    });
    
    expect(response.ok()).toBeTruthy();
    const data = await response.json();
    expect(data).toHaveProperty('totalUsers');
    expect(data).toHaveProperty('adminUsers');
    expect(data).toHaveProperty('regularUsers');
  });

  test('Regular user denied admin stats (403)', async ({ request }) => {
    const response = await request.get(`${BASE_URL}/admin/stats`, {
      headers: { 'x-session-id': userSessionId }
    });
    
    expect(response.status()).toBe(403);
  });

  test('User can access own profile', async ({ request }) => {
    const meResponse = await request.get(`${BASE_URL}/auth/me`, {
      headers: { 'x-session-id': userSessionId }
    });
    const meData = await meResponse.json();
    const userId = meData.user.id;
    
    const response = await request.get(`${BASE_URL}/users/${userId}`, {
      headers: { 'x-session-id': userSessionId }
    });
    
    expect(response.ok()).toBeTruthy();
  });

  test('User cannot access other user profile (403)', async ({ request }) => {
    const adminMeResponse = await request.get(`${BASE_URL}/auth/me`, {
      headers: { 'x-session-id': adminSessionId }
    });
    const adminData = await adminMeResponse.json();
    const adminId = adminData.user.id;
    
    const response = await request.get(`${BASE_URL}/users/${adminId}`, {
      headers: { 'x-session-id': userSessionId }
    });
    
    expect(response.status()).toBe(403);
  });

  test('Admin can access any user profile', async ({ request }) => {
    const userMeResponse = await request.get(`${BASE_URL}/auth/me`, {
      headers: { 'x-session-id': userSessionId }
    });
    const userData = await userMeResponse.json();
    const userId = userData.user.id;
    
    const response = await request.get(`${BASE_URL}/users/${userId}`, {
      headers: { 'x-session-id': adminSessionId }
    });
    
    expect(response.ok()).toBeTruthy();
  });
});

test.describe('API Dashboard Tests', () => {
  let adminSessionId: string;
  let userSessionId: string;

  test.beforeAll(async ({ request }) => {
    const adminLogin = await request.post(`${BASE_URL}/auth/login`, {
      data: { email: 'admin@qualitycraft.demo', password: 'Admin@123' }
    });
    const adminData = await adminLogin.json();
    adminSessionId = adminData.sessionId;

    const userLogin = await request.post(`${BASE_URL}/auth/login`, {
      data: { email: 'user@qualitycraft.demo', password: 'User@123' }
    });
    const userData = await userLogin.json();
    userSessionId = userData.sessionId;
  });

  test('Dashboard data accessible with valid session', async ({ request }) => {
    const response = await request.get(`${BASE_URL}/dashboard`, {
      headers: { 'x-session-id': userSessionId }
    });
    
    expect(response.ok()).toBeTruthy();
    const data = await response.json();
    expect(data).toHaveProperty('user');
    expect(data).toHaveProperty('stats');
    expect(data).toHaveProperty('recentActivity');
  });

  test('Dashboard requires authentication', async ({ request }) => {
    const response = await request.get(`${BASE_URL}/dashboard`);
    expect(response.status()).toBe(401);
  });
});

test.describe('API Logout Tests', () => {
  test('Logout invalidates session', async ({ request }) => {
    const loginResponse = await request.post(`${BASE_URL}/auth/login`, {
      data: { email: 'user@qualitycraft.demo', password: 'User@123' }
    });
    const loginData = await loginResponse.json();
    const sessionId = loginData.sessionId;
    
    const logoutResponse = await request.post(`${BASE_URL}/auth/logout`, {
      headers: { 'x-session-id': sessionId }
    });
    
    expect(logoutResponse.ok()).toBeTruthy();
    
    const meResponse = await request.get(`${BASE_URL}/auth/me`, {
      headers: { 'x-session-id': sessionId }
    });
    expect(meResponse.status()).toBe(401);
  });
});