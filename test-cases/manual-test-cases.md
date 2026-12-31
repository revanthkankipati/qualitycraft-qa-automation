# QualityCraft - Manual Test Case Documentation

**Project:** QualityCraft QA & Test Automation Portfolio  
**Module:** Authentication & User Management  
**Version:** 1.0  
**Date:** 2026-12-31  
**Prepared by:** Kankipati Revanth  
**Environment:** Windows 11, Chrome 120+, Node.js 20+

---

## Test Case Categories

| Category | Count | Test Case IDs |
|----------|-------|---------------|
| A. Positive Testing | 4 | TC-01 to TC-04 |
| B. Negative Testing | 5 | TC-05 to TC-09 |
| C. Boundary Testing | 3 | TC-10 to TC-12 |
| D. Security Testing | 3 | TC-13 to TC-15 |
| E. Session Testing | 3 | TC-16 to TC-18 |
| F. Role-Based Testing | 4 | TC-19 to TC-22 |
| **Total** | **22** | |

---

## A. Positive Testing

### TC-01: Valid Login - Admin User
| Field | Details |
|-------|---------|
| **Test Case ID** | TC-01 |
| **Test Scenario** | Verify successful login with valid admin credentials |
| **Preconditions** | 1. Application is running on http://localhost:3000<br>2. Admin user exists in database (admin@qualitycraft.demo / Admin@123)<br>3. No active session exists |
| **Test Steps** | 1. Navigate to login page<br>2. Enter email: `admin@qualitycraft.demo`<br>3. Enter password: `Admin@123`<br>4. Click "Sign In" button |
| **Test Data** | Email: admin@qualitycraft.demo<br>Password: Admin@123 |
| **Expected Result** | 1. User is redirected to dashboard<br>2. Header displays "Admin User"<br>3. Admin navigation link is visible<br>4. Dashboard shows admin statistics<br>5. Session cookie is set |
| **Actual Result** | [To be filled during execution] |
| **Pass/Fail Status** | [To be filled during execution] |

### TC-02: Valid Login - Regular User
| Field | Details |
|-------|---------|
| **Test Case ID** | TC-02 |
| **Test Scenario** | Verify successful login with valid regular user credentials |
| **Preconditions** | 1. Application is running<br>2. Regular user exists (user@qualitycraft.demo / User@123)<br>3. No active session exists |
| **Test Steps** | 1. Navigate to login page<br>2. Enter email: `user@qualitycraft.demo`<br>3. Enter password: `User@123`<br>4. Click "Sign In" button |
| **Test Data** | Email: user@qualitycraft.demo<br>Password: User@123 |
| **Expected Result** | 1. User is redirected to dashboard<br>2. Header displays "Regular User"<br>3. Admin navigation link is NOT visible<br>4. Dashboard shows user statistics<br>5. Session cookie is set |
| **Actual Result** | [To be filled during execution] |
| **Pass/Fail Status** | [To be filled during execution] |

### TC-03: Password Visibility Toggle
| Field | Details |
|-------|---------|
| **Test Case ID** | TC-03 |
| **Test Scenario** | Verify password visibility toggle functionality |
| **Preconditions** | 1. Login page is loaded<br>2. Password field contains text |
| **Test Steps** | 1. Enter password in password field<br>2. Click eye icon to show password<br>3. Verify password text is visible<br>4. Click eye icon again to hide password<br>5. Verify password is masked |
| **Test Data** | Password: Test@123 |
| **Expected Result** | 1. Password toggles between visible and masked<br>2. Eye icon changes to eye-off icon when visible<br>3. Input type changes between "password" and "text" |
| **Actual Result** | [To be filled during execution] |
| **Pass/Fail Status** | [To be filled during execution] |

### TC-04: Remember Me Checkbox
| Field | Details |
|-------|---------|
| **Test Case ID** | TC-04 |
| **Test Scenario** | Verify "Remember me" checkbox functionality |
| **Preconditions** | 1. Login page is loaded<br>2. Valid credentials available |
| **Test Steps** | 1. Enter valid credentials<br>2. Check "Remember me" checkbox<br>3. Click "Sign In"<br>4. Close browser completely<br>5. Reopen browser and navigate to app |
| **Test Data** | Email: admin@qualitycraft.demo<br>Password: Admin@123<br>Remember me: Checked |
| **Expected Result** | 1. Login succeeds<br>2. Session persists after browser restart (24-hour cookie) |
| **Actual Result** | [To be filled during execution] |
| **Pass/Fail Status** | [To be filled during execution] |

