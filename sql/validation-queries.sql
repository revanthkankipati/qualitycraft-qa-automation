-- QualityCraft SQL Validation Scripts
-- Database: SQLite (qualitycraft.db)
-- Purpose: Verify backend data integrity for QA testing
-- Run with: sqlite3 qualitycraft.db < sql/validation-queries.sql

-- ============================================
-- 1. BASIC SELECT QUERIES
-- ============================================

-- 1.1 List all users with key fields
SELECT 
    id,
    email,
    role,
    full_name,
    created_at,
    last_login,
    failed_login_attempts,
    locked_until
FROM users
ORDER BY created_at;

-- 1.2 Count total users
SELECT COUNT(*) as total_users FROM users;

-- 1.3 Count users by role
SELECT role, COUNT(*) as count FROM users GROUP BY role;

-- 1.4 List all active sessions
SELECT 
    s.id as session_id,
    u.email,
    u.role,
    s.created_at,
    s.expires_at,
    CASE 
        WHEN s.expires_at > datetime('now') THEN 'Active'
        ELSE 'Expired'
    END as status
FROM sessions s
JOIN users u ON s.user_id = u.id
ORDER BY s.created_at DESC;

-- 1.5 List all audit logs
SELECT 
    a.id,
    u.email as user_email,
    a.action,
    a.details,
    a.ip_address,
    a.created_at
FROM audit_logs a
LEFT JOIN users u ON a.user_id = u.id
ORDER BY a.created_at DESC
LIMIT 50;

-- ============================================
-- 2. WHERE FILTERS
-- ============================================

-- 2.1 Find user by email (used in login verification)
SELECT * FROM users WHERE email = 'admin@qualitycraft.demo';

-- 2.2 Find users with failed login attempts > 0
SELECT email, failed_login_attempts, locked_until 
FROM users 
WHERE failed_login_attempts > 0;

-- 2.3 Find locked accounts
SELECT email, locked_until, 
       CASE 
           WHEN locked_until > datetime('now') THEN 'Currently Locked'
           ELSE 'Lock Expired'
       END as lock_status
FROM users 
WHERE locked_until IS NOT NULL;

-- 2.4 Find users who never logged in
SELECT email, full_name, created_at 
FROM users 
WHERE last_login IS NULL;

-- 2.5 Find recent logins (last 24 hours)
SELECT email, last_login, role
FROM users 
WHERE last_login > datetime('now', '-1 day')
ORDER BY last_login DESC;

-- 2.6 Find expired sessions
SELECT s.id, u.email, s.expires_at
FROM sessions s
JOIN users u ON s.user_id = u.id
WHERE s.expires_at <= datetime('now');

-- 2.7 Find audit logs for specific action
SELECT * FROM audit_logs 
WHERE action = 'LOGIN_FAILED' 
ORDER BY created_at DESC;

-- 2.8 Find users created in last 7 days
SELECT email, full_name, role, created_at
FROM users
WHERE created_at > datetime('now', '-7 days');

-- ============================================
-- 3. INNER JOIN QUERIES
-- ============================================

-- 3.1 Sessions with user details (active sessions only)
SELECT 
    s.id as session_id,
    u.id as user_id,
    u.email,
    u.role,
    u.full_name,
    s.created_at as session_created,
    s.expires_at
FROM sessions s
INNER JOIN users u ON s.user_id = u.id
WHERE s.expires_at > datetime('now')
ORDER BY s.created_at DESC;

-- 3.2 Audit logs with user details
SELECT 
    a.id as log_id,
    a.action,
    a.details,
    a.ip_address,
    a.user_agent,
    a.created_at,
    u.email as user_email,
    u.role as user_role
FROM audit_logs a
INNER JOIN users u ON a.user_id = u.id
ORDER BY a.created_at DESC;

-- 3.3 Failed login attempts with user details
SELECT 
    u.email,
    u.failed_login_attempts,
    u.locked_until,
    a.created_at as attempt_time,
    a.details,
    a.ip_address
FROM users u
INNER JOIN audit_logs a ON u.id = a.user_id
WHERE a.action = 'LOGIN_FAILED'
ORDER BY a.created_at DESC;

-- 3.4 User login history (successful logins)
SELECT 
    u.email,
    u.role,
    u.full_name,
    u.last_login,
    a.created_at as login_time,
    a.ip_address
FROM users u
INNER JOIN audit_logs a ON u.id = a.user_id
WHERE a.action = 'LOGIN_SUCCESS'
ORDER BY a.created_at DESC;

-- ============================================
-- 4. LEFT JOIN QUERIES
-- ============================================

