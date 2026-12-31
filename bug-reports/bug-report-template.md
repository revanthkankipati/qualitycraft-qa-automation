# QualityCraft - Bug Report Template

## Bug Report Template

| Field | Description |
|-------|-------------|
| **Bug ID** | QC-BUG-YYYYMMDD-XXX (e.g., QC-BUG-20261231-001) |
| **Title** | Concise summary of the issue (max 80 chars) |
| **Environment** | OS, Browser, Version, Device, Network |
| **Severity** | Critical / High / Medium / Low |
| **Priority** | P0 (Immediate) / P1 (High) / P2 (Medium) / P3 (Low) |
| **Component** | Module/Feature affected (e.g., Auth, Dashboard, API) |
| **Preconditions** | Steps/data required before reproducing |
| **Steps to Reproduce** | Numbered steps to reproduce the bug |
| **Expected Result** | What should happen |
| **Actual Result** | What actually happens |
| **Evidence** | Screenshots, videos, logs, network traces |
| **Status** | New / In Progress / Fixed / Verified / Closed / Rejected |
| **Assigned To** | Developer/QA responsible |
| **Reported By** | Name of reporter |
| **Reported Date** | YYYY-MM-DD |
| **Fixed Date** | YYYY-MM-DD (when resolved) |
| **Verified Date** | YYYY-MM-DD (when verified) |
| **Root Cause** | Analysis of why the bug occurred |
| **Fix Description** | How the bug was fixed |

---

## Severity Definitions

| Severity | Definition | Examples |
|----------|------------|----------|
| **Critical** | System crash, data loss, security breach, complete feature failure | Login completely broken, SQL injection, data corruption |
| **High** | Major feature broken, workaround exists but difficult | Role-based access bypassed, session not expiring |
| **Medium** | Minor feature issue, cosmetic issues affecting usability | Misaligned UI, incorrect error message, slow performance |
| **Low** | Cosmetic, enhancement, documentation issues | Typos, color inconsistency, missing tooltip |

---

## Priority Definitions

| Priority | Definition | SLA |
|----------|------------|-----|
| **P0** | Must fix immediately, blocks release | < 4 hours |
| **P1** | Must fix before next release | < 24 hours |
| **P2** | Should fix in current sprint | < 1 week |
| **P3** | Nice to fix, backlog candidate | Next sprint |

---

## Bug Report Examples

The following are **ILLUSTRATIVE EXAMPLES** created for portfolio demonstration purposes. They represent common QA scenarios but were not necessarily found during actual test execution.

---

### Example Bug 1: QC-BUG-20261231-001 (ILLUSTRATIVE)

| Field | Value |
|-------|-------|
| **Bug ID** | QC-BUG-20261231-001 |
| **Title** | Password visibility toggle doesn't update aria-label attribute |
| **Environment** | Windows 11, Chrome 120.0.6099.129, Desktop |
| **Severity** | Low |
| **Priority** | P3 |
| **Component** | Frontend - Login Form |
| **Preconditions** | 1. Navigate to http://localhost:3000<br>2. Login page is loaded |
| **Steps to Reproduce** | 1. Enter text in password field<br>2. Click eye icon to show password<br>3. Inspect toggle button aria-label attribute<br>4. Click eye icon to hide password<br>5. Inspect aria-label again |
| **Expected Result** | aria-label changes from "Show password" to "Hide password" and vice versa |
| **Actual Result** | aria-label remains static at "Toggle password visibility" |
| **Evidence** | Screenshot: `screenshots/bug-001-aria-label.png`<br>DevTools inspection showing static aria-label |
| **Status** | New |
| **Assigned To** | Frontend Developer |
| **Reported By** | Kankipati Revanth |
| **Reported Date** | 2026-12-31 |
| **Root Cause** | Missing aria-label update in togglePasswordVisibility() function in app.js |
| **Fix Description** | Update aria-label dynamically based on password input type |

---

### Example Bug 2: QC-BUG-20261231-002 (ILLUSTRATIVE)

| Field | Value |
|-------|-------|
| **Bug ID** | QC-BUG-20261231-002 |
| **Title** | Account lockout message reveals account existence |
| **Environment** | Windows 11, Chrome 120.0.6099.129, Desktop |
| **Severity** | Medium |
| **Priority** | P2 |
| **Component** | Backend - Authentication API |
| **Preconditions** | 1. Application running<br>2. User admin@qualitycraft.demo exists<br>3. User nonexistent@qualitycraft.demo does not exist |
| **Steps to Reproduce** | 1. Attempt login with nonexistent@qualitycraft.demo / wrongpass 5 times<br>2. Observe error message on 5th attempt<br>3. Attempt login with admin@qualitycraft.demo / wrongpass 5 times<br>4. Observe error message on 5th attempt |
| **Expected Result** | Both accounts show identical "Account temporarily locked" message |
| **Actual Result** | Non-existent account: "Invalid credentials" (no lockout)<br>Existing account: "Account temporarily locked" (lockout triggered) |
| **Evidence** | Network tab showing different response codes/messages<br>Screenshots: `screenshots/bug-002-lockout-enumeration.png` |
| **Status** | New |
| **Assigned To** | Backend Developer |
| **Reported By** | Kankipati Revanth |
| **Reported Date** | 2026-12-31 |
| **Root Cause** | Account lockout logic only applies to existing users in database.js incrementFailedAttempts() |
| **Fix Description** | Implement consistent lockout behavior or rate limiting by IP for non-existent accounts |

