# QualityCraft – QA & Test Automation Portfolio

> A comprehensive, recruiter-ready portfolio demonstrating practical software quality engineering skills through a realistic LegalTech-inspired demo platform.

[![CI Pipeline](https://github.com/revanthkankipati/qualitycraft-qa-automation/actions/workflows/ci.yml/badge.svg)](https://github.com/revanthkankipati/qualitycraft-qa-automation/actions/workflows/ci.yml)
[![Node.js](https://img.shields.io/badge/Node.js-18%2B-green)](https://nodejs.org/)
[![Playwright](https://img.shields.io/badge/Playwright-1.66-blue)](https://playwright.dev/)
[![SQLite](https://img.shields.io/badge/SQLite-3.x-orange)](https://sqlite.org/)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

---

## 📋 Project Overview

**QualityCraft** is a full-stack QA portfolio project that simulates a LegalTech platform with authentication, role-based access control, session management, and RESTful APIs. It serves as a practical demonstration of:

- **Manual Testing** – 22 documented test cases across 6 categories
- **UI Automation** – Playwright TypeScript test suites with Page Object Model
- **API Testing** – Postman collection with automated assertions
- **Database Validation** – SQL queries for backend verification
- **Bug Reporting** – Professional defect documentation
- **CI/CD** – GitHub Actions pipeline

> **Disclaimer**: This is a **demo portfolio project** built for educational and showcase purposes. It is not affiliated with Nyayasiddhi Legaltech or any real organization. All data is synthetic.

---

## 🏗️ Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                        QualityCraft Platform                     │
├─────────────────────────────────────────────────────────────────┤
│  Frontend (HTML/CSS/JS)          │  Backend (Node.js/Express)   │
│  ─────────────────────────       │  ──────────────────────────  │
│  • Login Page                    │  • REST API (/api/*)         │
│  • Dashboard (Role-based)        │  • Session Management        │
│  • Admin Panel                   │  • Bcrypt Password Hashing   │
│  • Responsive Design             │  • Helmet Security Headers   │
├─────────────────────────────────────────────────────────────────┤
│                        SQLite Database                           │
│  • users table (id, email, password_hash, role, full_name...)   │
│  • sessions table (id, user_id, expires_at)                     │
│  • audit_logs table (id, user_id, action, details, ip, ua...)   │
└─────────────────────────────────────────────────────────────────┘
```

---

## 🛠️ Technology Stack

| Category | Technologies |
|----------|--------------|
| **Frontend** | HTML5, CSS3 (Custom Properties), Vanilla ES6+ JavaScript |
| **Backend** | Node.js 20+, Express 4.18, Express-Session |
| **Database** | SQLite 3 (better-sqlite3 / sqlite3) |
| **UI Automation** | Playwright 1.66 with TypeScript |
| **API Testing** | Postman Collection v2.1 + JavaScript Assertions |
| **CI/CD** | GitHub Actions (Ubuntu Latest) |
| **Security** | Helmet, Bcryptjs, Parameterized Queries |
| **Development** | ESLint, TypeScript, Nodemon |

---

## ✨ Features

### Application Features
- ✅ **User Authentication** – Email/password login with validation
- ✅ **Role-Based Access** – Admin and Regular User roles
- ✅ **Protected Routes** – Dashboard and Admin endpoints require auth
- ✅ **Session Management** – 24-hour HTTP-only cookies
- ✅ **Account Lockout** – 5 failed attempts → 15-minute lockout
- ✅ **Audit Logging** – All auth events logged with IP/User-Agent
- ✅ **Password Visibility Toggle** – Show/hide password functionality
- ✅ **Responsive UI** – Mobile-friendly design

### Testing Features
- ✅ **22 Manual Test Cases** – Positive, Negative, Boundary, Security, Session, RBAC
- ✅ **6 Playwright Test Suites** – Login, Validation, Auth, RBAC, Session, Negative
- ✅ **Page Object Model** – Maintainable, reusable test architecture
- ✅ **20 Postman API Requests** – Auth, Profile, User Mgmt, Dashboard, Admin
- ✅ **Automated Assertions** – Status codes, response structure, security headers
- ✅ **20+ SQL Validation Queries** – SELECT, JOINs, Consistency, Security checks
- ✅ **5 Bug Reports** – Professional template with illustrative examples
- ✅ **CI Pipeline** – Lint, TypeCheck, API Tests, UI Tests, SQL Validation, Security Scan

---

## 🚀 Quick Start

### Prerequisites
- **Node.js 18+** (tested on v24.14.0)
- **npm 9+**
- **Git**
- **Chrome/Firefox** (for UI tests)

### Installation

```bash
# Clone the repository
git clone https://github.com/revanthkankipati/qualitycraft-qa-automation.git
cd qualitycraft-qa-automation

# Install dependencies
npm install

# Install Playwright browsers
npm run install:playwright

# Initialize database
npm run db:init

# Start development server
npm run dev
```

The application will be available at **http://localhost:3000**

### Demo Credentials

| Role | Email | Password |
|------|-------|----------|
| **Admin** | `admin@qualitycraft.demo` | `Admin@123` |
| **User** | `user@qualitycraft.demo` | `User@123` |

---

## 🧪 Test Execution

### Manual Test Cases
View the complete test case document:
```bash
# Open in browser or markdown viewer
cat test-cases/manual-test-cases.md
```

### Playwright UI Automation

```bash
# Run all UI tests (headless)
npm run test:ui

# Run UI tests with browser visible
npm run test:ui:headed

# Run specific test suite
npx playwright test tests/ui/login.spec.ts

# View HTML report
npx playwright show-report playwright-report
```

**UI Test Suites:**
| Suite | File | Tests |
|-------|------|-------|
| Login Functionality | `login.spec.ts` | 4 |
| Input Validation | `input-validation.spec.ts` | 5 |
| Authentication | `authentication.spec.ts` | 4 |
| Role-Based Access | `role-based.spec.ts` | 4 |
| Session Handling | `session-handling.spec.ts` | 4 |
| Negative Scenarios | `negative-scenarios.spec.ts` | 5 |
| **UI Total** | | **26** |

**API Test Suite:**
| Suite | File | Tests |
|-------|------|-------|
| Authentication, Authorization, Dashboard, Logout | `tests/api/api-auth.spec.ts` | 22 |
| **API Total** | | **22** |

> The test suite resets the database to a clean, seeded state before each run via `tests/global-setup.ts`, and `playwright.config.ts` auto-starts the app through its `webServer` setting.

### API Testing (Postman)

1. **Import Collection**: `postman/qualitycraft-api-collection.json`
2. **Import Environment**: `postman/qualitycraft-environment.json`
3. **Select Environment**: "QualityCraft Local Environment"
4. **Run Collection**: Click "Run" → "Run Collection"

Or run via CLI with Newman:
```bash
npm install -g newman
newman run postman/qualitycraft-api-collection.json \
  -e postman/qualitycraft-environment.json \
  -r cli,html
```

### SQL Validation

```bash
# Run Node.js validation script (formatted output)
npm run db:init && node sql/run-validation.js

# Run raw SQL queries
sqlite3 app/db/qualitycraft.db < sql/validation-queries.sql
```

---

## 📊 Test Results

### Latest Execution (Local)

Executed on **2026-12-31** on Windows 11, Node.js v24.14.0, Playwright 1.66.1 (Chromium), SQLite 3.

| Category | Total | Passed | Failed | Skipped |
|----------|-------|--------|--------|---------|
| UI Automation (`tests/ui`) | 26 | 26 | 0 | 0 |
| API Tests (`tests/api`) | 22 | 22 | 0 | 0 |
| **Automated Tests Overall** | **48** | **48** | **0** | **0** |
| SQL Validation (`sql/run-validation.js`) | script | ran successfully | 0 | 0 |

Command used:
```bash
npx playwright test
```

Actual final output:
```
Running 48 tests using 1 worker
...
48 passed (36.6s)
```

> **Honesty note**: These results come from an actual local run. The SQL validation script executed successfully and printed the health summary (4 users, 1 admin, 3 regular users, 21 active sessions, 51 audit logs at that moment). Manual test cases in `test-cases/manual-test-cases.md` were used to design the automated tests; the manual execution status columns are intentionally left as "[To be filled during execution]" because they were verified through automation rather than by hand.

### Sample Test Output

```
Running 48 tests using 1 worker

[1/48] [chromium] › tests\api\api-auth.spec.ts:25:3 › API Authentication Tests › Successful authentication - Admin
[2/48] [chromium] › tests\api\api-auth.spec.ts:42:3 › API Authentication Tests › Successful authentication - User
...
[22/48] [chromium] › tests\api\api-auth.spec.ts:289:3 › API Logout Tests › Logout invalidates session
[23/48] [chromium] › tests\ui\authentication.spec.ts:4:3 › Authentication Tests › TC-10: Non-existent user login fails
...
[48/48] [chromium] › tests\ui\session-handling.spec.ts:38:3 › Session Handling Tests › Session cookie has correct attributes
48 passed (36.6s)
```

### Defects Found and Fixed During Execution (Honest Log)

While bringing the automated suite to green, three real defects were found in the demo app and fixed:

1. **Login API always returned 423 ACCOUNT_LOCKED** — after converting the database layer from synchronous `better-sqlite3` to asynchronous `sqlite3`, several calls in `server.js` were missing `await`. `isAccountLocked()` returned a Truthy Promise, so every login was rejected. Fixed by awaiting all database calls (`app/server.js`).
2. **Session validation never matched** — session expiry was compared against SQLite `datetime('now')` while stored as ISO-8601 strings (with `T`/`Z`). Fixed by comparing with `strftime('%Y-%m-%dT%H:%M:%fZ', 'now')` in `app/db/database.js`.
3. **SPA URL never changed on login/logout** — the UI was a single page that only toggled visibility, so `/dashboard` deep-linking and the "remember me" / reload checks were not testable at the URL level. Fixed by adding `history.pushState` / `replaceState` in `app/public/app.js` and session bootstrap via `/api/auth/me` with cookie-based auth (`cookie-parser`).

A fourth UI-only race was fixed in the test page object (waiting for table rows to render before asserting).

---

## 🐛 Bug Reports

Professional bug report template and examples in `bug-reports/bug-report-template.md`.

**Sample Bug (Actually Found During Test Execution):**
> **QC-BUG-20261231-005**: Login API returns 423 ACCOUNT_LOCKED for valid credentials
> - **Severity**: Critical | **Priority**: P0
> - **Root Cause**: Missing `await` on async `isAccountLocked()` after migrating from `better-sqlite3` to async `sqlite3` — a Promise is always truthy.
> - **Fix**: Awaited all database calls in `app/server.js` and switched session validation to ISO-8601 comparison.
> - **Status**: ✅ Fixed & Verified (48/48 automated tests pass)

> Bugs 1–4 in the file are clearly labelled **ILLUSTRATIVE** (realistic examples, not necessarily observed in this build). Bug 5 is a genuine defect found and fixed during this project's testing.

---

## 📁 Repository Structure

```
qualitycraft-qa-automation/
├── app/                          # Application source
│   ├── db/                       # Database layer
│   │   ├── database.js           # SQLite operations
│   │   └── init.js               # Schema initialization
│   ├── public/                   # Frontend assets
│   │   ├── index.html            # Main HTML
│   │   ├── styles.css            # Styling
│   │   └── app.js                # Frontend logic
│   └── server.js                 # Express server
├── tests/                        # Test suites
│   ├── global-setup.ts           # Resets & seeds DB before each run
│   ├── ui/                       # Playwright UI tests
│   │   ├── pages/                # Page Object Models
│   │   ├── fixtures.ts           # Test fixtures
│   │   ├── login.spec.ts         # Login tests
│   │   ├── input-validation.spec.ts
│   │   ├── authentication.spec.ts
│   │   ├── role-based.spec.ts
│   │   ├── session-handling.spec.ts
│   │   └── negative-scenarios.spec.ts
│   └── api/                      # API tests
│       └── api-auth.spec.ts
├── postman/                      # Postman collection
│   ├── qualitycraft-api-collection.json
│   └── qualitycraft-environment.json
├── test-cases/                   # Manual test documentation
│   └── manual-test-cases.md
├── bug-reports/                  # Bug documentation
│   └── bug-report-template.md
├── sql/                          # Database validation
│   ├── validation-queries.sql
│   └── run-validation.js
├── screenshots/                  # Test evidence (gitignored)
├── reports/                      # Test reports (gitignored)
├── .github/workflows/            # CI/CD
│   └── ci.yml
├── playwright.config.ts          # Playwright configuration
├── package.json                  # Dependencies & scripts
├── .gitignore
└── README.md
```

---

## 🔧 Available Scripts

| Command | Description |
|---------|-------------|
| `npm start` | Start production server |
| `npm run dev` | Start with nodemon (auto-reload) |
| `npm run db:init` | Initialize SQLite database |
| `npm run test:ui` | Run Playwright UI tests |
| `npm run test:ui:headed` | Run UI tests with visible browser |
| `npm run test:api` | Run Playwright API tests |
| `npm run test:all` | Run all tests |
| `npm run install:playwright` | Install Playwright browsers |
| `npm run lint` | Run ESLint |

---

## 🔮 Future Improvements

- [ ] **Visual Regression Testing** – Add pixel-perfect snapshot comparisons
- [ ] **Performance Testing** – k6 or Artillery load tests for APIs
- [ ] **Accessibility Testing** – axe-core integration in Playwright
- [ ] **Contract Testing** – Pact for consumer-driven contracts
- [ ] **Test Data Management** – Factory pattern for test data generation
- [ ] **Parallel Execution** – Optimize CI for faster feedback
- [ ] **Docker Support** – Containerize for consistent environments
- [ ] **Allure Reports** – Enhanced test reporting with trends
- [ ] **Mutation Testing** – Stryker.js for test quality verification
- [ ] **Mobile Testing** – Playwright mobile device emulation

---

## 👩‍💻 Author

**Kankipati Revanth**  
Final-year B.Tech CSE (AI & ML) Student  
Aspiring QA & Test Automation Engineer

- 📧 Email: rohithkankipati3@gmail.com
- 💼 LinkedIn: *(add your LinkedIn URL here)*
- 🐙 GitHub: [github.com/revanthkankipati](https://github.com/revanthkankipati)

---

## 📄 License

This project is licensed under the MIT License – see the [LICENSE](LICENSE) file for details.

---

## 🙏 Acknowledgments

- **Playwright Team** – Excellent browser automation framework
- **Postman** – API testing platform
- **SQLite** – Lightweight embedded database
- **Express.js** – Fast, unopinionated web framework
- **Open Source Community** – For the tools and libraries that make this possible

---

> **Built with ❤️ for the Nyayasiddhi Legaltech QA Internship Application**  
> *Demonstrating practical QA skills: test design, automation, API validation, database verification, and defect management.*