-- 4.1 All users with their latest session (including users with no sessions)
SELECT 
    u.id,
    u.email,
    u.role,
    u.full_name,
    u.last_login,
    s.id as session_id,
    s.created_at as session_created,
    s.expires_at,
    CASE 
        WHEN s.id IS NULL THEN 'No Session'
        WHEN s.expires_at > datetime('now') THEN 'Active'
        ELSE 'Expired'
    END as session_status
FROM users u
LEFT JOIN sessions s ON u.id = s.user_id
ORDER BY u.created_at;

-- 4.2 All users with audit log count
SELECT 
    u.email,
    u.role,
    u.full_name,
    COUNT(a.id) as audit_log_count
FROM users u
LEFT JOIN audit_logs a ON u.id = a.user_id
GROUP BY u.id, u.email, u.role, u.full_name
ORDER BY audit_log_count DESC;

-- 4.3 Users with their last failed login attempt
SELECT 
    u.email,
    u.failed_login_attempts,
    u.locked_until,
    a.created_at as last_failed_attempt,
    a.details as failure_reason,
    a.ip_address
FROM users u
LEFT JOIN audit_logs a ON u.id = a.user_id AND a.action = 'LOGIN_FAILED'
WHERE a.id = (
    SELECT MAX(id) FROM audit_logs 
    WHERE user_id = u.id AND action = 'LOGIN_FAILED'
)
OR a.id IS NULL
ORDER BY u.email;

-- ============================================
-- 5. USER RECORD VALIDATION
-- ============================================

-- 5.1 Verify password hashes exist for all users
SELECT email, 
       CASE 
           WHEN password_hash IS NOT NULL AND password_hash != '' THEN 'Hash Present'
           ELSE 'MISSING HASH - CRITICAL'
       END as hash_status
FROM users;

-- 5.2 Verify email uniqueness constraint
SELECT email, COUNT(*) as count
FROM users
GROUP BY email
HAVING COUNT(*) > 1;

-- 5.3 Verify role values are valid
SELECT DISTINCT role FROM users;

-- 5.4 Check for NULL values in required fields
SELECT 
    'email' as field, COUNT(*) as null_count FROM users WHERE email IS NULL
UNION ALL
SELECT 'password_hash', COUNT(*) FROM users WHERE password_hash IS NULL
UNION ALL
SELECT 'role', COUNT(*) FROM users WHERE role IS NULL
UNION ALL
SELECT 'full_name', COUNT(*) FROM users WHERE full_name IS NULL;

-- 5.5 Verify created_at timestamps are reasonable
SELECT email, created_at,
       CASE 
           WHEN created_at > datetime('now') THEN 'FUTURE DATE - INVALID'
           WHEN created_at < datetime('2020-01-01') THEN 'TOO OLD - CHECK'
           ELSE 'OK'
       END as date_status
FROM users;

-- ============================================
-- 6. ROLE VERIFICATION
-- ============================================

-- 6.1 Count users per role with details
SELECT 
    role,
    COUNT(*) as count,
    GROUP_CONCAT(email) as emails
FROM users
GROUP BY role;

-- 6.2 Verify admin users exist
SELECT COUNT(*) as admin_count FROM users WHERE role = 'admin';

-- 6.3 Check for users with invalid roles
SELECT email, role FROM users 
WHERE role NOT IN ('admin', 'user');

-- 6.4 Role distribution percentage
SELECT 
    role,
    COUNT(*) as count,
    ROUND(COUNT(*) * 100.0 / (SELECT COUNT(*) FROM users), 2) as percentage
FROM users
GROUP BY role;

-- ============================================
-- 7. DATA CONSISTENCY CHECKS
-- ============================================

-- 7.1 Sessions without corresponding users (orphaned)
SELECT s.id, s.user_id, s.created_at
FROM sessions s
LEFT JOIN users u ON s.user_id = u.id
WHERE u.id IS NULL;

-- 7.2 Audit logs without corresponding users
SELECT a.id, a.user_id, a.action, a.created_at
FROM audit_logs a
LEFT JOIN users u ON a.user_id = u.id
WHERE u.id IS NULL AND a.user_id IS NOT NULL;

-- 7.3 Users with sessions but no audit logs
SELECT u.email, u.role
FROM users u
LEFT JOIN sessions s ON u.id = s.user_id
LEFT JOIN audit_logs a ON u.id = a.user_id
WHERE s.id IS NOT NULL AND a.id IS NULL;

-- 7.4 Check session expiration consistency
SELECT 
    s.id,
    u.email,
    s.created_at,
    s.expires_at,
    julianday(s.expires_at) - julianday(s.created_at) as duration_days
FROM sessions s
JOIN users u ON s.user_id = u.id
WHERE duration_days != 1;  -- Should be 1 day (24 hours)