---

### Example Bug 3: QC-BUG-20261231-003 (ILLUSTRATIVE)

| Field | Value |
|-------|-------|
| **Bug ID** | QC-BUG-20261231-003 |
| **Title** | Session cookie missing Secure flag in production-ready code |
| **Environment** | Windows 11, Chrome 120.0.6099.129, Desktop |
| **Severity** | Medium |
| **Priority** | P2 |
| **Component** | Backend - Session Management |
| **Preconditions** | 1. Application running on HTTPS (simulated)<br>2. User logs in successfully |
| **Steps to Reproduce** | 1. Login with valid credentials<br>2. Open DevTools Application tab<br>3. Inspect sessionId cookie<br>4. Check Secure attribute |
| **Expected Result** | Cookie has Secure=true when served over HTTPS |
| **Actual Result** | Cookie has Secure=false hardcoded in server.js |
| **Evidence** | DevTools cookie inspection<br>Code reference: app/server.js line 45 |
| **Status** | New |
| **Assigned To** | Backend Developer |
| **Reported By** | Kankipati Revanth |
| **Reported Date** | 2026-12-31 |
| **Root Cause** | Hardcoded cookie options in express-session configuration |
| **Fix Description** | Set secure: process.env.NODE_ENV === 'production' |

---

### Example Bug 4: QC-BUG-20261231-004 (ILLUSTRATIVE)

| Field | Value |
|-------|-------|
| **Bug ID** | QC-BUG-20261231-004 |
| **Title** | Dashboard statistics show stale data after user deletion |
| **Environment** | Windows 11, Chrome 120.0.6099.129, Desktop |
| **Severity** | Medium |
| **Priority** | P2 |
| **Component** | Backend - Dashboard API / Frontend - Dashboard |
| **Preconditions** | 1. Logged in as admin<br>2. Dashboard shows 3 users<br>3. Delete a user directly in database |
| **Steps to Reproduce** | 1. Login as admin, note total users count<br>2. Run SQL: DELETE FROM users WHERE email = 'user@qualitycraft.demo'<br>3. Refresh dashboard page<br>4. Observe user count |
| **Expected Result** | Dashboard updates to show 2 users |
| **Actual Result** | Dashboard still shows 3 users until server restart |
| **Evidence** | Screenshots before/after deletion<br>API response showing cached data |
| **Status** | New |
| **Assigned To** | Full Stack Developer |
| **Reported By** | Kankipati Revanth |
| **Reported Date** | 2026-12-31 |
| **Root Cause** | Dashboard stats computed at request time but frontend may cache; no cache invalidation on data change |
| **Fix Description** | Add cache-control headers or implement real-time updates via WebSocket |

---

### Example Bug 5: QC-BUG-20261231-005 (ACTUALLY FOUND DURING TESTING)

| Field | Value |
|-------|-------|
| **Bug ID** | QC-BUG-20261231-005 |
| **Title** | Login API returns 423 ACCOUNT_LOCKED for valid credentials |
| **Environment** | Windows 11, Node.js 24.14.0, Playwright 1.66.1 (Chromium), local server |
| **Severity** | Critical |
| **Priority** | P0 |
| **Component** | Backend - Authentication API |
| **Preconditions** | 1. Application running on http://localhost:3000<br>2. Seeded admin user exists with 0 failed attempts and locked_until NULL |
| **Steps to Reproduce** | 1. Send POST `/api/auth/login` with `{"email":"admin@qualitycraft.demo","password":"Admin@123"}`<br>2. Observe HTTP response<br>3. Run `SELECT failed_login_attempts, locked_until FROM users WHERE email='admin@qualitycraft.demo'` |
| **Expected Result** | HTTP 200 with sessionId and user object |
| **Actual Result** | HTTP 423 `{"error":"Account temporarily locked. Try again later.","code":"ACCOUNT_LOCKED"}` although DB shows no lock |
| **Evidence** | API test run: `Successful authentication - Admin` failed at `beforeAll` (`expect(adminLogin.ok())` false); SQL query showed `failed_login_attempts=0, locked_until=NULL` |
| **Status** | Fixed & Verified |
| **Assigned To** | Backend Developer |
| **Reported By** | Kankipati Revanth |
| **Reported Date** | 2026-12-31 |
| **Fixed Date** | 2026-12-31 |
| **Verified Date** | 2026-12-31 |
| **Root Cause** | After migrating `app/db/database.js` from synchronous `better-sqlite3` to async `sqlite3`, `if (isAccountLocked(email))` in `app/server.js` was not awaited. The function returned a Promise (always truthy), so every login took the "locked" branch. Several other DB calls also lacked `await`. |
| **Fix Description** | Converted `authenticateToken` to async and added `await` to every database call in the auth, users, dashboard and admin routes. Re-ran full suite: 48/48 passed. |

---

## Bug Lifecycle

```
NEW → IN_PROGRESS → FIXED → VERIFIED → CLOSED
  ↓                              ↑
  └──────── REJECTED ───────────┘
```

---

## Reporting Guidelines

1. **One bug per report** - Don't combine multiple issues
2. **Reproducible steps** - Must be able to reproduce consistently
3. **Clear title** - Should summarize the issue in one line
4. **Evidence required** - Screenshots, logs, or videos for UI bugs
5. **Environment details** - Always include browser, OS, version
6. **Severity vs Priority** - Severity = impact, Priority = urgency