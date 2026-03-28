// RENDER: NAV CATEGORIES
// â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
function renderNavCats() {
  var ul = $('nav-links');
  // Remove any previously added cat items
  ul.querySelectorAll('[data-cat]').forEach(function(el) { el.remove(); });
  // Insert before the last li (which doesn't exist â€” we append)
  categories.forEach(function(cat) {
    var li  = document.createElement('li');
    li.setAttribute('data-cat', cat.id);
    var a   = document.createElement('a');
    a.textContent = cat.name;
    a.addEventListener('click', (function(id) {
      return function() {
        currentFilter = id;
        showPage('shop');
        // Scroll shop grid into view after render
      };
    })(cat.id));
    li.appendChild(a);
    ul.appendChild(li);
  });
}

// â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
// RENDER: HOME CATEGORIES
// â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
function renderHomeCats() {
  var el = $('home-cats');
  el.innerHTML = '';
  categories.forEach(function(cat) {
    var count = products.filter(function(p) { return p.cat === cat.id; }).length;
    var div = document.createElement('div');
    div.className = 'cat-card';
    div.innerHTML = '<div class="cat-card-name serif">' + cat.name + '</div>'
      + '<div class="cat-card-count">' + count + ' products</div>';
    div.addEventListener('click', (function(id) {
      return function() { currentFilter = id; showPage('shop'); };
    })(cat.id));
    el.appendChild(div);
  });
}

// â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
// RENDER: FOOTER CATS
// â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
function renderFooterCats() {
  var el = $('footer-cats');
  el.innerHTML = '';
  categories.forEach(function(cat) {
    var li = document.createElement('li');
    var a  = document.createElement('a');
    a.textContent = cat.name;
    a.addEventListener('click', (function(id) {
      return function() {
        currentFilter = id;
        showPage('shop');
        // Scroll shop grid into view after render
      };
    })(cat.id));
    li.appendChild(a);
    el.appendChild(li);
  });
}

// â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
// RENDER: SHOP FILTERS
// â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
function renderFilters() {
  var el = $('shop-filters');
  el.innerHTML = '';
  function makeBtn(label, val) {
    var btn = document.createElement('button');
    btn.className = 'filter-btn' + (currentFilter === val ? ' active' : '');
    btn.textContent = label;
    btn.addEventListener('click', (function(v) {
      return function() { currentFilter = v; renderShop(); };
    })(val));
    el.appendChild(btn);
  }
  makeBtn('All', 'all');
  makeBtn('New Arrivals', 'new');
  categories.forEach(function(cat) { makeBtn(cat.name, cat.id); });
  makeBtn('On Sale', 'sale');
}

// â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
// RENDER: PRODUCT GRID
// â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
function getFirstImg(p) {
  // Only the main image shows on the product card carousel
  var v = p.variants && p.variants[0];
  if (!v) return '';
  if (v.mainImage) return v.mainImage;
  if (v.angleImages && v.angleImages[0]) return v.angleImages[0];
  if (v.images && v.images[0]) return v.images[0]; // legacy
  return '';
}
function getVariantMainImg(v) {
  if (!v) return '';
  if (v.mainImage) return v.mainImage;
  if (v.angleImages && v.angleImages[0]) return v.angleImages[0];
  if (v.images && v.images[0]) return v.images[0];
  return '';
}
function getVariantSurfaceBg(v) {
  if (!v) return '#444';
  if (v.surfaceBg) return hexToBg(v.surfaceBg);
  if (v.hex && String(v.hex).indexOf('img:') === 0) {
    return 'linear-gradient(135deg,#f2eee8 0%,#ddd5ca 100%)';
  }
  return hexToBg(v.hex || '#444');
}
function getFirstHex(p) {
  var v = p.variants && p.variants[0];
  return getVariantSurfaceBg(v);
}

