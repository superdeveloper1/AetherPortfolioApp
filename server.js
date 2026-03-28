const http = require('http');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { createCatalogStore } = require('./catalog-db');

const root = path.resolve(process.argv[2] || process.cwd());
const port = Number(process.env.PORT || process.argv[3] || 4173);
const host = process.env.HOST || (process.env.PORT ? '0.0.0.0' : '127.0.0.1');
const safeRoot = root.endsWith(path.sep) ? root : root + path.sep;
const catalogStore = createCatalogStore(root);
const ADMIN_SESSION_COOKIE = 'aether_admin_session';
const ownerEmail = normalizeEmail(process.env.AETHER_OWNER_EMAIL || (process.env.PORT ? '' : 'owner@aether.store'));
const ownerPassword = String(process.env.AETHER_OWNER_PASSWORD || (process.env.PORT ? '' : 'AetherOwner123!'));
const adminSessionSecret = String(process.env.AETHER_ADMIN_SESSION_SECRET || (process.env.PORT ? '' : 'local-dev-aether-admin-secret'));
const allowTestReset = process.env.AETHER_ALLOW_TEST_RESET === '1';
const secureCookies = !!process.env.PORT;
const mime = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
  '.ico': 'image/x-icon'
};
const routeAliases = {
  '/': 'portfolio.html',
  '/index.html': 'portfolio.html',
  '/portfolio': 'portfolio.html',
  '/store': 'store.html',
  '/admin': 'admin.html'
};

function normalizeEmail(value) {
  return String(value || '').trim().toLowerCase();
}

function appendHeader(headers, key, value) {
  if (!value) return;
  if (!headers[key]) {
    headers[key] = value;
    return;
  }
  if (Array.isArray(headers[key])) {
    headers[key].push(value);
    return;
  }
  headers[key] = [headers[key], value];
}

function send(res, status, body, type, extraHeaders) {
  const headers = Object.assign({
    'Content-Type': type || 'text/plain; charset=utf-8',
    'Cache-Control': 'no-store, no-cache, must-revalidate, proxy-revalidate',
    'Pragma': 'no-cache',
    'Expires': '0'
  }, extraHeaders || {});
  res.writeHead(status, headers);
  res.end(body);
}

function sendJson(res, status, payload, extraHeaders) {
  send(res, status, JSON.stringify(payload), 'application/json; charset=utf-8', extraHeaders);
}

function parseCookies(req) {
  const raw = String(req.headers.cookie || '');
  if (!raw) return {};
  return raw.split(';').reduce((cookies, pair) => {
    const index = pair.indexOf('=');
    if (index < 0) return cookies;
    const key = pair.slice(0, index).trim();
    const value = pair.slice(index + 1).trim();
    if (!key) return cookies;
    cookies[key] = decodeURIComponent(value);
    return cookies;
  }, {});
}

function isAdminConfigured() {
  return !!(ownerEmail && ownerPassword && adminSessionSecret);
}

function safeEqualText(left, right) {
  const leftBuffer = Buffer.from(String(left || ''), 'utf8');
  const rightBuffer = Buffer.from(String(right || ''), 'utf8');
  if (leftBuffer.length !== rightBuffer.length) return false;
  return crypto.timingSafeEqual(leftBuffer, rightBuffer);
}

function buildCookie(name, value, options) {
  const settings = options || {};
  const parts = [
    `${name}=${encodeURIComponent(value || '')}`,
    `Path=${settings.path || '/'}`
  ];
  if (settings.httpOnly !== false) parts.push('HttpOnly');
  if (settings.sameSite) parts.push(`SameSite=${settings.sameSite}`);
  if (settings.maxAge != null) parts.push(`Max-Age=${Math.max(0, Math.floor(settings.maxAge))}`);
  if (settings.expires) parts.push(`Expires=${settings.expires.toUTCString()}`);
  if (settings.secure) parts.push('Secure');
  return parts.join('; ');
}

function createAdminSessionToken(payload) {
  const encodedPayload = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const signature = crypto
    .createHmac('sha256', adminSessionSecret)
    .update(encodedPayload)
    .digest('base64url');
  return `${encodedPayload}.${signature}`;
}

function readAdminSession(req) {
  const token = parseCookies(req)[ADMIN_SESSION_COOKIE];
  let payload;
  let expectedSignature;
  let actualSignature;
  let signature;
  let encodedPayload;
  if (!token || !isAdminConfigured()) return null;
  [encodedPayload, signature] = token.split('.');
  if (!encodedPayload || !signature) return null;
  expectedSignature = crypto.createHmac('sha256', adminSessionSecret).update(encodedPayload).digest('base64url');
  actualSignature = Buffer.from(signature, 'utf8');
  if (actualSignature.length !== Buffer.byteLength(expectedSignature, 'utf8')) return null;
  if (!crypto.timingSafeEqual(actualSignature, Buffer.from(expectedSignature, 'utf8'))) return null;
  try {
    payload = JSON.parse(Buffer.from(encodedPayload, 'base64url').toString('utf8'));
  } catch (error) {
    return null;
  }
  if (!payload || payload.role !== 'owner' || normalizeEmail(payload.email) !== ownerEmail) return null;
  if (!payload.exp || Number(payload.exp) < Date.now()) return null;
  return {
    email: ownerEmail,
    role: 'owner',
    expiresAt: Number(payload.exp)
  };
}

function clearAdminSessionCookie(headers) {
  appendHeader(headers, 'Set-Cookie', buildCookie(ADMIN_SESSION_COOKIE, '', {
    maxAge: 0,
    expires: new Date(0),
    sameSite: 'Lax',
    secure: secureCookies
  }));
}

