const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const bcrypt = require('bcryptjs');
const { v4: uuidv4 } = require('uuid');

const dbPath = path.join(__dirname, 'qualitycraft.db');
const db = new sqlite3.Database(dbPath);

function runQuery(sql, params = []) {
  return new Promise((resolve, reject) => {
    db.run(sql, params, function(err) {
      if (err) reject(err);
      else resolve({ id: this.lastID, changes: this.changes });
    });
  });
}

function getQuery(sql, params = []) {
  return new Promise((resolve, reject) => {
    db.get(sql, params, (err, row) => {
      if (err) reject(err);
      else resolve(row);
    });
  });
}

function allQuery(sql, params = []) {
  return new Promise((resolve, reject) => {
    db.all(sql, params, (err, rows) => {
      if (err) reject(err);
      else resolve(rows);
    });
  });
}

async function initializeDatabase() {
  await runQuery(`
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      email TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      role TEXT NOT NULL CHECK (role IN ('admin', 'user')),
      full_name TEXT NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      last_login DATETIME,
      failed_login_attempts INTEGER DEFAULT 0,
      locked_until DATETIME
    )
  `);

  await runQuery(`
    CREATE TABLE IF NOT EXISTS sessions (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      expires_at DATETIME NOT NULL,
      FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE
    )
  `);

  await runQuery(`
    CREATE TABLE IF NOT EXISTS audit_logs (
      id TEXT PRIMARY KEY,
      user_id TEXT,
      action TEXT NOT NULL,
      details TEXT,
      ip_address TEXT,
      user_agent TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE SET NULL
    )
  `);

  await runQuery('CREATE INDEX IF NOT EXISTS idx_users_email ON users(email)');
  await runQuery('CREATE INDEX IF NOT EXISTS idx_sessions_user_id ON sessions(user_id)');
  await runQuery('CREATE INDEX IF NOT EXISTS idx_sessions_expires_at ON sessions(expires_at)');
  await runQuery('CREATE INDEX IF NOT EXISTS idx_audit_logs_user_id ON audit_logs(user_id)');

  const adminExists = await getQuery('SELECT id FROM users WHERE email = ?', ['admin@qualitycraft.demo']);
  if (!adminExists) {
    const adminPasswordHash = bcrypt.hashSync('Admin@123', 10);
    await runQuery(`
      INSERT INTO users (id, email, password_hash, role, full_name)
      VALUES (?, ?, ?, ?, ?)
    `, [uuidv4(), 'admin@qualitycraft.demo', adminPasswordHash, 'admin', 'Admin User']);
  }

  const userExists = await getQuery('SELECT id FROM users WHERE email = ?', ['user@qualitycraft.demo']);
  if (!userExists) {
    const userPasswordHash = bcrypt.hashSync('User@123', 10);
    await runQuery(`
      INSERT INTO users (id, email, password_hash, role, full_name)
      VALUES (?, ?, ?, ?, ?)
    `, [uuidv4(), 'user@qualitycraft.demo', userPasswordHash, 'user', 'Regular User']);
  }

  const failTestExists = await getQuery('SELECT id FROM users WHERE email = ?', ['failtest@qualitycraft.demo']);
  if (!failTestExists) {
    const failTestHash = bcrypt.hashSync('Fail@123', 10);
    await runQuery(`
      INSERT INTO users (id, email, password_hash, role, full_name)
      VALUES (?, ?, ?, ?, ?)
    `, [uuidv4(), 'failtest@qualitycraft.demo', failTestHash, 'user', 'Failure Test User']);
  }

  const lockTestExists = await getQuery('SELECT id FROM users WHERE email = ?', ['locktest@qualitycraft.demo']);
  if (!lockTestExists) {
    const lockTestHash = bcrypt.hashSync('Lock@123', 10);
    await runQuery(`
      INSERT INTO users (id, email, password_hash, role, full_name)
      VALUES (?, ?, ?, ?, ?)
    `, [uuidv4(), 'locktest@qualitycraft.demo', lockTestHash, 'user', 'Lockout Test User']);
  }

  console.log('Database initialized successfully');
}

async function getUserByEmail(email) {
  return getQuery('SELECT * FROM users WHERE email = ?', [email]);
}

async function getUserById(id) {
  return getQuery('SELECT id, email, role, full_name, created_at, last_login FROM users WHERE id = ?', [id]);
}

async function createSession(userId) {
  const sessionId = uuidv4();
  const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString();
  await runQuery('INSERT INTO sessions (id, user_id, expires_at) VALUES (?, ?, ?)', [sessionId, userId, expiresAt]);
  return { sessionId, expiresAt };
}

async function validateSession(sessionId) {
  return getQuery(`
    SELECT s.id AS session_id, s.user_id, s.expires_at,
           u.id, u.email, u.role, u.full_name
    FROM sessions s
    JOIN users u ON s.user_id = u.id
    WHERE s.id = ? AND s.expires_at > strftime('%Y-%m-%dT%H:%M:%fZ', 'now')
  `, [sessionId]);
}

async function deleteSession(sessionId) {
  return runQuery('DELETE FROM sessions WHERE id = ?', [sessionId]);
}

async function cleanupExpiredSessions() {
  return runQuery("DELETE FROM sessions WHERE expires_at <= strftime('%Y-%m-%dT%H:%M:%fZ', 'now')");
}

async function incrementFailedAttempts(email) {
  return runQuery('UPDATE users SET failed_login_attempts = failed_login_attempts + 1 WHERE email = ?', [email]);
}

async function resetFailedAttempts(email) {
  return runQuery('UPDATE users SET failed_login_attempts = 0, locked_until = NULL WHERE email = ?', [email]);
}

async function lockAccount(email, minutes = 15) {
  const lockedUntil = new Date(Date.now() + minutes * 60 * 1000).toISOString();
  return runQuery('UPDATE users SET locked_until = ? WHERE email = ?', [lockedUntil, email]);
}

async function isAccountLocked(email) {
  const user = await getQuery('SELECT locked_until FROM users WHERE email = ?', [email]);
  if (!user || !user.locked_until) return false;
  return new Date(user.locked_until) > new Date();
}

async function updateLastLogin(userId) {
  return runQuery('UPDATE users SET last_login = datetime(\'now\') WHERE id = ?', [userId]);
}

async function logAudit(userId, action, details, ipAddress, userAgent) {
  await runQuery(`
    INSERT INTO audit_logs (id, user_id, action, details, ip_address, user_agent)
    VALUES (?, ?, ?, ?, ?, ?)
  `, [uuidv4(), userId, action, details, ipAddress, userAgent]);
}

async function getAllUsers() {
  return allQuery('SELECT id, email, role, full_name, created_at, last_login, failed_login_attempts FROM users');
}

module.exports = {
  db,
  initializeDatabase,
  getUserByEmail,
  getUserById,
  createSession,
  validateSession,
  deleteSession,
  cleanupExpiredSessions,
  incrementFailedAttempts,
  resetFailedAttempts,
  lockAccount,
  isAccountLocked,
  updateLastLogin,
  logAudit,
  getAllUsers
};