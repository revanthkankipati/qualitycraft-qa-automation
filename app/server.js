const express = require('express');
const session = require('express-session');
const cookieParser = require('cookie-parser');
const cors = require('cors');
const helmet = require('helmet');
const path = require('path');
const bcrypt = require('bcryptjs');

const {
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
} = require('./db/database');
const { initializeDatabase } = require('./db/database');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(helmet({
  contentSecurityPolicy: false
}));
app.use(cors({
  origin: 'http://localhost:3000',
  credentials: true
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.use(express.static(path.join(__dirname, 'public')));

app.use(session({
  secret: 'qualitycraft-secret-key-change-in-production',
  resave: false,
  saveUninitialized: false,
  cookie: {
    secure: false,
    httpOnly: true,
    maxAge: 24 * 60 * 60 * 1000
  }
}));

app.use((req, res, next) => {
  cleanupExpiredSessions().catch((err) => console.error('Session cleanup failed:', err));
  next();
});

const authenticateToken = async (req, res, next) => {
  const sessionId = req.cookies?.sessionId || req.headers['x-session-id'];
  if (!sessionId) {
    return res.status(401).json({ error: 'Authentication required', code: 'AUTH_REQUIRED' });
  }
  try {
    const session = await validateSession(sessionId);
    if (!session) {
      return res.status(401).json({ error: 'Invalid or expired session', code: 'SESSION_INVALID' });
    }
    req.user = session;
    next();
  } catch (err) {
    next(err);
  }
};

const requireRole = (...roles) => (req, res, next) => {
  if (!req.user || !roles.includes(req.user.role)) {
    return res.status(403).json({ error: 'Insufficient permissions', code: 'FORBIDDEN' });
  }
  next();
};

app.post('/api/auth/login', async (req, res, next) => {
  const { email, password } = req.body;
  const ipAddress = req.ip || req.connection.remoteAddress;
  const userAgent = req.get('User-Agent');

  try {
    if (!email || !password) {
      await logAudit(null, 'LOGIN_ATTEMPT', 'Missing credentials', ipAddress, userAgent);
      return res.status(400).json({ error: 'Email and password are required', code: 'MISSING_CREDENTIALS' });
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      await logAudit(null, 'LOGIN_ATTEMPT', 'Invalid email format', ipAddress, userAgent);
      return res.status(400).json({ error: 'Invalid email format', code: 'INVALID_EMAIL_FORMAT' });
    }

    if (await isAccountLocked(email)) {
      await logAudit(null, 'LOGIN_BLOCKED', 'Account locked', ipAddress, userAgent);
      return res.status(423).json({ error: 'Account temporarily locked. Try again later.', code: 'ACCOUNT_LOCKED' });
    }

    const user = await getUserByEmail(email);
    if (!user) {
      await logAudit(null, 'LOGIN_FAILED', 'User not found', ipAddress, userAgent);
      return res.status(401).json({ error: 'Invalid credentials', code: 'INVALID_CREDENTIALS' });
    }

    const isValidPassword = await bcrypt.compare(password, user.password_hash);
    if (!isValidPassword) {
      await incrementFailedAttempts(email);
      const updated = await getUserByEmail(email);
      if (updated.failed_login_attempts >= 5) {
        await lockAccount(email);
        await logAudit(user.id, 'ACCOUNT_LOCKED', 'Too many failed attempts', ipAddress, userAgent);
        return res.status(423).json({ error: 'Account locked due to multiple failed attempts', code: 'ACCOUNT_LOCKED' });
      }
      await logAudit(user.id, 'LOGIN_FAILED', 'Invalid password', ipAddress, userAgent);
      return res.status(401).json({ error: 'Invalid credentials', code: 'INVALID_CREDENTIALS' });
    }

    await resetFailedAttempts(email);
    const sessionData = await createSession(user.id);
    await updateLastLogin(user.id);
    await logAudit(user.id, 'LOGIN_SUCCESS', 'User logged in', ipAddress, userAgent);

    res.cookie('sessionId', sessionData.sessionId, {
      httpOnly: true,
      secure: false,
      maxAge: 24 * 60 * 60 * 1000
    });

    res.json({
      message: 'Login successful',
      user: {
        id: user.id,
        email: user.email,
        role: user.role,
        fullName: user.full_name
      },
      sessionId: sessionData.sessionId,
      expiresAt: sessionData.expiresAt
    });
  } catch (err) {
    next(err);
  }
});

app.post('/api/auth/logout', async (req, res, next) => {
  const sessionId = req.cookies?.sessionId || req.headers['x-session-id'];
  try {
    if (sessionId) {
      const session = await validateSession(sessionId);
      if (session) {
        await logAudit(session.id, 'LOGOUT', 'User logged out', req.ip, req.get('User-Agent'));
      }
      await deleteSession(sessionId);
    }
    res.clearCookie('sessionId');
    res.json({ message: 'Logged out successfully' });
  } catch (err) {
    next(err);
  }
});

app.get('/api/auth/me', authenticateToken, (req, res) => {
  res.json({
    user: {
      id: req.user.id,
      email: req.user.email,
      role: req.user.role,
      fullName: req.user.full_name
    }
  });
});

app.get('/api/users', authenticateToken, requireRole('admin'), async (req, res, next) => {
  try {
    const users = await getAllUsers();
    res.json({ users });
  } catch (err) {
    next(err);
  }
});

app.get('/api/users/:id', authenticateToken, async (req, res, next) => {
  try {
    if (req.user.role !== 'admin' && req.user.id !== req.params.id) {
      return res.status(403).json({ error: 'Access denied', code: 'FORBIDDEN' });
    }
    const user = await getUserById(req.params.id);
    if (!user) {
      return res.status(404).json({ error: 'User not found', code: 'NOT_FOUND' });
    }
    res.json({ user });
  } catch (err) {
    next(err);
  }
});

app.get('/api/dashboard', authenticateToken, async (req, res, next) => {
  try {
    const user = await getUserById(req.user.id);
    const allUsers = await getAllUsers();
    const dashboardData = {
      user: {
        id: user.id,
        email: user.email,
        role: user.role,
        fullName: user.full_name
      },
      stats: {
        totalUsers: allUsers.length,
        adminCount: allUsers.filter(u => u.role === 'admin').length,
        userCount: allUsers.filter(u => u.role === 'user').length
      },
      recentActivity: [
        { action: 'Login', timestamp: new Date().toISOString(), status: 'Success' },
        { action: 'View Dashboard', timestamp: new Date().toISOString(), status: 'Success' }
      ]
    };
    res.json(dashboardData);
  } catch (err) {
    next(err);
  }
});

app.get('/api/admin/stats', authenticateToken, requireRole('admin'), async (req, res, next) => {
  try {
    const users = await getAllUsers();
    res.json({
      totalUsers: users.length,
      adminUsers: users.filter(u => u.role === 'admin').length,
      regularUsers: users.filter(u => u.role === 'user').length,
      recentLogins: users.filter(u => u.last_login).slice(0, 5)
    });
  } catch (err) {
    next(err);
  }
});

app.use((err, req, res, _next) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Internal server error', code: 'SERVER_ERROR' });
});

app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

async function start() {
  await initializeDatabase();
  app.listen(PORT, () => {
    console.log(`QualityCraft server running on http://localhost:${PORT}`);
  });
}

if (require.main === module) {
  start().catch((err) => {
    console.error('Failed to start server:', err);
    process.exit(1);
  });
}

module.exports = app;
