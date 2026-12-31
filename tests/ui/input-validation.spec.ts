import { test, expect } from './fixtures';

test.describe('Input Validation - Negative Tests', () => {
  test.beforeEach(async ({ loginPage }) => {
    await loginPage.clearErrors();
  });

  test('TC-05: Invalid password shows error', async ({ loginPage }) => {
    await loginPage.emailInput.fill('failtest@qualitycraft.demo');
    await loginPage.passwordInput.fill('WrongPassword123');
    await loginPage.loginButton.click();

    await expect(loginPage.loginAlert).toBeVisible();
    await expect(loginPage.loginAlert).toContainText('Invalid credentials');
    await expect(loginPage.page.locator('#loginPage')).toBeVisible();
  });

  test('TC-06: Invalid email format shows client-side validation error', async ({ loginPage }) => {
    await loginPage.emailInput.fill('invalid-email');
    await loginPage.passwordInput.fill('Test@123');
    await loginPage.loginButton.click();

    await expect(loginPage.emailError).toHaveText('Please enter a valid email address');
    await expect(loginPage.loginAlert).toBeHidden();
  });

  test('TC-07: Empty email field shows error', async ({ loginPage }) => {
    await loginPage.emailInput.fill('');
    await loginPage.passwordInput.fill('Admin@123');
    await loginPage.loginButton.click();

    await expect(loginPage.emailError).toHaveText('Email is required');
    await expect(loginPage.loginAlert).toBeHidden();
  });

  test('TC-08: Empty password field shows error', async ({ loginPage }) => {
    await loginPage.emailInput.fill('admin@qualitycraft.demo');
    await loginPage.passwordInput.fill('');
    await loginPage.loginButton.click();

    await expect(loginPage.passwordError).toHaveText('Password is required');
    await expect(loginPage.loginAlert).toBeHidden();
  });

  test('TC-09: Both fields empty shows errors', async ({ loginPage }) => {
    await loginPage.emailInput.fill('');
    await loginPage.passwordInput.fill('');
    await loginPage.loginButton.click();

    await expect(loginPage.emailError).toHaveText('Email is required');
    await expect(loginPage.passwordError).toHaveText('Password is required');
    await expect(loginPage.loginAlert).toBeHidden();
  });
});