// â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
$('logo-btn').addEventListener('click', function() { showPage('home'); });
$('footer-logo').addEventListener('click', function() { showPage('home'); });
$('nav-home').addEventListener('click', function() { showPage('home'); });
$('nav-shop').addEventListener('click', function() { showPage('shop'); });
$('account-btn').addEventListener('click', function() {
  if (getAuthUser()) showPage('account');
  else openAuthModal({ mode: 'signin', after: 'account' });
});
$('account-summary-wishlist').addEventListener('click', function() {
  showPage('account');
  setTimeout(function() { focusAccountPanel('wishlist'); }, 30);
});
$('account-summary-orders').addEventListener('click', function() {
  showPage('account');
  setTimeout(function() { focusAccountPanel('orders'); }, 30);
});
$('admin-btn').addEventListener('click', function() {
  window.open('/admin', '_blank');
});
$('hero-shop-btn').addEventListener('click', function() { showPage('shop'); });
$('hero-new-btn').addEventListener('click', function() { currentFilter = 'new'; showPage('shop'); });
$('banner-btn').addEventListener('click', function() { currentFilter = 'new'; showPage('shop'); });
$('all-prods-link').addEventListener('click', function() { showPage('shop'); });
$('featured-all-link').addEventListener('click', function() { showPage('shop'); });
$('search-btn').addEventListener('click', function() {
  setSearchOpen(!$('search-bar').classList.contains('open'));
});
$('search-input').addEventListener('input', function() {
  applySearchTerm(this.value || '');
});
$('search-input').addEventListener('keydown', function(e) {
  if (e.key === 'Enter') {
    setSearchOpen(false);
  }
});
$('search-suggestions').addEventListener('click', function(e) {
  var productBtn = e.target.closest('[data-search-product]');
  var categoryBtn = e.target.closest('[data-search-category]');
  var filterBtn = e.target.closest('[data-search-filter]');
  var clearBtn = e.target.closest('[data-search-clear]');
  if (productBtn) {
    setSearchOpen(false);
    openModal(parseInt(productBtn.getAttribute('data-search-product'), 10), 0);
    return;
  }
  if (categoryBtn) {
    $('search-input').value = '';
    currentFilter = categoryBtn.getAttribute('data-search-category');
    setSearchOpen(false);
    showPage('shop');
    return;
  }
  if (filterBtn) {
    $('search-input').value = '';
    currentFilter = filterBtn.getAttribute('data-search-filter');
    setSearchOpen(false);
    showPage('shop');
    return;
  }
  if (clearBtn) {
    clearSearchAndBrowse();
    setSearchOpen(false);
  }
});
$('shop-grid').addEventListener('click', function(e) {
  var categoryBtn = e.target.closest('[data-search-category]');
  var clearBtn = e.target.closest('[data-search-clear]');
  if (categoryBtn) {
    $('search-input').value = '';
    currentFilter = categoryBtn.getAttribute('data-search-category');
    showPage('shop');
    return;
  }
  if (clearBtn) {
    clearSearchAndBrowse();
  }
});
$('cart-btn').addEventListener('click', toggleCart);
$('cart-close').addEventListener('click', toggleCart);
$('cart-overlay').addEventListener('click', toggleCart);
$('newsletter-btn').addEventListener('click', function() {
  var email = $('newsletter-email').value;
  if (!email || email.indexOf('@') < 0) { showToast('Please enter a valid email'); return; }
  $('newsletter-email').value = '';
  showToast('\u2713 Welcome to the inner circle!');
});
$('checkout-btn').addEventListener('click', function() {
  completeCheckout();
});
$('continue-btn').addEventListener('click', toggleCart);
$('qty-minus').addEventListener('click', function() { modalQty = Math.max(1, modalQty - 1); $('modal-qty').textContent = modalQty; });
$('qty-plus').addEventListener('click', function() { modalQty++; $('modal-qty').textContent = modalQty; });
$('account-signout-btn').addEventListener('click', function() {
  if (window.AetherAuth) AetherAuth.signOut();
  handleAuthStateChange();
  showPage('home');
  showToast('Signed out');
});
$('account-admin-link').addEventListener('click', function() { window.open('/admin', '_blank'); });
$('auth-tab-signin').addEventListener('click', function() { if (!authOwnerOnly) setAuthMode('signin'); });
$('auth-tab-signup').addEventListener('click', function() { if (!authOwnerOnly) setAuthMode('signup'); });
$('auth-close').addEventListener('click', closeAuthModal);
$('auth-overlay').addEventListener('click', function(e) { if (e.target === $('auth-overlay')) closeAuthModal(); });
$('auth-signin-submit').addEventListener('click', function() {
  var nextAction = authAfterAction;
  var result = AetherAuth.signIn(($('auth-signin-email').value || '').trim(), $('auth-signin-password').value || '');
  if (!result.ok) { showAuthError(result.message || 'Unable to sign in'); return; }
  migrateLegacyWishlist();
  closeAuthModal();
  handleAuthStateChange();
  if (nextAction === 'account') showPage('account');
  if (nextAction === 'admin') window.open('/admin', '_blank');
  if (nextAction === 'checkout') completeCheckout();
});
$('auth-signup-submit').addEventListener('click', function() {
  var nextAction = authAfterAction;
  var result = AetherAuth.signUp({
    name: ($('auth-signup-name').value || '').trim(),
    email: ($('auth-signup-email').value || '').trim(),
    password: $('auth-signup-password').value || ''
  });
  if (!result.ok) { showAuthError(result.message || 'Unable to create account'); return; }
  migrateLegacyWishlist();
  closeAuthModal();
  handleAuthStateChange();
  if (nextAction === 'checkout') completeCheckout();
  else showPage('account');
});
$('account-wishlist-grid').addEventListener('click', function(e) {
  var openBtn = e.target.closest('[data-open-product]');
  var removeBtn = e.target.closest('[data-remove-wishlist]');
  var item;
  if (openBtn) {
    openModal(parseInt(openBtn.getAttribute('data-open-product'), 10), parseInt(openBtn.getAttribute('data-open-variant'), 10) || 0);
    return;
  }
  if (!removeBtn) return;
  item = wishlist.find(function(x) { return x.key === removeBtn.getAttribute('data-remove-wishlist'); });
  if (!item) return;
  wishlist = wishlist.filter(function(x) { return x.key !== item.key; });
  saveWishlist();
  syncWishlistState();
  renderAccountPage();
  refreshVisibleProductGrids();
  updateModalWishlistButton();
  showToast('Removed from wishlist');
});