---

## B. Negative Testing

### TC-05: Invalid Password
| Field | Details |
|-------|---------|
| **Test Case ID** | TC-05 |
| **Test Scenario** | Verify login fails with incorrect password |
| **Preconditions** | 1. Application is running<br>2. Valid user exists |
| **Test Steps** | 1. Navigate to login page<br>2. Enter email: `admin@qualitycraft.demo`<br>3. Enter password: `WrongPassword123`<br>4. Click "Sign In" |
| **Test Data** | Email: admin@qualitycraft.demo<br>Password: WrongPassword123 |
| **Expected Result** | 1. Error message: "Invalid credentials"<br>2. User remains on login page<br>3. No session cookie set<br>4. Failed attempt counter increments |
| **Actual Result** | [To be filled during execution] |
| **Pass/Fail Status** | [To be filled during execution] |

### TC-06: Invalid Email Format
| Field | Details |
|-------|---------|
| **Test Case ID** | TC-06 |
| **Test Scenario** | Verify validation rejects malformed email addresses |
| **Preconditions** | 1. Login page is loaded |
| **Test Steps** | 1. Enter email: `invalid-email`<br>2. Enter any password<br>3. Click "Sign In" |
| **Test Data** | Email: invalid-email<br>Password: Test@123 |
| **Expected Result** | 1. Error message: "Invalid email format" or "Please enter a valid email address"<br>2. Email field shows error state<br>3. Form does not submit |
| **Actual Result** | [To be filled during execution] |
| **Pass/Fail Status** | [To be filled during execution] |

### TC-07: Empty Email Field
| Field | Details |
|-------|---------|
| **Test Case ID** | TC-07 |
| **Test Scenario** | Verify validation prevents login with empty email |
| **Preconditions** | 1. Login page is loaded |
| **Test Steps** | 1. Leave email field empty<br>2. Enter password: `Admin@123`<br>3. Click "Sign In" |
| **Test Data** | Email: (empty)<br>Password: Admin@123 |
| **Expected Result** | 1. Error message: "Email is required"<br>2. Email field shows error state<br>3. Form does not submit |
| **Actual Result** | [To be filled during execution] |
| **Pass/Fail Status** | [To be filled during execution] |

### TC-08: Empty Password Field
| Field | Details |
|-------|---------|
| **Test Case ID** | TC-08 |
| **Test Scenario** | Verify validation prevents login with empty password |
| **Preconditions** | 1. Login page is loaded |
| **Test Steps** | 1. Enter email: `admin@qualitycraft.demo`<br>2. Leave password field empty<br>3. Click "Sign In" |
| **Test Data** | Email: admin@qualitycraft.demo<br>Password: (empty) |
| **Expected Result** | 1. Error message: "Password is required"<br>2. Password field shows error state<br>3. Form does not submit |
| **Actual Result** | [To be filled during execution] |
| **Pass/Fail Status** | [To be filled during execution] |

### TC-09: Both Fields Empty
| Field | Details |
|-------|---------|
| **Test Case ID** | TC-09 |
| **Test Scenario** | Verify validation prevents login with both fields empty |
| **Preconditions** | 1. Login page is loaded |
| **Test Steps** | 1. Leave both email and password fields empty<br>2. Click "Sign In" |
| **Test Data** | Email: (empty)<br>Password: (empty) |
| **Expected Result** | 1. Error messages for both fields<br>3. Both fields show error state<br>4. Form does not submit |
| **Actual Result** | [To be filled during execution] |
| **Pass/Fail Status** | [To be filled during execution] |

---

## C. Boundary Testing

