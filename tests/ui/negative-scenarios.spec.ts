import { test, expect } from './fixtures';

test.describe('Negative Scenarios', () => {
  test('TC-13: SQL injection attempts are rejected (UI + API)', async ({ loginPage, request }) => {
    const payloads = [
      "admin@qualitycraft.demo' OR '1'='1",
      "admin@qualitycraft.demo'--",
      "' OR 1=1--",
      "admin@qualitycraft.demo' UNION SELECT * FROM users--"
    ];

    for (const payload of payloads) {
      const apiResponse = await request.post('/api/auth/login', {
        data: { email: payload, password: 'anypassword' }
      });

      expect([400, 401]).toContain(apiResponse.status());
      const body = await apiResponse.text();
      expect(body).not.toMatch(/SQLITE|syntax error|sql/i);

      await loginPage.emailInput.fill(payload);
      await loginPage.passwordInput.fill('anypassword');
      await loginPage.loginButton.click();

      await expect(loginPage.page.locator('#loginPage')).toBeVisible();
      await expect.poll(async () => {
        const fieldError = (await loginPage.emailError.textContent())?.trim() || '';
        if (fieldError.length > 0) return true;
        return await loginPage.loginAlert.isVisible();
      }, { timeout: 5000 }).toBe(true);

      await loginPage.clearErrors();
    }
  });

  test('TC-14: SQL injection in password field prevented', async ({ loginPage }) => {
    const payloads = [
      "' OR '1'='1",
      "'; DROP TABLE users;--",
      "' OR 1=1--"
    ];

    for (const payload of payloads) {
      await loginPage.emailInput.fill('failtest@qualitycraft.demo');
      await loginPage.passwordInput.fill(payload);
      await loginPage.loginAndExpectFailure('Invalid credentials');
      await loginPage.clearErrors();
    }
  });

  test('TC-15: Account lockout after multiple failed attempts', async ({ loginPage }) => {
    const email = 'locktest@qualitycraft.demo';

    for (let i = 1; i <= 4; i++) {
      await loginPage.emailInput.fill(email);
      await loginPage.passwordInput.fill(`WrongPass${i}`);
      await loginPage.loginAndExpectFailure('Invalid credentials');
      await loginPage.clearErrors();
    }

    await loginPage.emailInput.fill(email);
    await loginPage.passwordInput.fill('WrongPass5');
    await loginPage.loginAndExpectFailure('locked');
    await loginPage.clearErrors();

    await loginPage.emailInput.fill(email);
    await loginPage.passwordInput.fill('Lock@123');
    await loginPage.loginAndExpectFailure('locked');

    const alertText = await loginPage.getLoginAlertText();
    expect(alertText.toLowerCase()).toContain('locked');
  });

  test('XSS attempts in email field are not executed', async ({ loginPage, page }) => {
    const payloads = [
      '<script>alert(1)</script>@test.com',
      '"><script>alert(1)</script>',
      'javascript:alert(1)@test.com'
    ];

    let dialogOpened = false;
    page.on('dialog', async (dialog) => {
      dialogOpened = true;
      await dialog.dismiss();
    });

    for (const payload of payloads) {
      await loginPage.emailInput.fill(payload);
      await loginPage.passwordInput.fill('password');
      await loginPage.loginButton.click();

      await expect(page.locator('#loginPage')).toBeVisible();
      await loginPage.clearErrors();
    }

    expect(dialogOpened).toBe(false);
  });

  test('Separate browser context is not logged in', async ({ loginPage, browser }) => {
    await loginPage.loginAndExpectSuccess('user@qualitycraft.demo', 'User@123');

    const secondContext = await browser.newContext({ baseURL: 'http://localhost:3000' });
    const secondPage = await secondContext.newPage();
    await secondPage.goto('/');
    await expect(secondPage.locator('#loginPage')).toBeVisible();

    await secondContext.close();
  });
});