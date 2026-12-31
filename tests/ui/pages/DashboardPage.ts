import { Page, Locator, expect } from '@playwright/test';

export class DashboardPage {
  readonly page: Page;
  readonly header: Locator;
  readonly userName: Locator;
  readonly logoutButton: Locator;
  readonly navDashboard: Locator;
  readonly navAdmin: Locator;
  readonly welcomeMessage: Locator;
  readonly statTotalUsers: Locator;
  readonly statAdmins: Locator;
  readonly statUsers: Locator;
  readonly activityList: Locator;
  readonly adminSection: Locator;
  readonly viewUsersButton: Locator;
  readonly viewStatsButton: Locator;
  readonly userTableContainer: Locator;
  readonly userTableBody: Locator;
  readonly statsContainer: Locator;

  constructor(page: Page) {
    this.page = page;
    this.header = page.locator('#header');
    this.userName = page.locator('#userName');
    this.logoutButton = page.locator('#logoutBtn');
    this.navDashboard = page.locator('#navDashboard');
    this.navAdmin = page.locator('#navAdmin');
    this.welcomeMessage = page.locator('#welcomeMessage');
    this.statTotalUsers = page.locator('#statTotalUsers');
    this.statAdmins = page.locator('#statAdmins');
    this.statUsers = page.locator('#statUsers');
    this.activityList = page.locator('#activityList');
    this.adminSection = page.locator('#adminSection');
    this.viewUsersButton = page.locator('#viewUsersBtn');
    this.viewStatsButton = page.locator('#viewStatsBtn');
    this.userTableContainer = page.locator('#userTableContainer');
    this.userTableBody = page.locator('#userTableBody');
    this.statsContainer = page.locator('#statsContainer');
  }

  async waitForLoad() {
    await this.page.waitForURL(/.*dashboard/);
    await expect(this.header).toBeVisible();
    await this.page.waitForLoadState('networkidle');
  }

  async getUserName(): Promise<string> {
    return await this.userName.textContent() || '';
  }

  async getWelcomeMessage(): Promise<string> {
    return await this.welcomeMessage.textContent() || '';
  }

  async getTotalUsersStat(): Promise<string> {
    return await this.statTotalUsers.textContent() || '0';
  }

  async getAdminsStat(): Promise<string> {
    return await this.statAdmins.textContent() || '0';
  }

  async getUsersStat(): Promise<string> {
    return await this.statUsers.textContent() || '0';
  }

  async isAdminNavVisible(): Promise<boolean> {
    return await this.navAdmin.isVisible();
  }

  async logout() {
    await this.logoutButton.click();
    await this.page.waitForURL('/');
    await expect(this.page.locator('#loginPage')).toBeVisible();
  }

  async clickViewUsers() {
    await this.viewUsersButton.click();
    await expect(this.userTableContainer).toBeVisible();
    await expect(this.userTableBody.locator('tr').first()).toBeVisible();
  }

  async clickViewStats() {
    await this.viewStatsButton.click();
    await expect(this.statsContainer).toBeVisible();
  }

  async getUserTableRows(): Promise<string[][]> {
    const rows = await this.userTableBody.locator('tr').all();
    const data: string[][] = [];
    for (const row of rows) {
      const cells = await row.locator('td').all();
      const rowData: string[] = [];
      for (const cell of cells) {
        rowData.push(await cell.textContent() || '');
      }
      data.push(rowData);
    }
    return data;
  }

  async getStatsContent(): Promise<string> {
    return await this.statsContainer.textContent() || '';
  }
}