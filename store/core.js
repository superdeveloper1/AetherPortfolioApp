// â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
// DATA
// â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
var DEFAULT_CATS = [
  {id:'lighting',name:'Lighting'},
  {id:'furniture',name:'Furniture'},
  {id:'objects',name:'Objects'},
  {id:'textiles',name:'Textiles'}
];
var DEFAULT_PRODS = [
  {id:1,name:'Arc Brass Pendant',cat:'lighting',price:348,oldPrice:null,badge:'new',rating:5,desc:'Hand-formed brass pendant. 32cm diameter. Adjustable cord to 2m.',
   variants:[{id:'v1',color:'Brass',hex:'#c9a96e',images:[]},{id:'v2',color:'Matte Black',hex:'#2a2a2a',images:[]}]},
  {id:2,name:'Travertine Side Table',cat:'furniture',price:520,oldPrice:680,badge:'sale',rating:5,desc:'Honed travertine top on blackened steel frame. W45 x D45 x H52cm.',features:['Honed natural travertine top','Blackened powder-coated steel frame','Weight capacity 40kg','Ships flat-pack, assembly in 10 min'],specs:'Travertine stone, powder-coated steel. W45 x D45 x H52cm. Weight: 8.5kg.',care:'Clean travertine with damp cloth. Avoid acids. Treat steel with furniture wax annually.',
   variants:[{id:'v1',color:'Natural',hex:'#d4c4a8',images:[]}]},
  {id:3,name:'Studio Ceramic Vase',cat:'objects',price:128,oldPrice:null,badge:'new',rating:5,desc:'Wheel-thrown stoneware with matte ash glaze. H32cm.',features:['Hand wheel-thrown by studio artisans','Food-safe matte glaze','Each piece uniquely marked by hand','Diameter approx. 14cm at rim'],specs:'Stoneware clay, matte ash glaze. H32cm, diameter 14cm.',care:'Handwash recommended. Dishwasher safe on gentle cycle. Not microwave safe.',
   variants:[{id:'v1',color:'Ash Grey',hex:'#a0a0a0',images:[]},{id:'v2',color:'Terracotta',hex:'#c07050',images:[]},{id:'v3',color:'Cream',hex:'#f0e8d8',images:[]}]},
  {id:4,name:'Linen Throw',cat:'textiles',price:195,oldPrice:null,badge:null,rating:4,desc:'100% stonewashed Belgian linen. 130 x 180cm.',
   variants:[{id:'v1',color:'Natural',hex:'#d4c4a8',images:[]},{id:'v2',color:'Slate',hex:'#708090',images:[]}]},
  {id:5,name:'Wabi-Sabi Mirror',cat:'objects',price:285,oldPrice:null,badge:'new',rating:5,desc:'Hand-cut mirror with raw oak frame. 70cm diameter.',
   variants:[{id:'v1',color:'Oak',hex:'#b8860b',images:[]}]},
  {id:6,name:'Shaker Chair',cat:'furniture',price:460,oldPrice:null,badge:null,rating:4,desc:'Solid ash construction. Woven rush seat. Seat height 46cm.',
   variants:[{id:'v1',color:'Light Ash',hex:'#d4c4a8',images:[]},{id:'v2',color:'Dark Walnut',hex:'#4a2c0a',images:[]}]},
  {id:7,name:'Oxide Table Lamp',cat:'lighting',price:215,oldPrice:265,badge:'sale',rating:5,desc:'Iron-oxide ceramic base with linen shade. H52cm.',
   variants:[{id:'v1',color:'Rust',hex:'#8b3a1a',images:[]},{id:'v2',color:'Sage',hex:'#7a9a7a',images:[]}]},
  {id:8,name:'Linen Cushion',cat:'textiles',price:89,oldPrice:null,badge:null,rating:4,desc:'Hand-knotted wool blend, Morocco. 50 x 50cm.',features:['Hand-knotted by artisans in Morocco','Wool and cotton blend','Hidden zip closure','Insert not included'],specs:'80% wool, 20% cotton. 50 x 50cm.',care:'Dry clean only. Do not tumble dry.',
   variants:[{id:'v1',color:'Ecru',hex:'#f0e8d8',images:[]},{id:'v2',color:'Charcoal',hex:'#404040',images:[]}]},
  {id:9,name:'Wabi Leather Boot',cat:'footwear',price:420,oldPrice:null,badge:'new',rating:5,desc:'Full-grain leather ankle boot with crepe sole. Unisex sizing.',features:['Full-grain Italian leather upper','Natural crepe rubber sole','YKK zip closure','Hand-stitched welt','Unstructured last for comfort'],specs:'Full-grain calf leather, crepe sole, brass hardware. Shaft height 15cm.',care:'Apply leather conditioner monthly. Use cedar shoe trees. Avoid prolonged water exposure.',
   variants:[{id:'v1',color:'Tan',hex:'#c8a060',images:[]},{id:'v2',color:'Black',hex:'#1a1a1a',images:[]}]}
];