function renderProductGrid(container, list) {
  container.innerHTML = '';
  list.forEach(function(p) {
    var card = document.createElement('div');
    card.className = 'product-card';
    card.id = 'pc-' + p.id;

    // Image
    var imgDiv = document.createElement('div');
    imgDiv.className = 'product-img';
    var imgInner = document.createElement('div');
    imgInner.className = 'product-img-inner';
    imgInner.id = 'pimg-' + p.id;
    var firstImg = getFirstImg(p);
    if (firstImg) {
      var img = document.createElement('img');
      img.src = firstImg; img.alt = p.name;
      imgInner.appendChild(img);
    } else {
      var colorBlock = document.createElement('div');
      colorBlock.className = 'color-block';
      colorBlock.style.background = getFirstHex(p);
      imgInner.appendChild(colorBlock);
    }
    imgDiv.appendChild(imgInner);

    // Badge
    if (p.badge) {
      var badge = document.createElement('span');
      badge.className = 'product-badge badge-' + p.badge;
      badge.textContent = p.badge === 'new' ? 'New' : 'Sale';
      imgDiv.appendChild(badge);
    }

    // Action buttons
    var actions = document.createElement('div');
    actions.className = 'product-actions';
    var cartBtn = document.createElement('button');
    cartBtn.className = 'action-btn';
    cartBtn.textContent = '\uD83D\uDED2';
    cartBtn.addEventListener('click', (function(prod) {
      return function(e) {
        e.stopPropagation();
        addToCart(prod, prod.variants && prod.variants[0], 1);
      };
    })(p));
    var wishBtn = document.createElement('button');
    wishBtn.className = 'action-btn';
    updateCardWishlistButton(wishBtn, p, p.variants && p.variants[0]);
    wishBtn.addEventListener('click', (function(prod, btn) {
      return function(e) {
        e.stopPropagation();
        toggleWishlist(prod, prod.variants && prod.variants[0]);
        updateCardWishlistButton(btn, prod, prod.variants && prod.variants[0]);
      };
    })(p, wishBtn));
    actions.appendChild(cartBtn);
    actions.appendChild(wishBtn);
    imgDiv.appendChild(actions);
    card.appendChild(imgDiv);

    // Info
    var info = document.createElement('div');
    info.className = 'product-info';
    var stars = '\u2605'.repeat(p.rating || 5) + '\u2606'.repeat(5 - (p.rating || 5));
    info.innerHTML = '<div class="product-cat">' + p.cat + '</div>'
      + '<div class="product-name">' + p.name + '</div>'
      + '<div class="product-price-row"><span class="product-price">$' + p.price + '</span>'
      + (p.oldPrice ? '<span class="product-price-old">$' + p.oldPrice + '</span>' : '')
      + '</div>'
      + '<div class="product-stars">' + stars + '</div>';

    // Color swatches
    if (p.variants && p.variants.length > 1) {
      var swatchRow = document.createElement('div');
      swatchRow.className = 'swatch-row';
      p.variants.slice(0, 6).forEach(function(v, vi) {
        var sw = document.createElement('div');
        sw.className = 'swatch';
        sw.title = v.color;
        sw.style.background = hexToBg(v.hex);
        if (vi === 0) sw.classList.add('active');
        sw.addEventListener('click', (function(prod, vidx, innerEl, swatchEl, swatchWrap) {
          return function(e) {
            e.stopPropagation();
            if (!prod || !prod.variants) return;
            var vv    = prod.variants[vidx];
            if (!innerEl) return;
            innerEl.innerHTML = '';
            if (swatchWrap) {
              swatchWrap.querySelectorAll('.swatch').forEach(function(x) { x.classList.remove('active'); });
            }
            swatchEl.classList.add('active');
            var mainImg = getVariantMainImg(vv);
            if (mainImg) {
              var img = document.createElement('img');
              img.src = mainImg; img.alt = vv.color || '';
              innerEl.appendChild(img);
            } else {
              var cb = document.createElement('div');
              cb.className = 'color-block';
              cb.style.background = getVariantSurfaceBg(vv);
              innerEl.appendChild(cb);
            }
          };
        })(p, vi, imgInner, sw, swatchRow));
        swatchRow.appendChild(sw);
      });
      info.appendChild(swatchRow);
    }
    card.appendChild(info);

    // Add to cart button
    var atcBtn = document.createElement('button');
    atcBtn.className = 'add-to-cart';
    atcBtn.textContent = 'Add to Cart';
    atcBtn.addEventListener('click', (function(prod) {
      return function(e) {
        e.stopPropagation();
        addToCart(prod, prod.variants && prod.variants[0], 1);
      };
    })(p));
    card.appendChild(atcBtn);

    // Open modal on card click
    card.addEventListener('click', (function(pid) {
      return function() { openModal(pid, 0); };
    })(p.id));

    container.appendChild(card);
  });
}

// â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
// SHOP PAGE
// â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
function getFiltered() {
  if (currentFilter === 'all')  return products;
  if (currentFilter === 'new')  return products.filter(function(p) { return p.badge === 'new'; });
  if (currentFilter === 'sale') return products.filter(function(p) { return p.badge === 'sale'; });
  return products.filter(function(p) { return p.cat === currentFilter; });
}

function renderShop() {
  renderFilters();
  if (typeof normalizeSearchTerm === 'function' && normalizeSearchTerm((($('search-input') || {}).value || ''))) {
    renderSearchResultsGrid((($('search-input') || {}).value || ''));
    return;
  }
  renderProductGrid($('shop-grid'), getFiltered());
}

