import { Page, Locator, expect } from '@playwright/test';

export class LoginPage {
  readonly page: Page;
  readonly emailInput: Locator;
  readonly passwordInput: Locator;
  readonly loginButton: Locator;
  readonly togglePasswordButton: Locator;
  readonly rememberMeCheckbox: Locator;
  readonly emailError: Locator;
  readonly passwordError: Locator;
  readonly loginAlert: Locator;
  readonly successAlert: Locator;
  readonly emailLabel: Locator;
  readonly passwordLabel: Locator;

  constructor(page: Page) {
    this.page = page;
    this.emailInput = page.locator('#email');
    this.passwordInput = page.locator('#password');
    this.loginButton = page.locator('#loginBtn');
    this.togglePasswordButton = page.locator('#togglePassword');
    this.rememberMeCheckbox = page.locator('#rememberMe');
    this.emailError = page.locator('#emailError');
    this.passwordError = page.locator('#passwordError');
    this.loginAlert = page.locator('#loginAlert');
    this.successAlert = page.locator('#successAlert');
    this.emailLabel = page.locator('label[for="email"]');
    this.passwordLabel = page.locator('label[for="password"]');
  }

  async goto() {
    await this.page.goto('/');
    await this.page.waitForLoadState('networkidle');
  }

  async login(email: string, password: string, rememberMe = false) {
    await this.emailInput.fill(email);
    await this.passwordInput.fill(password);
    if (rememberMe) {
      await this.rememberMeCheckbox.check();
    }
    await this.loginButton.click();
    await this.page.waitForLoadState('networkidle');
  }

  async loginAndExpectSuccess(email: string, password: string) {
    await this.login(email, password);
    await expect(this.page).toHaveURL(/.*dashboard/);
    await expect(this.page.locator('#header')).toBeVisible();
  }

  async loginAndExpectFailure(expectedError?: string) {
    await this.loginButton.click();
    await expect(this.loginAlert).toBeVisible();
    if (expectedError) {
      await expect(this.loginAlert).toContainText(expectedError);
    }
  }

  async togglePasswordVisibility() {
    await this.togglePasswordButton.click();
  }

  async getPasswordInputType(): Promise<string> {
    return await this.passwordInput.getAttribute('type') || 'password';
  }

  async clearErrors() {
    await this.emailInput.fill('');
    await this.passwordInput.fill('');
  }

  async getEmailErrorText(): Promise<string> {
    return await this.emailError.textContent() || '';
  }

  async getPasswordErrorText(): Promise<string> {
    return await this.passwordError.textContent() || '';
  }

  async getLoginAlertText(): Promise<string> {
    return await this.loginAlert.textContent() || '';
  }

  async isLoginAlertVisible(): Promise<boolean> {
    return await this.loginAlert.isVisible();
  }

  async isSuccessAlertVisible(): Promise<boolean> {
    return await this.successAlert.isVisible();
  }
}