function cloneCatalogData(value) {
  return JSON.parse(JSON.stringify(value));
}

if (Array.isArray(window.AETHER_DEFAULT_CATS) && window.AETHER_DEFAULT_CATS.length) {
  DEFAULT_CATS = cloneCatalogData(window.AETHER_DEFAULT_CATS);
}
if (Array.isArray(window.AETHER_DEFAULT_PRODS) && window.AETHER_DEFAULT_PRODS.length) {
  DEFAULT_PRODS = cloneCatalogData(window.AETHER_DEFAULT_PRODS);
}

function getDefaultCatalog() {
  return {
    products: cloneCatalogData(DEFAULT_PRODS),
    categories: cloneCatalogData(DEFAULT_CATS)
  };
}

function loadData() {
  return getDefaultCatalog();
}

var data       = loadData();
var products   = data.products;
var categories = data.categories;
var cart       = [];
var wishlist   = loadWishlist();
var currentFilter = 'all';
var modalProductId = null;
var modalVariantIdx = 0;
var modalQty = 1;
var modalGalleryItems = [];
var modalActiveThumbIdx = 0;
var authMode = 'signin';
var authOwnerOnly = false;
var authAfterAction = '';
var lastCatalogSyncAt = 0;
window.aetherStoreReady = false;

function applyCatalogSnapshot(catalog) {
  var snapshot = {
    products: Array.isArray(catalog && catalog.products) ? cloneCatalogData(catalog.products) : cloneCatalogData(DEFAULT_PRODS),
    categories: Array.isArray(catalog && catalog.categories) ? cloneCatalogData(catalog.categories) : cloneCatalogData(DEFAULT_CATS)
  };
  data = snapshot;
  products = snapshot.products;
  categories = snapshot.categories;
  window.products = products;
  window.categories = categories;
  return snapshot;
}

function syncCatalogFromServer(opts) {
  opts = opts || {};
  if (!window.AetherCatalogApi || typeof AetherCatalogApi.fetchCatalog !== 'function') {
    return Promise.resolve(data);
  }
  return AetherCatalogApi.fetchCatalog().then(function(catalog) {
    var migration = typeof AetherCatalogApi.restoreLegacyCatalogIfNeeded === 'function'
      ? AetherCatalogApi.restoreLegacyCatalogIfNeeded(catalog)
      : Promise.resolve(catalog);
    return migration.then(function(finalCatalog) {
      lastCatalogSyncAt = Date.now();
      applyCatalogSnapshot(finalCatalog);
      if (opts.render !== false && typeof renderAll === 'function') renderAll();
      if (opts.auth !== false && typeof handleAuthStateChange === 'function') handleAuthStateChange();
      return data;
    });
  }).catch(function(error) {
    if (!opts.silent && window.console && console.warn) {
      console.warn('Unable to sync catalog from server.', error);
    }
    return data;
  });
}

window.syncCatalogFromServer = syncCatalogFromServer;

