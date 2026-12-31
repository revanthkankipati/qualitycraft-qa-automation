class AuthApp {
  constructor() {
    this.baseUrl = '/api';
    this.sessionId = null;
    this.user = null;
    this.init();
  }

  async init() {
    this.bindEvents();
    await this.checkAuthStatus();
  }

  bindEvents() {
    const loginForm = document.getElementById('loginForm');
    if (loginForm) {
      loginForm.addEventListener('submit', (e) => this.handleLogin(e));
    }

    const togglePassword = document.getElementById('togglePassword');
    if (togglePassword) {
      togglePassword.addEventListener('click', () => this.togglePasswordVisibility());
    }

    const logoutBtn = document.getElementById('logoutBtn');
    if (logoutBtn) {
      logoutBtn.addEventListener('click', () => this.handleLogout());
    }

    const viewUsersBtn = document.getElementById('viewUsersBtn');
    if (viewUsersBtn) {
      viewUsersBtn.addEventListener('click', () => this.loadUsers());
    }

    const viewStatsBtn = document.getElementById('viewStatsBtn');
    if (viewStatsBtn) {
      viewStatsBtn.addEventListener('click', () => this.loadAdminStats());
    }

    const emailInput = document.getElementById('email');
    const passwordInput = document.getElementById('password');
    if (emailInput) {
      emailInput.addEventListener('input', () => this.clearFieldError('email'));
    }
    if (passwordInput) {
      passwordInput.addEventListener('input', () => this.clearFieldError('password'));
    }
  }

  async checkAuthStatus() {
    try {
      const response = await fetch(`${this.baseUrl}/auth/me`, {
        credentials: 'include'
      });
      if (response.ok) {
        const data = await response.json();
        this.user = data.user;
        await this.showDashboard();
        return;
      }
    } catch (error) {
      console.error('Auth check failed:', error);
    }
    this.showLogin();
  }

  async handleLogin(event) {
    event.preventDefault();
    this.clearErrors();

    const email = document.getElementById('email').value.trim();
    const password = document.getElementById('password').value;
    const loginBtn = document.getElementById('loginBtn');

    if (!this.validateLoginForm(email, password)) {
      return;
    }

    this.setLoading(loginBtn, true);

    try {
      const response = await fetch(`${this.baseUrl}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
        credentials: 'include'
      });

      const data = await response.json();

      if (response.ok) {
        this.sessionId = data.sessionId;
        this.user = data.user;
        this.setCookie('sessionId', data.sessionId, 1);
        await this.showDashboard();
      } else {
        this.showError(data.error || 'Login failed');
        this.handleLoginError(data.code);
      }
    } catch (error) {
      console.error('Login error:', error);
      this.showError('Network error. Please try again.');
    } finally {
      this.setLoading(loginBtn, false);
    }
  }

  validateLoginForm(email, password) {
    let isValid = true;

    if (!email) {
      this.showFieldError('email', 'Email is required');
      isValid = false;
    } else if (!this.isValidEmail(email)) {
      this.showFieldError('email', 'Please enter a valid email address');
      isValid = false;
    }

    if (!password) {
      this.showFieldError('password', 'Password is required');
      isValid = false;
    }

    return isValid;
  }

  isValidEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }

  handleLoginError(code) {
    switch (code) {
      case 'INVALID_EMAIL_FORMAT':
        this.showFieldError('email', 'Please enter a valid email address');
        break;
      case 'INVALID_CREDENTIALS':
        this.showFieldError('password', 'Invalid email or password');
        break;
      case 'ACCOUNT_LOCKED':
        this.showError('Account temporarily locked due to multiple failed attempts. Please try again in 15 minutes.');
        break;
      case 'MISSING_CREDENTIALS':
        this.showError('Please enter both email and password');
        break;
    }
  }

  async handleLogout() {
    try {
      await fetch(`${this.baseUrl}/auth/logout`, {
        method: 'POST',
        headers: { 'x-session-id': this.sessionId },
        credentials: 'include'
      });
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      this.sessionId = null;
      this.user = null;
      this.deleteCookie('sessionId');
      this.showLogin();
    }
  }

  async showDashboard() {
    if (window.location.pathname !== '/dashboard') {
      window.history.pushState({}, '', '/dashboard');
    }
    document.getElementById('loginPage').classList.remove('active');
    document.getElementById('loginPage').style.display = 'none';
    document.getElementById('header').style.display = 'block';
    document.getElementById('dashboardPage').style.display = 'block';
    document.getElementById('dashboardPage').classList.add('active');

    document.getElementById('userName').textContent = this.user.fullName;
    document.getElementById('welcomeMessage').textContent = `Welcome back, ${this.user.fullName}`;

    if (this.user.role === 'admin') {
      document.getElementById('navAdmin').style.display = 'block';
      document.getElementById('adminSection').style.display = 'block';
    } else {
      document.getElementById('navAdmin').style.display = 'none';
      document.getElementById('adminSection').style.display = 'none';
    }

    await this.loadDashboardData();
  }

  showLogin() {
    if (window.location.pathname !== '/') {
      window.history.replaceState({}, '', '/');
    }
    document.getElementById('dashboardPage').classList.remove('active');
    document.getElementById('dashboardPage').style.display = 'none';
    document.getElementById('header').style.display = 'none';
    document.getElementById('loginPage').style.display = 'flex';
    document.getElementById('loginPage').classList.add('active');

    document.getElementById('loginForm').reset();
    this.clearErrors();
  }

  async loadDashboardData() {
    try {
      const response = await fetch(`${this.baseUrl}/dashboard`, {
        headers: { 'x-session-id': this.sessionId },
        credentials: 'include'
      });

      if (response.ok) {
        const data = await response.json();
        this.renderDashboard(data);
      }
    } catch (error) {
      console.error('Failed to load dashboard:', error);
    }
  }

  renderDashboard(data) {
    document.getElementById('statTotalUsers').textContent = data.stats.totalUsers;
    document.getElementById('statAdmins').textContent = data.stats.adminCount;
    document.getElementById('statUsers').textContent = data.stats.userCount;

    const activityList = document.getElementById('activityList');
    if (data.recentActivity && data.recentActivity.length > 0) {
      activityList.innerHTML = data.recentActivity.map(activity => `
        <div class="activity-item">
          <div class="activity-icon success">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/>
              <polyline points="22 4 12 14.01 9 11.01"/>
            </svg>
          </div>
          <div class="activity-content">
            <span class="activity-title">${this.escapeHtml(activity.action)}</span>
            <span class="activity-time">${this.formatDate(activity.timestamp)}</span>
          </div>
          <span class="activity-status success">${this.escapeHtml(activity.status)}</span>
        </div>
      `).join('');
    }
  }

  async loadUsers() {
    const container = document.getElementById('userTableContainer');
    const statsContainer = document.getElementById('statsContainer');
    const btn = document.getElementById('viewUsersBtn');

    statsContainer.classList.add('hidden');
    container.classList.remove('hidden');
    btn.textContent = 'Loading...';
    btn.disabled = true;

    try {
      const response = await fetch(`${this.baseUrl}/users`, {
        headers: { 'x-session-id': this.sessionId },
        credentials: 'include'
      });

      if (response.ok) {
        const data = await response.json();
        this.renderUserTable(data.users);
      }
    } catch (error) {
      console.error('Failed to load users:', error);
    } finally {
      btn.textContent = 'View All Users';
      btn.disabled = false;
    }
  }

  renderUserTable(users) {
    const tbody = document.getElementById('userTableBody');
    tbody.innerHTML = users.map(user => `
      <tr>
        <td>${this.escapeHtml(user.full_name)}</td>
        <td>${this.escapeHtml(user.email)}</td>
        <td><span class="role-badge ${user.role}">${user.role}</span></td>
        <td>${this.formatDate(user.created_at)}</td>
        <td>${user.last_login ? this.formatDate(user.last_login) : 'Never'}</td>
        <td>${user.failed_login_attempts}</td>
      </tr>
    `).join('');
  }

  async loadAdminStats() {
    const container = document.getElementById('userTableContainer');
    const statsContainer = document.getElementById('statsContainer');
    const btn = document.getElementById('viewStatsBtn');

    container.classList.add('hidden');
    statsContainer.classList.remove('hidden');
    btn.textContent = 'Loading...';
    btn.disabled = true;

    try {
      const response = await fetch(`${this.baseUrl}/admin/stats`, {
        headers: { 'x-session-id': this.sessionId },
        credentials: 'include'
      });

      if (response.ok) {
        const data = await response.json();
        this.renderAdminStats(data);
      }
    } catch (error) {
      console.error('Failed to load admin stats:', error);
    } finally {
      btn.textContent = 'System Statistics';
      btn.disabled = false;
    }
  }

  renderAdminStats(data) {
    const container = document.getElementById('statsContainer');
    container.innerHTML = `
      <div class="stats-grid">
        <div class="stat-card">
          <div class="stat-icon">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/>
              <circle cx="9" cy="7" r="4"/>
            </svg>
          </div>
          <div class="stat-info">
            <span class="stat-value">${data.totalUsers}</span>
            <span class="stat-label">Total Users</span>
          </div>
        </div>
        <div class="stat-card">
          <div class="stat-icon admin">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
            </svg>
          </div>
          <div class="stat-info">
            <span class="stat-value">${data.adminUsers}</span>
            <span class="stat-label">Administrators</span>
          </div>
        </div>
        <div class="stat-card">
          <div class="stat-icon user">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/>
              <circle cx="12" cy="7" r="4"/>
            </svg>
          </div>
          <div class="stat-info">
            <span class="stat-value">${data.regularUsers}</span>
            <span class="stat-label">Regular Users</span>
          </div>
        </div>
      </div>
      <div class="dashboard-section">
        <h2>Recent Logins</h2>
        <div class="activity-list">
          ${data.recentLogins.map(user => `
            <div class="activity-item">
              <div class="activity-icon success">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/>
                  <polyline points="22 4 12 14.01 9 11.01"/>
                </svg>
              </div>
              <div class="activity-content">
                <span class="activity-title">${this.escapeHtml(user.full_name)} (${this.escapeHtml(user.email)})</span>
                <span class="activity-time">Last login: ${user.last_login ? this.formatDate(user.last_login) : 'Never'}</span>
              </div>
              <span class="activity-status success">${this.escapeHtml(user.role)}</span>
            </div>
          `).join('')}
        </div>
      </div>
    `;
  }

  togglePasswordVisibility() {
    const passwordInput = document.getElementById('password');
    const toggleBtn = document.getElementById('togglePassword');
    const eyeIcon = toggleBtn.querySelector('.icon-eye');
    const eyeOffIcon = toggleBtn.querySelector('.icon-eye-off');

    if (passwordInput.type === 'password') {
      passwordInput.type = 'text';
      eyeIcon.classList.add('hidden');
      eyeOffIcon.classList.remove('hidden');
    } else {
      passwordInput.type = 'password';
      eyeIcon.classList.remove('hidden');
      eyeOffIcon.classList.add('hidden');
    }
  }

  showError(message) {
    const alert = document.getElementById('loginAlert');
    alert.textContent = message;
    alert.classList.remove('hidden');
    document.getElementById('successAlert').classList.add('hidden');
  }

  showSuccess(message) {
    const alert = document.getElementById('successAlert');
    alert.textContent = message;
    alert.classList.remove('hidden');
    document.getElementById('loginAlert').classList.add('hidden');
  }

  clearErrors() {
    document.getElementById('loginAlert').classList.add('hidden');
    document.getElementById('successAlert').classList.add('hidden');
    this.clearFieldError('email');
    this.clearFieldError('password');
  }

  showFieldError(field, message) {
    const input = document.getElementById(field);
    const errorEl = document.getElementById(`${field}Error`);
    if (input) input.classList.add('error');
    if (errorEl) errorEl.textContent = message;
  }

  clearFieldError(field) {
    const input = document.getElementById(field);
    const errorEl = document.getElementById(`${field}Error`);
    if (input) input.classList.remove('error');
    if (errorEl) errorEl.textContent = '';
  }

  setLoading(button, loading) {
    if (loading) {
      button.classList.add('loading');
      button.disabled = true;
    } else {
      button.classList.remove('loading');
      button.disabled = false;
    }
  }

  getCookie(name) {
    const value = `; ${document.cookie}`;
    const parts = value.split(`; ${name}=`);
    if (parts.length === 2) return parts.pop().split(';').shift();
    return null;
  }

  setCookie(name, value, days) {
    const expires = new Date(Date.now() + days * 864e5).toUTCString();
    document.cookie = `${name}=${value}; expires=${expires}; path=/; SameSite=Lax`;
  }

  deleteCookie(name) {
    document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/`;
  }

  escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  }

  formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  }
}

document.addEventListener('DOMContentLoaded', () => {
  window.authApp = new AuthApp();
});