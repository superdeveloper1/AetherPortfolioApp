// CART
// â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
function toggleCart() {
  $('cart-overlay').classList.toggle('open');
  $('cart-sidebar').classList.toggle('open');
}

function addToCart(prod, variant, qty) {
  qty = qty || 1;
  var key = prod.id + '_' + (variant ? variant.id : 'default');
  var ex  = cart.find(function(x) { return x.key === key; });
  if (ex) {
    ex.qty += qty;
  } else {
    cart.push({
      key:     key,
      id:      prod.id,
      variantId: variant && variant.id ? variant.id : '',
      name:    prod.name,
      price:   prod.price,
      color:   variant ? variant.color : '',
      hex:     variant ? variant.hex   : '#888',
      img:     variant ? getVariantMainImg(variant) : '',
      qty:     qty
    });
  }
  updateCartUI();
  showToast('\u2713 ' + prod.name + ' added to cart');
}

function removeFromCart(key) {
  cart = cart.filter(function(x) { return x.key !== key; });
  updateCartUI();
}

function changeQty(key, delta) {
  var item = cart.find(function(x) { return x.key === key; });
  if (!item) return;
  item.qty += delta;
  if (item.qty <= 0) removeFromCart(key);
  else updateCartUI();
}

function completeCheckout() {
  var result;
  if (!ensureSignedIn('Sign in to place your order and keep its status in your account.', { after: 'checkout' })) return;
  result = AetherAuth.createOrder({ items: cart });
  if (!result || !result.ok) {
    showToast((result && result.message) || 'Unable to place order');
    return;
  }
  cart = [];
  updateCartUI();
  toggleCart();
  renderAccountPage();
  showToast('\u2713 Order ' + result.order.id + ' placed');
}

function updateCartUI() {
  var total = 0, count = 0;
  cart.forEach(function(x) { total += x.price * x.qty; count += x.qty; });
  var badge = $('cart-badge');
  badge.textContent = count;
  badge.classList.toggle('show', count > 0);

  var el = $('cart-items');
  if (!cart.length) {
    el.innerHTML = '<div class="cart-empty"><div class="cart-empty-icon">&#128722;</div><span>Your cart is empty</span></div>';
    $('cart-footer').style.display = 'none';
    return;
  }
  el.innerHTML = '';
  cart.forEach(function(item) {
    var div = document.createElement('div');
    div.className = 'cart-item';
    var imgDiv = document.createElement('div');
    imgDiv.className = 'cart-item-img';
    if (item.img) {
      var img = document.createElement('img');
      img.src = item.img; img.alt = item.name;
      imgDiv.appendChild(img);
    } else {
      var sw = document.createElement('div');
      sw.className = 'cart-item-swatch';
      sw.style.background = hexToBg(item.hex || '#444');
      imgDiv.appendChild(sw);
    }
    div.appendChild(imgDiv);
    var info = document.createElement('div');
    info.className = 'cart-item-info';
    info.innerHTML = '<div class="cart-item-name">' + item.name + '</div>'
      + (item.color ? '<div class="cart-item-variant">' + item.color + '</div>' : '')
      + '<div class="cart-item-price">$' + item.price + '</div>';
    var qtyRow = document.createElement('div');
    qtyRow.className = 'cart-item-qty';
    var minusBtn = document.createElement('button');
    minusBtn.className = 'qty-btn'; minusBtn.textContent = '\u2212';
    minusBtn.addEventListener('click', (function(k) { return function() { changeQty(k, -1); }; })(item.key));
    var qtySpan = document.createElement('span');
    qtySpan.className = 'qty-num'; qtySpan.textContent = item.qty;
    var plusBtn = document.createElement('button');
    plusBtn.className = 'qty-btn'; plusBtn.textContent = '+';
    plusBtn.addEventListener('click', (function(k) { return function() { changeQty(k, 1); }; })(item.key));
    qtyRow.appendChild(minusBtn); qtyRow.appendChild(qtySpan); qtyRow.appendChild(plusBtn);
    info.appendChild(qtyRow);
    div.appendChild(info);
    var rmBtn = document.createElement('button');
    rmBtn.className = 'cart-item-remove'; rmBtn.textContent = '\u2715';
    rmBtn.addEventListener('click', (function(k) { return function() { removeFromCart(k); }; })(item.key));
    div.appendChild(rmBtn);
    el.appendChild(div);
  });

  $('cart-footer').style.display = 'block';
  var ship = total >= 150 ? 0 : 15;
  $('cart-subtotal').textContent = '$' + total.toFixed(0);
  $('cart-ship').textContent     = total >= 150 ? 'Free' : '$15';
  $('cart-total').textContent    = '$' + (total + ship).toFixed(0);
}