// Re-sync when admin makes changes in another tab
window.addEventListener('storage', function(e) {
  if (e.key === 'aether_catalog_updated_at') {
    syncCatalogFromServer({ silent: true });
  } else if (e.key === 'aether_users' || e.key === 'aether_session' || e.key === 'aether_orders' || e.key === 'aether_wishlist') {
    handleAuthStateChange();
  }
});

window.addEventListener('focus', function() {
  if (!window.AetherCatalogApi || typeof renderAll !== 'function') return;
  if (Date.now() - lastCatalogSyncAt < 1500) return;
  syncCatalogFromServer({ silent: true });
});

// â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
// HELPERS
// â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
function $(id) { return document.getElementById(id); }

function getAuthUser() {
  return window.AetherAuth ? AetherAuth.getCurrentUser() : null;
}

function loadWishlist() {
  return window.AetherAuth ? AetherAuth.getWishlist() : [];
}

function saveWishlist() {
  if (window.AetherAuth && getAuthUser()) AetherAuth.setWishlist(wishlist);
}

function syncWishlistState() {
  wishlist = loadWishlist();
  return wishlist;
}

function migrateLegacyWishlist() {
  var user = getAuthUser();
  var legacy;
  var merged;
  if (!user) return;
  try {
    legacy = JSON.parse(localStorage.getItem('aether_wishlist') || '[]');
  } catch (e) {
    legacy = [];
  }
  if (!Array.isArray(legacy) || !legacy.length) return;
  merged = loadWishlist().slice();
  legacy.forEach(function(item) {
    if (!item || !item.key) return;
    if (!merged.find(function(existing) { return existing.key === item.key; })) merged.push(item);
  });
  wishlist = merged;
  saveWishlist();
  localStorage.removeItem('aether_wishlist');
}

function getWishlistKey(prod, variant) {
  if (!prod) return '';
  return String(prod.id) + '_' + (variant && variant.id ? variant.id : 'default');
}

function isWishlisted(prod, variant) {
  var key = getWishlistKey(prod, variant);
  return !!wishlist.find(function(item) { return item.key === key; });
}

function updateCardWishlistButton(btn, prod, variant) {
  var active;
  if (!btn) return;
  active = !!(getAuthUser() && isWishlisted(prod, variant));
  btn.classList.toggle('active', active);
  btn.textContent = active ? '\u2665' : '\u2661';
  btn.setAttribute('aria-pressed', active ? 'true' : 'false');
}

function getCurrentModalProduct() {
  if (modalProductId === null) return null;
  return products.find(function(x) { return x.id === modalProductId; }) || null;
}

function getCurrentModalVariant() {
  var p = getCurrentModalProduct();
  return p && p.variants ? p.variants[modalVariantIdx] : null;
}

function updateModalWishlistButton() {
  var btn = $('modal-wishlist-btn');
  var prod = getCurrentModalProduct();
  var variant = getCurrentModalVariant();
  var active;
  if (!btn) return;
  if (!getAuthUser()) {
    btn.classList.remove('active');
    btn.setAttribute('aria-pressed', 'false');
    btn.textContent = '\u2661 Sign in to Save';
    return;
  }
  active = !!(prod && isWishlisted(prod, variant));
  btn.classList.toggle('active', active);
  btn.setAttribute('aria-pressed', active ? 'true' : 'false');
  btn.textContent = active ? '\u2665 Saved' : '\u2661 Save to Wishlist';
}

function refreshVisibleProductGrids() {
  var searchVal = (($('search-input') || {}).value || '').trim().toLowerCase();
  renderProductGrid($('featured-grid'), products.slice(0, 8));
  if (!document.getElementById('page-shop').classList.contains('active')) return;
  if (searchVal) {
    renderSearchResultsGrid(searchVal);
  } else {
    renderShop();
  }
}

function showAuthError(msg) {
  var el = $('auth-error');
  if (!el) return;
  el.textContent = msg || '';
  el.classList.toggle('show', !!msg);
}

function setAuthMode(mode) {
  authMode = mode === 'signup' ? 'signup' : 'signin';
  $('auth-tab-signin').classList.toggle('active', authMode === 'signin');
  $('auth-tab-signup').classList.toggle('active', authMode === 'signup');
  $('auth-form-signin').classList.toggle('active', authMode === 'signin');
  $('auth-form-signup').classList.toggle('active', authMode === 'signup');
}

