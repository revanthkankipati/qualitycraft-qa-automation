const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const fs = require('fs');

const dbPath = path.join(__dirname, '..', 'app', 'db', 'qualitycraft.db');
const db = new sqlite3.Database(dbPath);

function runQuery(sql) {
  return new Promise((resolve, reject) => {
    db.all(sql, [], (err, rows) => {
      if (err) reject(err);
      else resolve(rows);
    });
  });
}

function runSingle(sql) {
  return new Promise((resolve, reject) => {
    db.get(sql, [], (err, row) => {
      if (err) reject(err);
      else resolve(row);
    });
  });
}

async function runValidation() {
  console.log('='.repeat(60));
  console.log('QualityCraft Database Validation Report');
  console.log('='.repeat(60));
  console.log(`Database: ${dbPath}`);
  console.log(`Generated: ${new Date().toISOString()}`);
  console.log('');

  try {
    // 1. User Overview
    console.log('--- USER OVERVIEW ---');
    const users = await runQuery('SELECT id, email, role, full_name, created_at, last_login, failed_login_attempts, locked_until FROM users ORDER BY created_at');
    console.table(users);

    // 2. Role Distribution
    console.log('\n--- ROLE DISTRIBUTION ---');
    const roles = await runQuery('SELECT role, COUNT(*) as count FROM users GROUP BY role');
    console.table(roles);

    // 3. Session Status
    console.log('\n--- SESSION STATUS ---');
    const sessions = await runQuery(`
      SELECT s.id as session_id, u.email, u.role, s.created_at, s.expires_at,
             CASE WHEN s.expires_at > datetime('now') THEN 'Active' ELSE 'Expired' END as status
      FROM sessions s JOIN users u ON s.user_id = u.id ORDER BY s.created_at DESC
    `);
    console.table(sessions);

    // 4. Failed Login Attempts
    console.log('\n--- FAILED LOGIN ATTEMPTS ---');
    const failed = await runQuery('SELECT email, failed_login_attempts, locked_until FROM users WHERE failed_login_attempts > 0');
    if (failed.length > 0) {
      console.table(failed);
    } else {
      console.log('No users with failed login attempts');
    }

    // 5. Locked Accounts
    console.log('\n--- LOCKED ACCOUNTS ---');
    const locked = await runQuery(`
      SELECT email, locked_until,
             CASE WHEN locked_until > datetime('now') THEN 'Currently Locked' ELSE 'Lock Expired' END as lock_status
      FROM users WHERE locked_until IS NOT NULL
    `);
    if (locked.length > 0) {
      console.table(locked);
    } else {
      console.log('No locked accounts');
    }

    // 6. Audit Log Summary
    console.log('\n--- AUDIT LOG SUMMARY ---');
    const auditSummary = await runQuery(`
      SELECT action, COUNT(*) as count 
      FROM audit_logs 
      WHERE action IN ('LOGIN_SUCCESS', 'LOGIN_FAILED', 'LOGIN_BLOCKED', 'ACCOUNT_LOCKED', 'LOGOUT')
      GROUP BY action
    `);
    console.table(auditSummary);

    // 7. Recent Audit Logs
    console.log('\n--- RECENT AUDIT LOGS (Last 20) ---');
    const recentLogs = await runQuery(`
      SELECT a.action, u.email as user_email, a.details, a.ip_address, a.created_at
      FROM audit_logs a LEFT JOIN users u ON a.user_id = u.id
      ORDER BY a.created_at DESC LIMIT 20
    `);
    console.table(recentLogs);

    // 8. Data Consistency Checks
    console.log('\n--- DATA CONSISTENCY CHECKS ---');
    
    // Orphaned sessions
    const orphaned = await runQuery(`
      SELECT s.id, s.user_id FROM sessions s LEFT JOIN users u ON s.user_id = u.id WHERE u.id IS NULL
    `);
    console.log(`Orphaned sessions: ${orphaned.length}`);
    
    // Audit logs without users
    const orphanedLogs = await runQuery(`
      SELECT a.id, a.user_id FROM audit_logs a LEFT JOIN users u ON a.user_id = u.id WHERE u.id IS NULL AND a.user_id IS NOT NULL
    `);
    console.log(`Orphaned audit logs: ${orphanedLogs.length}`);

    // Session expiration consistency
    const badSessions = await runQuery(`
      SELECT s.id, u.email, s.created_at, s.expires_at,
             julianday(s.expires_at) - julianday(s.created_at) as duration_days
      FROM sessions s JOIN users u ON s.user_id = u.id
      WHERE duration_days != 1
    `);
    console.log(`Sessions with incorrect duration: ${badSessions.length}`);

    // Failed attempts consistency
    const consistency = await runQuery(`
      SELECT u.email, u.failed_login_attempts as db_count, COUNT(a.id) as audit_count
      FROM users u LEFT JOIN audit_logs a ON u.id = a.user_id AND a.action = 'LOGIN_FAILED'
      GROUP BY u.id
    `);
    const mismatches = consistency.filter(r => r.db_count !== r.audit_count);
    console.log(`Failed attempts mismatch: ${mismatches.length}`);
    if (mismatches.length > 0) {
      console.table(mismatches);
    }

    // 9. Security Checks
    console.log('\n--- SECURITY CHECKS ---');
    
    // Password hash format
    const hashCheck = await runQuery(`
      SELECT email, 
             CASE 
               WHEN password_hash LIKE '$2a$%' OR password_hash LIKE '$2b$%' OR password_hash LIKE '$2y$%' THEN 'Bcrypt OK'
               ELSE 'CHECK FORMAT'
             END as password_format
      FROM users
    `);
    console.table(hashCheck);

    // High failed attempts
    const highFailed = await runQuery('SELECT email, failed_login_attempts FROM users WHERE failed_login_attempts >= 3');
    console.log(`Users with 3+ failed attempts: ${highFailed.length}`);
    if (highFailed.length > 0) console.table(highFailed);

    // 10. Health Check Summary
    console.log('\n--- SYSTEM HEALTH SUMMARY ---');
    const health = await runQuery(`
      SELECT 'Total Users' as metric, CAST(COUNT(*) as TEXT) as value FROM users
      UNION ALL SELECT 'Admin Users', CAST(COUNT(*) as TEXT) FROM users WHERE role = 'admin'
      UNION ALL SELECT 'Regular Users', CAST(COUNT(*) as TEXT) FROM users WHERE role = 'user'
      UNION ALL SELECT 'Active Sessions', CAST(COUNT(*) as TEXT) FROM sessions WHERE expires_at > datetime('now')
      UNION ALL SELECT 'Total Audit Logs', CAST(COUNT(*) as TEXT) FROM audit_logs
      UNION ALL SELECT 'Locked Accounts', CAST(COUNT(*) as TEXT) FROM users WHERE locked_until > datetime('now')
      UNION ALL SELECT 'Users Never Logged In', CAST(COUNT(*) as TEXT) FROM users WHERE last_login IS NULL
    `);
    console.table(health);

    console.log('\n' + '='.repeat(60));
    console.log('Validation Complete');
    console.log('='.repeat(60));

  } catch (error) {
    console.error('Validation failed:', error);
  } finally {
    db.close();
  }
}

runValidation();