### TC-10: Incorrect Credentials - Non-existent User
| Field | Details |
|-------|---------|
| **Test Case ID** | TC-10 |
| **Test Scenario** | Verify login fails for non-existent user |
| **Preconditions** | 1. Application is running<br>2. User does not exist in database |
| **Test Steps** | 1. Navigate to login page<br>2. Enter email: `nonexistent@qualitycraft.demo`<br>3. Enter password: `AnyPassword123`<br>4. Click "Sign In" |
| **Test Data** | Email: nonexistent@qualitycraft.demo<br>Password: AnyPassword123 |
| **Expected Result** | 1. Error message: "Invalid credentials"<br>2. No user enumeration (same error as wrong password)<br>3. Failed attempt not tracked for non-existent user |
| **Actual Result** | [To be filled during execution] |
| **Pass/Fail Status** | [To be filled during execution] |

### TC-11: Maximum Length Email Input
| Field | Details |
|-------|---------|
| **Test Case ID** | TC-11 |
| **Test Scenario** | Verify handling of maximum length email input (254 chars per RFC) |
| **Preconditions** | 1. Login page is loaded |
| **Test Steps** | 1. Enter 254-character valid email format<br>2. Enter valid password<br>3. Click "Sign In" |
| **Test Data** | Email: a@b.c (extended to 254 chars with valid format)<br>Password: Test@123 |
| **Expected Result** | 1. Input accepts 254 characters<br>2. Validation passes for valid format<br>3. Login attempted (will fail as user doesn't exist) |
| **Actual Result** | [To be filled during execution] |
| **Pass/Fail Status** | [To be filled during execution] |

### TC-12: Special Characters in Password
| Field | Details |
|-------|---------|
| **Test Case ID** | TC-12 |
| **Test Scenario** | Verify password field accepts special characters |
| **Preconditions** | 1. Login page is loaded<br>2. User with special char password exists (would need setup) |
| **Test Steps** | 1. Enter valid email<br>2. Enter password with special chars: `P@ssw0rd!#$%^&*()`<br>3. Click "Sign In" |
| **Test Data** | Email: admin@qualitycraft.demo<br>Password: P@ssw0rd!#$%^&*() |
| **Expected Result** | 1. Password field accepts all special characters<br>2. No client-side validation errors for special chars<br>3. Login attempted with provided credentials |
| **Actual Result** | [To be filled during execution] |
| **Pass/Fail Status** | [To be filled during execution] |

---

## D. Security Testing

### TC-13: SQL Injection Attempt in Email Field
| Field | Details |
|-------|---------|
| **Test Case ID** | TC-13 |
| **Test Scenario** | Verify SQL injection attempts are prevented |
| **Preconditions** | 1. Login page is loaded |
| **Test Steps** | 1. Enter email: `admin@qualitycraft.demo' OR '1'='1`<br>2. Enter any password<br>3. Click "Sign In"<br>4. Check database for unauthorized access |
| **Test Data** | Email: admin@qualitycraft.demo' OR '1'='1<br>Password: anything |
| **Expected Result** | 1. Login fails with "Invalid credentials"<br>2. No SQL execution occurs<br>3. Parameterized queries prevent injection<br>4. Audit log records failed attempt |
| **Actual Result** | [To be filled during execution] |
| **Pass/Fail Status** | [To be filled during execution] |

### TC-14: SQL Injection Attempt in Password Field
| Field | Details |
|-------|---------|
| **Test Case ID** | TC-14 |
| **Test Scenario** | Verify SQL injection in password field is prevented |
| **Preconditions** | 1. Login page is loaded |
| **Test Steps** | 1. Enter valid email: `admin@qualitycraft.demo`<br>2. Enter password: `' OR '1'='1`<br>3. Click "Sign In" |
| **Test Data** | Email: admin@qualitycraft.demo<br>Password: ' OR '1'='1 |
| **Expected Result** | 1. Login fails with "Invalid credentials"<br>2. Bcrypt comparison fails safely<br>3. No SQL injection possible |
| **Actual Result** | [To be filled during execution] |
| **Pass/Fail Status** | [To be filled during execution] |

### TC-15: Multiple Failed Login Attempts - Account Lockout
| Field | Details |
|-------|---------|
| **Test Case ID** | TC-15 |
| **Test Scenario** | Verify account lockout after 5 failed attempts |
| **Preconditions** | 1. Application is running<br>2. Dedicated test user `locktest@qualitycraft.demo` exists with clean failed attempts (do not use admin, to avoid locking the admin account) |
| **Test Steps** | 1. Attempt login with wrong password 4 times<br>2. On 5th wrong attempt, verify lockout<br>3. Attempt login with correct password during lockout<br>4. Wait 15 minutes or reset `locked_until` in DB<br>5. Retry with correct credentials |
| **Test Data** | Email: locktest@qualitycraft.demo<br>Password: WrongPass (x4, then 5th wrong), then Lock@123 |
| **Expected Result** | 1. First 4 attempts: "Invalid credentials"<br>2. 5th wrong attempt triggers lockout and returns 423 "Account locked due to multiple failed attempts"<br>3. Correct credentials also rejected during lockout<br>4. Lock releases after 15 minutes / reset |
| **Actual Result** | [To be filled during execution] |
| **Pass/Fail Status** | [To be filled during execution] |

---

## E. Session Testing

### TC-16: Session Expiration
| Field | Details |
|-------|---------|
| **Test Case ID** | TC-16 |
| **Test Scenario** | Verify session expires after 24 hours |
| **Preconditions** | 1. User is logged in<br>2. Session exists in database |
| **Test Steps** | 1. Login as admin<br>2. Manually set session expires_at to past in database<br>3. Refresh dashboard page<br>4. Attempt to access protected API |
| **Test Data** | Session ID from login<br>Modified expires_at: past date |
| **Expected Result** | 1. Dashboard redirects to login<br>2. API returns 401 "Invalid or expired session"<br>3. Session cleaned up from database |
| **Actual Result** | [To be filled during execution] |
| **Pass/Fail Status** | [To be filled during execution] |

### TC-17: Unauthorized Dashboard Access
| Field | Details |
|-------|---------|
| **Test Case ID** | TC-17 |
| **Test Scenario** | Verify unauthenticated users cannot access dashboard |
| **Preconditions** | 1. No active session<br>2. Application is running |
| **Test Steps** | 1. Navigate directly to `/dashboard` (or `/api/dashboard`)<br>2. Observe behavior |
| **Test Data** | No session cookie |
| **Expected Result** | 1. Redirect to login page (UI) or 401 JSON response (API)<br>2. No dashboard content displayed |
| **Actual Result** | [To be filled during execution] |
| **Pass/Fail Status** | [To be filled during execution] |

### TC-18: Logout Destroys Session
| Field | Details |
|-------|---------|
| **Test Case ID** | TC-18 |
| **Test Scenario** | Verify logout properly destroys session |
| **Preconditions** | 1. User is logged in<br>2. Active session exists |
| **Test Steps** | 1. Login as any user<br>2. Click "Logout" button<br>3. Attempt to access dashboard<br>4. Check database for session |
| **Test Data** | Active session |
| **Expected Result** | 1. Redirect to login page<br>2. Session cookie cleared<br>3. Session deleted from database<br>4. Audit log records logout |
| **Actual Result** | [To be filled during execution] |
| **Pass/Fail Status** | [To be filled during execution] |

---

## F. Role-Based Testing

### TC-19: Admin Access to User Management
| Field | Details |
|-------|---------|
| **Test Case ID** | TC-19 |
| **Test Scenario** | Verify admin can access user list API |
| **Preconditions** | 1. Logged in as admin |
| **Test Steps** | 1. Login as admin<br>2. Call GET `/api/users`<br>3. Verify response |
| **Test Data** | Admin session |
| **Expected Result** | 1. Returns 200 OK<br>2. Response includes all users<br>3. Data includes: id, email, role, full_name, created_at, last_login |
| **Actual Result** | [To be filled during execution] |
| **Pass/Fail Status** | [To be filled during execution] |

### TC-20: Regular User Denied Admin API
| Field | Details |
|-------|---------|
| **Test Case ID** | TC-20 |
| **Test Scenario** | Verify regular user cannot access admin-only endpoints |
| **Preconditions** | 1. Logged in as regular user |
| **Test Steps** | 1. Login as regular user<br>2. Call GET `/api/users`<br>3. Call GET `/api/admin/stats` |
| **Test Data** | Regular user session |
| **Expected Result** | 1. Both calls return 403 Forbidden<br>2. Error: "Insufficient permissions"<br>3. No user data exposed |
| **Actual Result** | [To be filled during execution] |
| **Pass/Fail Status** | [To be filled during execution] |

### TC-21: User Can Only Access Own Profile
| Field | Details |
|-------|---------|
| **Test Case ID** | TC-21 |
| **Test Scenario** | Verify users can only access their own profile via API |
| **Preconditions** | 1. Two users exist (admin and regular)<br>2. Logged in as regular user |
| **Test Steps** | 1. Login as regular user<br>2. Call GET `/api/users/{own_id}`<br>3. Call GET `/api/users/{admin_id}` |
| **Test Data** | Regular user session, both user IDs |
| **Expected Result** | 1. Own profile: 200 OK with user data<br>2. Admin profile: 403 Forbidden<br>3. Error: "Access denied" |
| **Actual Result** | [To be filled during execution] |
| **Pass/Fail Status** | [To be filled during execution] |

### TC-22: Admin Can Access Any User Profile
| Field | Details |
|-------|---------|
| **Test Case ID** | TC-22 |
| **Test Scenario** | Verify admin can access any user profile |
| **Preconditions** | 1. Multiple users exist<br>2. Logged in as admin |
| **Test Steps** | 1. Login as admin<br>2. Call GET `/api/users/{regular_user_id}`<br>3. Call GET `/api/users/{admin_id}` |
| **Test Data** | Admin session, both user IDs |
| **Expected Result** | 1. Both calls return 200 OK<br>2. Correct user data returned for each<br>3. No access restrictions for admin |
| **Actual Result** | [To be filled during execution] |
| **Pass/Fail Status** | [To be filled during execution] |

---

## Test Execution Summary

| Category | Total | Passed | Failed | Blocked | Not Run |
|----------|-------|--------|--------|---------|---------|
| Positive Testing | 4 | - | - | - | 4 |
| Negative Testing | 5 | - | - | - | 5 |
| Boundary Testing | 3 | - | - | - | 3 |
| Security Testing | 3 | - | - | - | 3 |
| Session Testing | 3 | - | - | - | 3 |
| Role-Based Testing | 4 | - | - | - | 4 |
| **Grand Total** | **22** | **0** | **0** | **0** | **22** |

---

## Notes

1. **Test Data**: All test data uses demo credentials only. No real personal or legal data.
2. **Environment**: Tests should be executed against local development instance.
3. **Database State**: Reset database between test runs for consistent results.
4. **Automation**: These manual test cases are the basis for Playwright automated tests.
5. **Traceability**: Each test case maps to requirements and automated test scripts.

---

## Actual Execution Record (Automated Verification)

These test cases were used as the design basis for the Playwright automation. They were executed as automated scripts on **2026-12-31** (Windows 11, Node.js v24.14.0, Playwright 1.66.1, Chromium):

| TC IDs | Automated Spec | Result |
|--------|----------------|--------|
| TC-01 – TC-04 | `tests/ui/login.spec.ts` | 4/4 Passed |
| TC-05 – TC-09 | `tests/ui/input-validation.spec.ts` | 5/5 Passed |
| TC-10, TC-16, TC-17, TC-18 | `tests/ui/authentication.spec.ts` | 4/4 Passed |
| TC-19 – TC-22 | `tests/ui/role-based.spec.ts` | 4/4 Passed |
| TC-13 – TC-15 | `tests/ui/negative-scenarios.spec.ts` | 5/5 Passed (incl. XSS & context isolation) |
| TC-16, TC-18 | `tests/ui/session-handling.spec.ts` | 4/4 Passed (incl. reload persistence & cookie attributes) |
| API equivalents | `tests/api/api-auth.spec.ts` | 22/22 Passed |

**Total automated tests: 48 passed, 0 failed** (`npx playwright test`, 36.6s).

Changes made to the doc's TC-15 data during implementation: a dedicated seeded user `locktest@qualitycraft.demo` is used (and `failtest@qualitycraft.demo` for failure-only tests) so negative tests do not lock the admin account. These test users exist only in the demo database.

Note: the Pass/Fail columns inside the individual TC tables above are for **manual execution**; they remain `[To be filled during execution]` because the verification was performed via the automated suite, whose results are recorded in this section. Manual execution of these cases is still a valid follow-up exercise.

---

**Document Control**  
- Version 1.0: Initial release  
- Next Review: After automated test implementation