function closeAuthModal() {
  $('auth-overlay').classList.remove('open');
  document.body.style.overflow = '';
  authAfterAction = '';
  showAuthError('');
}

function openAuthModal(opts) {
  opts = opts || {};
  authOwnerOnly = !!opts.ownerOnly;
  authAfterAction = opts.after || '';
  $('auth-title').textContent = authOwnerOnly ? 'Owner sign in' : (getAuthUser() ? 'Switch account' : 'Welcome back');
  $('auth-sub').textContent = opts.message || (authOwnerOnly
    ? 'Only the owner account can access the admin workspace.'
    : 'Sign in to manage your wishlist and order history.');
  $('auth-tab-signup').style.display = authOwnerOnly ? 'none' : '';
  setAuthMode(authOwnerOnly ? 'signin' : (opts.mode || 'signin'));
  showAuthError('');
  $('auth-overlay').classList.add('open');
  document.body.style.overflow = 'hidden';
  setSearchOpen(false);
}

function ensureSignedIn(message, opts) {
  if (getAuthUser()) return true;
  openAuthModal({
    message: message,
    mode: opts && opts.mode,
    ownerOnly: opts && opts.ownerOnly,
    after: opts && opts.after
  });
  return false;
}

function updateAccountSummaryUI() {
  var user = getAuthUser();
  var summary = $('account-summary');
  var wishlistCountEl = $('account-summary-wishlist-count');
  var orderCountEl = $('account-summary-order-count');
  var orders = [];
  if (!summary || !wishlistCountEl || !orderCountEl) return;
  if (!user) {
    summary.style.display = 'none';
    wishlistCountEl.textContent = '0';
    orderCountEl.textContent = '0';
    return;
  }
  syncWishlistState();
  orders = AetherAuth.getOrders(user.id);
  summary.style.display = 'flex';
  wishlistCountEl.textContent = String(wishlist.length);
  orderCountEl.textContent = String(orders.length);
}

function focusAccountPanel(section) {
  var panel = $('account-' + section + '-panel');
  if (!panel) return;
  document.querySelectorAll('.account-panel.focused').forEach(function(el) {
    el.classList.remove('focused');
  });
  panel.classList.add('focused');
  if (panel.scrollIntoView) panel.scrollIntoView({ block: 'start', behavior: 'smooth' });
  setTimeout(function() {
    panel.classList.remove('focused');
  }, 1800);
}

function renderOrderItemPreview(item) {
  var prod = products.find(function(p) { return p.id === item.id; });
  var variant = prod && prod.variants ? prod.variants.find(function(v) {
    return v.id === item.variantId || (item.color && v.color === item.color);
  }) : null;
  var src = item.img || (variant ? getVariantMainImg(variant) : '') || (prod ? getFirstImg(prod) : '');
  var fill = hexToBg(item.hex || (variant && variant.hex) || '#444');
  var thumb = src
    ? '<img src="' + src + '" alt="' + item.name + '">'
    : '<div class="account-order-thumb-fill" style="background:' + fill + '"></div>';
  return '<div class="account-order-item">'
    + '<div class="account-order-thumb">' + thumb + '</div>'
    + '<div class="account-order-item-body">'
    + '<div class="account-order-item-name">' + item.name + '</div>'
    + '<div class="account-order-item-meta">' + (item.color ? item.color + ' - ' : '') + 'Qty ' + item.qty + '</div>'
    + '</div>'
    + '<div class="account-order-item-price">$' + ((Number(item.price) || 0) * (Number(item.qty) || 0)) + '</div>'
    + '</div>';
}