// Modal tabs
document.getElementById('modal-tabs').addEventListener('click', function(e) {
  var btn = e.target.closest('.modal-tab');
  if (!btn) return;
  var tab = btn.getAttribute('data-tab');
  document.querySelectorAll('.modal-tab').forEach(function(b) { b.classList.remove('active'); });
  document.querySelectorAll('.modal-tab-panel').forEach(function(p) { p.classList.remove('active'); });
  btn.classList.add('active');
  var panel = document.getElementById('tab-' + tab);
  if (panel) panel.classList.add('active');
});
$('modal-add-btn').addEventListener('click', function() {
  if (modalProductId === null) return;
  var p = products.find(function(x) { return x.id === modalProductId; });
  if (!p) return;
  var v = p.variants && p.variants[modalVariantIdx];
  addToCart(p, v, modalQty);
  closeModal();
});
$('modal-wishlist-btn').addEventListener('click', function() {
  var p = getCurrentModalProduct();
  if (!p) return;
  toggleWishlist(p, getCurrentModalVariant());
});
$('modal-overlay').addEventListener('click', function(e) {
  if (e.target === $('modal-overlay')) closeModal();
});
$('modal-color-btns').addEventListener('click', function(e) {
  var btn = e.target.closest('.modal-color-btn');
  if (!btn) return;
  e.preventDefault();
  e.stopPropagation();
  selectModalVariant(parseInt(btn.getAttribute('data-variant-idx'), 10) || 0);
});
$('modal-thumbs').addEventListener('click', function(e) {
  var thumb = e.target.closest('.modal-thumb');
  if (!thumb) return;
  e.preventDefault();
  e.stopPropagation();
  selectModalGalleryItem(parseInt(thumb.getAttribute('data-thumb-idx'), 10) || 0);
});
$('hero-dots').addEventListener('click', function(e) {
  var dot = e.target.closest('.hero-dot');
  if (!dot) return;
  e.preventDefault();
  e.stopPropagation();
  selectHeroDot(parseInt(dot.getAttribute('data-idx'), 10) || 0);
});
function syncBackToTopVisibility() {
  var btn = $('store-back-to-top');
  if (!btn) return;
  btn.classList.toggle('visible', window.scrollY > 320);
}
$('store-back-to-top').addEventListener('click', function() {
  window.scrollTo({ top: 0, behavior: 'smooth' });
});
window.addEventListener('scroll', syncBackToTopVisibility, { passive: true });
syncBackToTopVisibility();
document.addEventListener('keydown', function(e) {
  if (e.key === 'Escape') {
    closeModal();
    setSearchOpen(false);
  }
});

