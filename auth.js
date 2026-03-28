(function(global) {
  var KEYS = {
    users: 'aether_users',
    session: 'aether_session',
    orders: 'aether_orders'
  };
  var SESSION_PERSIST_MODES = {
    local: 'local',
    session: 'session'
  };
  var DEMO_ORDERS = [
    { id: '#1041', userId: 'demo-margot', cust: 'Margot Vidal', email: 'margot@example.com', total: 348, date: 'Mar 14, 2026', status: 'processing', items: [] },
    { id: '#1040', userId: 'demo-james', cust: 'James Holloway', email: 'james@example.com', total: 390, date: 'Mar 13, 2026', status: 'delivered', items: [] },
    { id: '#1039', userId: 'demo-ayasha', cust: 'Ayasha Nkosi', email: 'ayasha@example.com', total: 384, date: 'Mar 13, 2026', status: 'pending', items: [] },
    { id: '#1038', userId: 'demo-tomas', cust: 'Tomas Bauer', email: 'tomas@example.com', total: 520, date: 'Mar 12, 2026', status: 'delivered', items: [] }
  ];

  function nowIso() {
    return new Date().toISOString();
  }

  function clone(value) {
    return JSON.parse(JSON.stringify(value));
  }

  function bindPasswordPreviewToggles(root) {
    if (!root || !root.querySelectorAll) return;
    root.querySelectorAll('[data-password-toggle]').forEach(function(toggle) {
      var inputId;
      var input;

      if (toggle.dataset.passwordToggleBound === '1') return;
      inputId = toggle.getAttribute('data-password-target');
      input = inputId ? document.getElementById(inputId) : null;
      if (!input) return;

      function syncToggleState() {
        var isVisible = input.type === 'text';
        toggle.textContent = isVisible ? 'Hide' : 'Show';
        toggle.setAttribute('aria-label', isVisible ? 'Hide password' : 'Show password');
        toggle.setAttribute('aria-pressed', isVisible ? 'true' : 'false');
        toggle.classList.toggle('active', isVisible);
      }

      toggle.addEventListener('click', function() {
        var selectionStart = typeof input.selectionStart === 'number' ? input.selectionStart : null;
        var selectionEnd = typeof input.selectionEnd === 'number' ? input.selectionEnd : null;
        input.type = input.type === 'password' ? 'text' : 'password';
        syncToggleState();
        input.focus();
        if (selectionStart !== null && selectionEnd !== null && input.setSelectionRange) {
          input.setSelectionRange(selectionStart, selectionEnd);
        }
      });

      toggle.dataset.passwordToggleBound = '1';
      syncToggleState();
    });
  }

  function readJson(key, fallback) {
    try {
      var raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (e) {
      return fallback;
    }
  }

  function writeJson(key, value) {
    localStorage.setItem(key, JSON.stringify(value));
  }

  function getSessionStorage(mode) {
    return mode === SESSION_PERSIST_MODES.session ? sessionStorage : localStorage;
  }

  function normalizeEmail(email) {
    return String(email || '').trim().toLowerCase();
  }

  function slugify(value) {
    return String(value || '')
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '') || 'user';
  }

  function hashPassword(password) {
    return 'pw:' + btoa(unescape(encodeURIComponent(String(password || ''))));
  }

  function withoutPassword(user) {
    var copy = clone(user);
    delete copy.passwordHash;
    return copy;
  }

  function buildUserRecord(user) {
    return {
      id: user.id,
      name: user.name,
      email: normalizeEmail(user.email),
      role: 'user',
      passwordHash: user.passwordHash,
      wishlist: Array.isArray(user.wishlist) ? user.wishlist : [],
      createdAt: user.createdAt || nowIso()
    };
  }

  function ensureSeed() {
    var users = readJson(KEYS.users, []);
    if (!Array.isArray(users)) users = [];
    users = users.map(buildUserRecord);
    writeJson(KEYS.users, users);

    var orders = readJson(KEYS.orders, null);
    if (!Array.isArray(orders)) {
      writeJson(KEYS.orders, clone(DEMO_ORDERS));
    }
  }

  function loadUsers() {
    ensureSeed();
    var users = readJson(KEYS.users, []);
    return Array.isArray(users) ? users.map(buildUserRecord) : [];
  }

  function saveUsers(users) {
    writeJson(KEYS.users, users.map(buildUserRecord));
  }

  function loadOrders() {
    ensureSeed();
    var orders = readJson(KEYS.orders, []);
    return Array.isArray(orders) ? orders : [];
  }

  function saveOrders(orders) {
    writeJson(KEYS.orders, Array.isArray(orders) ? orders : []);
  }

  function getSession() {
    ensureSeed();
    var session = null;
    try {
      session = sessionStorage.getItem(KEYS.session);
      session = session ? JSON.parse(session) : null;
    } catch (e) {
      session = null;
    }
    if (!session) session = readJson(KEYS.session, null);
    return session && session.userId ? session : null;
  }

  function persistSession(user, options) {
    options = options || {};
    if (!user) {
      sessionStorage.removeItem(KEYS.session);
      localStorage.removeItem(KEYS.session);
      return null;
    }
    var session = {
      userId: user.id,
      email: normalizeEmail(user.email),
      role: user.role || 'user',
      name: user.name || ''
    };
    var storage = getSessionStorage(options.persist === false ? SESSION_PERSIST_MODES.session : SESSION_PERSIST_MODES.local);
    sessionStorage.removeItem(KEYS.session);
    localStorage.removeItem(KEYS.session);
    storage.setItem(KEYS.session, JSON.stringify(session));
    return session;
  }

  function getCurrentUser() {
    var session = getSession();
    if (!session) return null;
    var users = loadUsers();
    var user = users.find(function(item) { return item.id === session.userId; });
    if (!user) {
      localStorage.removeItem(KEYS.session);
      return null;
    }
    return withoutPassword(user);
  }

  function upsertUser(user) {
    var users = loadUsers();
    var idx = users.findIndex(function(item) { return item.id === user.id; });
    if (idx > -1) users[idx] = buildUserRecord(user);
    else users.push(buildUserRecord(user));
    saveUsers(users);
    return withoutPassword(buildUserRecord(user));
  }

  function signUp(input) {
    ensureSeed();
    input = input || {};
    var name = String(input.name || '').trim();
    var email = normalizeEmail(input.email);
    var password = String(input.password || '');
    if (!name) return { ok: false, message: 'Name is required.' };
    if (!email || email.indexOf('@') < 1) return { ok: false, message: 'Enter a valid email.' };
    if (password.length < 6) return { ok: false, message: 'Use at least 6 characters.' };
    var users = loadUsers();
    if (users.find(function(user) { return normalizeEmail(user.email) === email; })) {
      return { ok: false, message: 'An account with that email already exists.' };
    }
    var user = buildUserRecord({
      id: slugify(name) + '-' + Date.now(),
      name: name,
      email: email,
      role: 'user',
      passwordHash: hashPassword(password),
      wishlist: [],
      createdAt: nowIso()
    });
    users.push(user);
    saveUsers(users);
    persistSession(user);
    return { ok: true, user: withoutPassword(user) };
  }

  function signIn(email, password, options) {
    ensureSeed();
    var normalized = normalizeEmail(email);
    var users = loadUsers();
    var user = users.find(function(item) {
      return normalizeEmail(item.email) === normalized;
    });
    if (!user || user.passwordHash !== hashPassword(password)) {
      return { ok: false, message: 'Invalid email or password.' };
    }
    persistSession(user, options);
    return { ok: true, user: withoutPassword(user) };
  }

  function signOut() {
    sessionStorage.removeItem(KEYS.session);
    localStorage.removeItem(KEYS.session);
    return true;
  }

  function requireOwner() {
    return false;
  }

  function getWishlist(userId) {
    var targetUserId = userId || (getCurrentUser() || {}).id;
    if (!targetUserId) return [];
    var users = loadUsers();
    var user = users.find(function(item) { return item.id === targetUserId; });
    return user && Array.isArray(user.wishlist) ? clone(user.wishlist) : [];
  }

  function setWishlist(items, userId) {
    var targetUserId = userId || (getCurrentUser() || {}).id;
    if (!targetUserId) return [];
    var users = loadUsers();
    var idx = users.findIndex(function(item) { return item.id === targetUserId; });
    if (idx < 0) return [];
    users[idx].wishlist = Array.isArray(items) ? clone(items) : [];
    saveUsers(users);
    return clone(users[idx].wishlist);
  }

  function getOrders(userId) {
    var orders = loadOrders();
    if (!userId) return clone(orders);
    return clone(orders.filter(function(order) { return order.userId === userId; }));
  }

  function nextOrderId() {
    var orders = loadOrders();
    var max = orders.reduce(function(current, order) {
      var num = parseInt(String(order.id || '').replace('#', ''), 10);
      return Math.max(current, isNaN(num) ? 1000 : num);
    }, 1000);
    return '#' + String(max + 1);
  }

  function createOrder(input) {
    var user = getCurrentUser();
    if (!user) return { ok: false, message: 'Please sign in first.' };
    input = input || {};
    var items = Array.isArray(input.items) ? clone(input.items) : [];
    if (!items.length) return { ok: false, message: 'Your cart is empty.' };
    var total = items.reduce(function(sum, item) {
      return sum + (Number(item.price) || 0) * (Number(item.qty) || 0);
    }, 0);
    var shipping = input.shipping == null ? (total >= 150 ? 0 : 15) : Number(input.shipping || 0);
    var order = {
      id: nextOrderId(),
      userId: user.id,
      cust: user.name,
      email: user.email,
      total: Math.round(total + shipping),
      subtotal: Math.round(total),
      shipping: shipping,
      date: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
      createdAt: nowIso(),
      status: 'pending',
      items: items
    };
    var orders = loadOrders();
    orders.unshift(order);
    saveOrders(orders);
    return { ok: true, order: clone(order) };
  }

  function updateOrderStatus(orderId, status) {
    var orders = loadOrders();
    var idx = orders.findIndex(function(order) { return order.id === orderId; });
    if (idx < 0) return null;
    orders[idx].status = status;
    saveOrders(orders);
    return clone(orders[idx]);
  }

  ensureSeed();
  bindPasswordPreviewToggles(document);

  global.AetherAuth = {
    ensureSeed: ensureSeed,
    loadUsers: function() { return loadUsers().map(withoutPassword); },
    getSession: getSession,
    getCurrentUser: getCurrentUser,
    signUp: signUp,
    signIn: signIn,
    signOut: signOut,
    requireOwner: requireOwner,
    getWishlist: getWishlist,
    setWishlist: setWishlist,
    getOrders: getOrders,
    createOrder: createOrder,
    updateOrderStatus: updateOrderStatus,
    upsertUser: upsertUser
  };
  global.AetherAuthUI = {
    bindPasswordPreviewToggles: bindPasswordPreviewToggles
  };
})(window);