function renderAccountPage() {
  var user = getAuthUser();
  var wishlistGrid = $('account-wishlist-grid');
  var orderList = $('account-order-list');
  var items;
  var orders;
  if (!wishlistGrid || !orderList) return;
  updateAccountSummaryUI();
  $('account-signout-btn').style.display = user ? '' : 'none';
  $('account-admin-link').style.display = user && user.role === 'owner' ? '' : 'none';
  if (!user) {
    $('account-name').textContent = 'Your account';
    $('account-sub').textContent = 'Sign in to keep track of your wishlist and orders.';
    $('account-email-chip').textContent = 'Guest';
    $('account-role-chip').textContent = 'No session';
    $('account-role-chip').classList.remove('owner');
    $('account-wishlist-count').textContent = '0 saved';
    $('account-order-count').textContent = '0 orders';
    wishlistGrid.innerHTML = '<div class="account-empty" style="grid-column:1/-1">Sign in to save pieces to your wishlist.</div>';
    orderList.innerHTML = '<div class="account-empty">Sign in to see your orders once you check out.</div>';
    return;
  }
  syncWishlistState();
  items = wishlist.slice();
  orders = AetherAuth.getOrders(user.id);
  $('account-name').textContent = user.name || user.email;
  $('account-sub').textContent = user.role === 'owner'
    ? 'You are signed in as the store owner. Your account also has access to the admin workspace.'
    : 'Your wishlist and order history are stored with this account on this device.';
  $('account-email-chip').textContent = user.email;
  $('account-role-chip').textContent = user.role === 'owner' ? 'Owner access' : 'Customer account';
  $('account-role-chip').classList.toggle('owner', user.role === 'owner');
  $('account-wishlist-count').textContent = items.length + ' saved';
  $('account-order-count').textContent = orders.length + ' orders';
  if (!items.length) {
    wishlistGrid.innerHTML = '<div class="account-empty" style="grid-column:1/-1">Nothing saved yet. Use the heart on a product to add it here.</div>';
  } else {
    wishlistGrid.innerHTML = items.map(function(item) {
      var prod = products.find(function(p) { return p.id === item.id; });
      var variantIdx = prod && prod.variants ? prod.variants.findIndex(function(v) { return v.id === item.variantId; }) : -1;
      var variant = variantIdx > -1 ? prod.variants[variantIdx] : null;
      var src = variant ? getVariantMainImg(variant) : '';
      var thumb = src
        ? '<img src="' + src + '" alt="' + ((prod && prod.name) || item.name) + '">'
        : '<div class="account-wishlist-fill" style="background:' + hexToBg(item.hex || '#444') + '"></div>';
      return '<div class="account-wishlist-item">'
        + '<div class="account-wishlist-thumb">' + thumb + '</div>'
        + '<div class="account-wishlist-body">'
        + '<div class="account-wishlist-cat">' + ((prod && prod.cat) || 'Saved item') + '</div>'
        + '<div class="account-wishlist-name">' + ((prod && prod.name) || item.name) + '</div>'
        + '<div class="account-wishlist-variant">' + (item.color || 'Default variant') + '</div>'
        + '<div class="account-wishlist-row"><span class="account-wishlist-price">$' + ((prod && prod.price) || item.price) + '</span>'
        + '<button class="account-ghost" type="button" data-open-product="' + item.id + '" data-open-variant="' + (variantIdx > -1 ? variantIdx : 0) + '">View Product</button></div>'
        + '<button class="account-ghost" type="button" data-remove-wishlist="' + item.key + '">Remove</button>'
        + '</div></div>';
    }).join('');
  }
  if (!orders.length) {
    orderList.innerHTML = '<div class="account-empty">No orders yet. Place an order while signed in and it will appear here.</div>';
  } else {
    orderList.innerHTML = orders.map(function(order) {
      var itemMarkup = (order.items || []).length
        ? (order.items || []).map(function(item) { return renderOrderItemPreview(item); }).join('')
        : '<div class="account-empty">Line item previews are unavailable for this older order.</div>';
      return '<div class="account-order">'
        + '<div class="account-order-top"><div><div class="account-order-id">' + order.id + '</div><div class="account-order-date">' + (order.date || '') + '</div></div>'
        + '<span class="account-order-status ' + order.status + '">' + order.status + '</span></div>'
        + '<div class="account-order-items">' + itemMarkup + '</div>'
        + '<div class="account-order-total">Total: $' + order.total + '</div>'
        + '</div>';
    }).join('');
  }
}