-- 7.5 Verify failed_login_attempts matches audit logs
SELECT 
    u.email,
    u.failed_login_attempts as db_count,
    COUNT(a.id) as audit_count,
    CASE 
        WHEN u.failed_login_attempts = COUNT(a.id) THEN 'MATCH'
        ELSE 'MISMATCH - INVESTIGATE'
    END as consistency
FROM users u
LEFT JOIN audit_logs a ON u.id = a.user_id AND a.action = 'LOGIN_FAILED'
GROUP BY u.id, u.email, u.failed_login_attempts;

-- 7.6 Check for duplicate sessions per user
SELECT u.email, COUNT(s.id) as session_count
FROM users u
JOIN sessions s ON u.id = s.user_id
WHERE s.expires_at > datetime('now')
GROUP BY u.id, u.email
HAVING COUNT(s.id) > 1;

-- ============================================
-- 8. SECURITY VALIDATION QUERIES
-- ============================================

-- 8.1 Check for plain text passwords (should be none)
SELECT email, 
       CASE 
           WHEN password_hash LIKE '$2a$%' OR password_hash LIKE '$2b$%' OR password_hash LIKE '$2y$%' THEN 'Bcrypt OK'
           WHEN password_hash GLOB '*[0-9]*' AND password_hash NOT GLOB '*$*' THEN 'PLAIN TEXT - CRITICAL'
           ELSE 'UNKNOWN FORMAT'
       END as password_format
FROM users;

-- 8.2 Find accounts with high failed attempts
SELECT email, failed_login_attempts, locked_until
FROM users
WHERE failed_login_attempts >= 3;

-- 8.3 Audit log coverage for security events
SELECT action, COUNT(*) as count
FROM audit_logs
WHERE action IN ('LOGIN_SUCCESS', 'LOGIN_FAILED', 'LOGIN_BLOCKED', 'ACCOUNT_LOCKED', 'LOGOUT')
GROUP BY action;

-- 8.4 Recent security events (last 24 hours)
SELECT 
    a.action,
    a.details,
    u.email,
    a.ip_address,
    a.created_at
FROM audit_logs a
LEFT JOIN users u ON a.user_id = u.id
WHERE a.action IN ('LOGIN_FAILED', 'LOGIN_BLOCKED', 'ACCOUNT_LOCKED', 'SQL_INJECTION_ATTEMPT')
  AND a.created_at > datetime('now', '-1 day')
ORDER BY a.created_at DESC;

-- ============================================
-- 9. PERFORMANCE / INDEX VERIFICATION
-- ============================================

-- 9.1 List all indexes
SELECT name, tbl_name, sql 
FROM sqlite_master 
WHERE type = 'index' AND tbl_name IN ('users', 'sessions', 'audit_logs');

-- 9.2 Query plan for common lookups
EXPLAIN QUERY PLAN SELECT * FROM users WHERE email = 'admin@qualitycraft.demo';
EXPLAIN QUERY PLAN SELECT * FROM sessions WHERE user_id = 'some-user-id' AND expires_at > datetime('now');
EXPLAIN QUERY PLAN SELECT * FROM audit_logs WHERE user_id = 'some-user-id' ORDER BY created_at DESC;

-- ============================================
-- 10. COMPREHENSIVE HEALTH CHECK
-- ============================================

-- Run this query for a complete system health overview
SELECT 
    'Total Users' as metric, CAST(COUNT(*) as TEXT) as value FROM users
UNION ALL
SELECT 'Admin Users', CAST(COUNT(*) as TEXT) FROM users WHERE role = 'admin'
UNION ALL
SELECT 'Regular Users', CAST(COUNT(*) as TEXT) FROM users WHERE role = 'user'
UNION ALL
SELECT 'Active Sessions', CAST(COUNT(*) as TEXT) FROM sessions WHERE expires_at > datetime('now')
UNION ALL
SELECT 'Expired Sessions', CAST(COUNT(*) as TEXT) FROM sessions WHERE expires_at <= datetime('now')
UNION ALL
SELECT 'Total Audit Logs', CAST(COUNT(*) as TEXT) FROM audit_logs
UNION ALL
SELECT 'Failed Login Attempts (Total)', CAST(SUM(failed_login_attempts) as TEXT) FROM users
UNION ALL
SELECT 'Locked Accounts', CAST(COUNT(*) as TEXT) FROM users WHERE locked_until > datetime('now')
UNION ALL
SELECT 'Users Never Logged In', CAST(COUNT(*) as TEXT) FROM users WHERE last_login IS NULL
UNION ALL
SELECT 'Orphaned Sessions', CAST(COUNT(*) as TEXT) FROM sessions s LEFT JOIN users u ON s.user_id = u.id WHERE u.id IS NULL;