function requireAdminSession(req, res) {
  const session = readAdminSession(req);
  if (session) return session;
  sendJson(res, 401, { ok: false, error: 'Owner sign in required.' });
  return null;
}

function readJsonBody(req, limitBytes) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let size = 0;
    let done = false;

    function fail(err) {
      if (done) return;
      done = true;
      reject(err);
    }

    req.on('data', (chunk) => {
      if (done) return;
      size += chunk.length;
      if (size > limitBytes) {
        const error = new Error('Request body too large');
        error.status = 413;
        done = true;
        req.destroy(error);
        reject(error);
        return;
      }
      chunks.push(chunk);
    });

    req.on('end', () => {
      if (done) return;
      done = true;
      if (!chunks.length) {
        resolve({});
        return;
      }
      try {
        resolve(JSON.parse(Buffer.concat(chunks).toString('utf8') || '{}'));
      } catch (error) {
        error.status = 400;
        reject(error);
      }
    });

    req.on('error', fail);
  });
}

async function handleApi(req, res, reqPath) {
  if (reqPath === '/healthz' && req.method === 'GET') {
    const catalog = catalogStore.getCatalog();
    sendJson(res, 200, {
      ok: true,
      products: Array.isArray(catalog.products) ? catalog.products.length : 0,
      categories: Array.isArray(catalog.categories) ? catalog.categories.length : 0
    });
    return true;
  }

  if (reqPath === '/api/admin/session' && req.method === 'GET') {
    const session = readAdminSession(req);
    sendJson(res, 200, {
      ok: true,
      configured: isAdminConfigured(),
      authenticated: !!session,
      email: session ? session.email : '',
      role: session ? session.role : ''
    });
    return true;
  }

  if (reqPath === '/api/admin/session' && req.method === 'POST') {
    const body = await readJsonBody(req, 32 * 1024);
    const email = normalizeEmail(body && body.email);
    const password = String(body && body.password || '');
    const persist = !!(body && body.persist);
    const headers = {};
    const ttlSeconds = persist ? 60 * 60 * 24 * 30 : 60 * 60 * 12;
    if (!isAdminConfigured()) {
      sendJson(res, 503, {
        ok: false,
        error: 'Admin login is not configured on this server.'
      });
      return true;
    }
    if (email !== ownerEmail || !safeEqualText(password, ownerPassword)) {
      clearAdminSessionCookie(headers);
      sendJson(res, 401, { ok: false, error: 'Invalid owner email or password.' }, headers);
      return true;
    }
    appendHeader(headers, 'Set-Cookie', buildCookie(ADMIN_SESSION_COOKIE, createAdminSessionToken({
      email: ownerEmail,
      role: 'owner',
      exp: Date.now() + (ttlSeconds * 1000)
    }), {
      maxAge: persist ? ttlSeconds : null,
      sameSite: 'Lax',
      secure: secureCookies
    }));
    sendJson(res, 200, {
      ok: true,
      configured: true,
      authenticated: true,
      email: ownerEmail,
      role: 'owner'
    }, headers);
    return true;
  }

  if (reqPath === '/api/admin/session' && req.method === 'DELETE') {
    const headers = {};
    clearAdminSessionCookie(headers);
    sendJson(res, 200, {
      ok: true,
      configured: isAdminConfigured(),
      authenticated: false,
      email: '',
      role: ''
    }, headers);
    return true;
  }

  if (reqPath === '/api/catalog' && req.method === 'GET') {
    sendJson(res, 200, catalogStore.getCatalog());
    return true;
  }

  if (reqPath === '/api/catalog' && req.method === 'PUT') {
    if (!requireAdminSession(req, res)) return true;
    const body = await readJsonBody(req, 25 * 1024 * 1024);
    sendJson(res, 200, {
      ok: true,
      catalog: catalogStore.saveCatalog(body)
    });
    return true;
  }

  if (reqPath === '/api/catalog/reset' && req.method === 'POST') {
    if (!allowTestReset && !requireAdminSession(req, res)) return true;
    sendJson(res, 200, {
      ok: true,
      catalog: catalogStore.resetCatalog()
    });
    return true;
  }

  if (reqPath.indexOf('/api/') === 0) {
    sendJson(res, 405, { ok: false, error: 'Method not allowed' });
    return true;
  }

  return false;
}

const server = http.createServer(async (req, res) => {
  const reqPath = decodeURIComponent((req.url || '/').split('?')[0]);
  const normalizedPath = reqPath === '/favicon.ico' ? '/favicon.svg' : reqPath;
  const resolvedPath = routeAliases[normalizedPath] || normalizedPath.replace(/^\//, '');

  try {
    if (await handleApi(req, res, reqPath)) return;
  } catch (error) {
    sendJson(res, error && error.status ? error.status : 500, {
      ok: false,
      error: error && error.message ? error.message : 'Unexpected server error'
    });
    return;
  }

  let filePath = path.resolve(root, resolvedPath);
  if (filePath !== root && !filePath.startsWith(safeRoot)) {
    send(res, 403, 'Forbidden');
    return;
  }

  fs.stat(filePath, (err, stat) => {
    if (!err && stat.isDirectory()) filePath = path.join(filePath, 'index.html');
    fs.readFile(filePath, (readErr, data) => {
      if (readErr) {
        send(res, 404, 'Not found');
        return;
      }
      send(res, 200, data, mime[path.extname(filePath).toLowerCase()] || 'application/octet-stream');
    });
  });
});

server.listen(port, host, () => {
  console.log(`Aether server running at http://${host}:${port}`);
});