function updateAuthUI() {
  var user = getAuthUser();
  $('account-btn').textContent = user ? (user.name || 'Account') : 'Sign In';
  $('admin-btn').textContent = '\u2699 Admin';
  updateAccountSummaryUI();
}

function handleAuthStateChange() {
  syncWishlistState();
  updateAuthUI();
  updateModalWishlistButton();
  renderAccountPage();
  refreshVisibleProductGrids();
}

window.handleAuthStateChange = handleAuthStateChange;

function toggleWishlist(prod, variant) {
  var key;
  var idx;
  if (!prod) return false;
  if (!ensureSignedIn('Sign in to save pieces to your wishlist.', { after: 'account' })) return false;
  key = getWishlistKey(prod, variant);
  idx = wishlist.findIndex(function(item) { return item.key === key; });
  if (idx > -1) {
    wishlist.splice(idx, 1);
    saveWishlist();
    syncWishlistState();
    updateModalWishlistButton();
    renderAccountPage();
    refreshVisibleProductGrids();
    showToast('Removed from wishlist');
    return false;
  }
  wishlist.push({
    key: key,
    id: prod.id,
    variantId: variant && variant.id ? variant.id : '',
    name: prod.name,
    color: variant && variant.color ? variant.color : '',
    hex: variant && variant.hex ? variant.hex : '#888',
    price: prod.price,
    addedAt: Date.now()
  });
  saveWishlist();
  syncWishlistState();
  updateModalWishlistButton();
  renderAccountPage();
  refreshVisibleProductGrids();
  showToast('\u2665 ' + prod.name + ' saved');
  return true;
}

function showToast(msg) {
  var t = $('toast');
  t.textContent = msg;
  t.classList.add('show');
  setTimeout(function() { t.classList.remove('show'); }, 2600);
}

function normalizeSearchTerm(value) {
  return String(value || '').trim().toLowerCase();
}

function scoreSearchProduct(prod, term) {
  var name = (prod.name || '').toLowerCase();
  var cat = (prod.cat || '').toLowerCase();
  var desc = (prod.desc || '').toLowerCase();
  var features = Array.isArray(prod.features) ? prod.features.join(' ').toLowerCase() : '';
  var score = 0;
  if (!term) return 0;
  if (name === term) score += 12;
  else if (name.indexOf(term) === 0) score += 9;
  else if (name.indexOf(term) > -1) score += 6;
  if (cat === term) score += 5;
  else if (cat.indexOf(term) > -1) score += 3;
  if (desc.indexOf(term) > -1) score += 2;
  if (features.indexOf(term) > -1) score += 1;
  return score;
}

function getSearchResults(term) {
  var normalized = normalizeSearchTerm(term);
  if (!normalized) return [];
  return products
    .map(function(prod) {
      return { product: prod, score: scoreSearchProduct(prod, normalized) };
    })
    .filter(function(entry) { return entry.score > 0; })
    .sort(function(a, b) {
      if (b.score !== a.score) return b.score - a.score;
      return a.product.name.localeCompare(b.product.name);
    })
    .map(function(entry) { return entry.product; });
}

function getSearchCategoryMatches(term) {
  var normalized = normalizeSearchTerm(term);
  if (!normalized) return [];
  return categories.filter(function(cat) {
    return (cat.name || '').toLowerCase().indexOf(normalized) > -1 || (cat.id || '').toLowerCase().indexOf(normalized) > -1;
  });
}

function renderSearchSuggestions(term) {
  var normalized = normalizeSearchTerm(term);
  var box = $('search-suggestions');
  var productMatches = [];
  var categoryMatches = [];
  var featurePills = [];
  var group;
  var title;
  var pillRow;
  if (!box) return;
  box.innerHTML = '';

  if (!normalized) {
    group = document.createElement('div');
    group.className = 'search-suggestion-group';
    title = document.createElement('div');
    title.className = 'search-suggestion-kicker';
    title.textContent = 'Quick jumps';
    group.appendChild(title);
    var pillRow = document.createElement('div');
    pillRow.className = 'search-suggestion-pill-row';
    [{ label: 'New Arrivals', filter: 'new' }, { label: 'On Sale', filter: 'sale' }].concat(
      categories.slice(0, 4).map(function(cat) { return { label: cat.name, category: cat.id }; })
    ).forEach(function(item) {
      var btn = document.createElement('button');
      btn.className = 'search-suggestion-pill';
      btn.type = 'button';
      btn.textContent = item.label;
      if (item.filter) btn.setAttribute('data-search-filter', item.filter);
      if (item.category) btn.setAttribute('data-search-category', item.category);
      pillRow.appendChild(btn);
    });
    group.appendChild(pillRow);
    box.appendChild(group);
    box.style.display = 'block';
    return;
  }

  productMatches = getSearchResults(normalized).slice(0, 4);
  categoryMatches = getSearchCategoryMatches(normalized).slice(0, 3);
  featurePills = [{ label: 'Show all products', clear: 'true' }];
  if (!productMatches.length && !categoryMatches.length) {
    categories.slice(0, 3).forEach(function(cat) {
      featurePills.push({ label: cat.name, category: cat.id });
    });
  }

  if (productMatches.length) {
    group = document.createElement('div');
    group.className = 'search-suggestion-group';
    title = document.createElement('div');
    title.className = 'search-suggestion-kicker';
    title.textContent = 'Products';
    group.appendChild(title);
    productMatches.forEach(function(prod) {
      var btn = document.createElement('button');
      var copy = document.createElement('div');
      var name = document.createElement('div');
      var meta = document.createElement('div');
      btn.className = 'search-suggestion-item';
      btn.type = 'button';
      btn.setAttribute('data-search-product', prod.id);
      copy.className = 'search-suggestion-copy';
      name.className = 'search-suggestion-name';
      name.textContent = prod.name;
      meta.className = 'search-suggestion-meta';
      meta.textContent = (prod.cat || 'Product') + ' - $' + prod.price;
      copy.appendChild(name);
      copy.appendChild(meta);
      btn.appendChild(copy);
      group.appendChild(btn);
    });
    box.appendChild(group);
  }

  if (categoryMatches.length) {
    group = document.createElement('div');
    group.className = 'search-suggestion-group';
    title = document.createElement('div');
    title.className = 'search-suggestion-kicker';
    title.textContent = 'Categories';
    group.appendChild(title);
    categoryMatches.forEach(function(cat) {
      var btn = document.createElement('button');
      var copy = document.createElement('div');
      var name = document.createElement('div');
      var meta = document.createElement('div');
      var count = products.filter(function(prod) { return prod.cat === cat.id; }).length;
      btn.className = 'search-suggestion-item';
      btn.type = 'button';
      btn.setAttribute('data-search-category', cat.id);
      copy.className = 'search-suggestion-copy';
      name.className = 'search-suggestion-name';
      name.textContent = cat.name;
      meta.className = 'search-suggestion-meta';
      meta.textContent = count + ' products';
      copy.appendChild(name);
      copy.appendChild(meta);
      btn.appendChild(copy);
      group.appendChild(btn);
    });
    box.appendChild(group);
  }

  if (featurePills.length) {
    group = document.createElement('div');
    group.className = 'search-suggestion-group';
    title = document.createElement('div');
    title.className = 'search-suggestion-kicker';
    title.textContent = productMatches.length || categoryMatches.length ? 'Refine' : 'Try instead';
    group.appendChild(title);
    pillRow = document.createElement('div');
    pillRow.className = 'search-suggestion-pill-row';
    featurePills.forEach(function(item) {
      var pill = document.createElement('button');
      pill.className = 'search-suggestion-pill';
      pill.type = 'button';
      pill.textContent = item.label;
      if (item.clear) pill.setAttribute('data-search-clear', item.clear);
      if (item.category) pill.setAttribute('data-search-category', item.category);
      if (item.filter) pill.setAttribute('data-search-filter', item.filter);
      pillRow.appendChild(pill);
    });
    group.appendChild(pillRow);
    box.appendChild(group);
  }

  box.style.display = 'block';
}

function renderSearchResultsGrid(term) {
  var normalized = normalizeSearchTerm(term);
  var results = getSearchResults(normalized);
  var grid = $('shop-grid');
  var title;
  if (!grid) return [];
  if (!normalized) {
    renderProductGrid(grid, getFiltered());
    return [];
  }
  if (results.length) {
    renderProductGrid(grid, results);
    return results;
  }
  grid.innerHTML = '';
  var empty = document.createElement('div');
  empty.className = 'shop-empty-state';
  var kicker = document.createElement('div');
  kicker.className = 'shop-empty-kicker';
  kicker.textContent = 'No exact match';
  title = document.createElement('div');
  title.className = 'shop-empty-title serif';
  title.textContent = 'Nothing found for "' + term.trim() + '"';
  var copy = document.createElement('div');
  copy.className = 'shop-empty-copy';
  copy.textContent = 'Try a broader term, jump into a category, or reset the search to browse the full collection.';
  var actions = document.createElement('div');
  actions.className = 'shop-empty-actions';
  [{ label: 'Show All Products', clear: 'true' }]
    .concat(categories.slice(0, 3).map(function(cat) { return { label: 'Browse ' + cat.name, category: cat.id }; }))
    .forEach(function(item) {
      var btn = document.createElement('button');
      btn.className = 'shop-empty-btn';
      btn.type = 'button';
      btn.textContent = item.label;
      if (item.clear) btn.setAttribute('data-search-clear', item.clear);
      if (item.category) btn.setAttribute('data-search-category', item.category);
      actions.appendChild(btn);
    });
  empty.appendChild(kicker);
  empty.appendChild(title);
  empty.appendChild(copy);
  empty.appendChild(actions);
  grid.appendChild(empty);
  return [];
}

function applySearchTerm(term) {
  var normalized = normalizeSearchTerm(term);
  currentFilter = 'all';
  if (!document.getElementById('page-shop').classList.contains('active')) {
    showPage('shop', { keepSearch: true, skipRender: true });
  }
  if (!normalized) {
    renderShop();
    renderSearchSuggestions('');
    return [];
  }
  document.querySelectorAll('#shop-filters .filter-btn.active').forEach(function(btn) {
    btn.classList.remove('active');
  });
  renderSearchSuggestions(normalized);
  return renderSearchResultsGrid(normalized);
}

function clearSearchAndBrowse() {
  var input = $('search-input');
  if (input) input.value = '';
  currentFilter = 'all';
  renderSearchSuggestions('');
  renderShop();
}

function setSearchOpen(isOpen) {
  var bar = $('search-bar');
  var input = $('search-input');
  var suggestions = $('search-suggestions');
  if (!bar || !input) return;
  bar.classList.toggle('open', !!isOpen);
  if (isOpen) {
    input.focus();
    renderSearchSuggestions(input.value || '');
  } else {
    input.blur();
    if (suggestions) suggestions.style.display = 'none';
  }
}

function showPage(name, opts) {
  opts = opts || {};
  if (!opts.keepSearch) setSearchOpen(false);
  document.querySelectorAll('.page').forEach(function(p) { p.classList.remove('active'); });
  $('page-' + name).classList.add('active');
  document.querySelectorAll('#nav-links a').forEach(function(a) { a.classList.remove('active'); });
  var navEl = $('nav-' + name);
  if (navEl) navEl.classList.add('active');
  window.scrollTo(0, 0);
  if (name === 'shop' && !opts.skipRender) {
    if (normalizeSearchTerm((($('search-input') || {}).value || ''))) renderSearchResultsGrid((($('search-input') || {}).value || ''));
    else renderShop();
  }
  if (name === 'account') renderAccountPage();
  if (name === 'home') {
    // Use requestAnimationFrame to ensure DOM is fully updated before reinitializing carousel
    requestAnimationFrame(function() { initHeroCarousel(); });
  } else {
    clearInterval(heroTimer);
  }
}

