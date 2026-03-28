function renderAll() {
  renderNavCats();
  renderHomeCats();
  renderFooterCats();
  renderProductGrid($('featured-grid'), products.slice(0, 8));
  initHeroCarousel();
  if (document.getElementById('page-shop').classList.contains('active')) {
    if (typeof normalizeSearchTerm === 'function' && normalizeSearchTerm((($('search-input') || {}).value || ''))) {
      renderSearchResultsGrid((($('search-input') || {}).value || ''));
    } else {
      renderShop();
    }
  }
}

// â”€â”€ HERO CAROUSEL â”€â”€
var heroIdx = 0;
var heroSlides = [];
var heroTimer = null;


function initHeroCarousel() {
  var carousel = $('hero-carousel');
  var dotsEl   = $('hero-dots');
  clearInterval(heroTimer); // Ensure no timer race conditions
  if (!carousel || !dotsEl) return;

  heroIdx = 0;

  // Prefer products with images, fall back to all products
  var withImgs = products.filter(function(p) {
    var v = p.variants && p.variants[0];
    return v && (v.mainImage || (v.angleImages && v.angleImages[0]));
  });
  heroSlides = (withImgs.length >= 2 ? withImgs : products).slice(0, 6);

  if (!heroSlides.length) return;

  // Remove all old slides and dots
  carousel.querySelectorAll('.hero-slide').forEach(function(s) { s.remove(); });
  dotsEl.innerHTML = '';
  
  // Ensure dots container is visible and clickable
  dotsEl.style.display = 'flex';
  dotsEl.style.pointerEvents = 'auto';
  dotsEl.style.zIndex = '200';

  heroSlides.forEach(function(p, i) {
    var slide = document.createElement('div');
    slide.className = 'hero-slide' + (i === 0 ? ' active' : '');

    var v    = (p.variants && p.variants[0]) || {};
    var img  = v.mainImage || (v.angleImages && v.angleImages[0]) || (v.images && v.images[0]) || '';

    if (img) {
      // Pre-set gradient so slide is never black while image loads or fails
      var rawHex2 = (v.hex||'').split('|')[0].split(',')[0].replace('img:','').trim();
      var preColor = /^#[0-9a-fA-F]{3,8}$/.test(rawHex2) ? rawHex2 : '#c9a96e';
      slide.style.background = 'linear-gradient(150deg,' + preColor + ' 0%,#0a0a0a 75%)';
      var imgEl = document.createElement('img');
      imgEl.src = img; imgEl.alt = p.name;
      imgEl.onerror = (function(sl, imgEl2) {
        return function() { if (imgEl2.parentNode) imgEl2.parentNode.removeChild(imgEl2); };
      })(slide, imgEl);
      slide.appendChild(imgEl);
    } else if (v.hex && v.hex.indexOf('img:') === 0) {
      var imgEl2 = document.createElement('img');
      imgEl2.src = v.hex.slice(4); imgEl2.alt = p.name;
      imgEl2.style.cssText = 'width:100%;height:100%;object-fit:cover;display:block';
      slide.appendChild(imgEl2);
    } else {
      var rawHex = (v.hex || '');
      if (rawHex.indexOf('|') > -1) rawHex = rawHex.split('|')[0];
      if (rawHex.indexOf(',') > -1) rawHex = rawHex.split(',')[0];
      rawHex = rawHex.replace('img:', '').trim();
      var baseColor = /^#[0-9a-fA-F]{3,8}$/.test(rawHex) ? rawHex : '#c9a96e';
      // Bold full-bleed color - each slide clearly distinct
      slide.style.background = 'linear-gradient(135deg,' + baseColor + ' 0%,' + baseColor + 'aa 50%,#0a0a0a 100%)';
      var icon = document.createElement('div');
      icon.style.cssText = 'position:absolute;inset:0;display:flex;flex-direction:column;gap:16px;align-items:center;justify-content:center;font-size:clamp(80px,15vw,160px);opacity:.25;user-select:none;color:#fff';
      icon.textContent = '\u25C8';
      var nameTag = document.createElement('div');
      nameTag.style.cssText = 'position:absolute;bottom:80px;left:40px;font-family:Georgia,serif;font-size:clamp(20px,3vw,36px);color:#fff;font-weight:bold;text-shadow:0 2px 8px rgba(0,0,0,.5);pointer-events:none;z-index:5;max-width:60%';
      nameTag.textContent = p.name;
      slide.appendChild(icon);
      slide.appendChild(nameTag);
    }

    carousel.insertBefore(slide, dotsEl);

    var dot = document.createElement('button');
    dot.className = 'hero-dot' + (i === 0 ? ' active' : '');
    dot.type = 'button';
    dot.setAttribute('aria-label', 'Slide ' + (i + 1));
    dot.setAttribute('data-idx', i);
    dot.onclick = (function(idx) {
      return function(e) {
        if (e) {
          e.preventDefault();
          e.stopPropagation();
        }
        selectHeroDot(idx);
      };
    })(i);
    
    dotsEl.appendChild(dot);
  });

  // Update badge for slide 0
  updateHeroBadge(0);

  // Arrow buttons
  var prevBtn = $('hero-prev'), nextBtn = $('hero-next');
  if (prevBtn) prevBtn.onclick = function() { gotoSlide((heroIdx - 1 + heroSlides.length) % heroSlides.length); };
  if (nextBtn) nextBtn.onclick = function() { gotoSlide((heroIdx + 1) % heroSlides.length); };

  // Badge click â†’ open modal
  var badge = $('hero-badge');
  if (badge) badge.onclick = function() { if (heroSlides[heroIdx]) openModal(heroSlides[heroIdx].id, 0); };

  // Auto-advance every 4s
  startHeroTimer();

  // Pause on hover
  var heroRight = carousel.closest('.hero-right');
  if (heroRight && !heroRight.dataset.bound) {
    heroRight.addEventListener('mouseenter', function() { clearInterval(heroTimer); });
    heroRight.addEventListener('mouseleave', startHeroTimer);
    heroRight.dataset.bound = 'true';
  }
}

function gotoSlide(idx) {
  var carousel = $('hero-carousel');
  if (!carousel) return;
  carousel.querySelectorAll('.hero-slide').forEach(function(s, i) {
    s.classList.toggle('active', i === idx);
    s.style.opacity = (i === idx) ? '1' : '0';
    s.style.zIndex  = (i === idx) ? '2' : '1';
  });
  carousel.querySelectorAll('.hero-dot').forEach(function(d, i) { d.classList.toggle('active', i === idx); });
  heroIdx = idx;
  updateHeroBadge(idx);
  startHeroTimer();
}

function updateHeroBadge(idx) {
  var p     = heroSlides[idx];
  var badge = $('hero-badge');
  if (!badge || !p) return;
  badge.style.display = 'block';
  $('hero-badge-cat').textContent   = p.cat || '';
  $('hero-badge-name').textContent  = p.name || '';
  $('hero-badge-price').textContent = '$' + p.price;
}

function startHeroTimer() {
  clearInterval(heroTimer);
  if (heroSlides.length > 1) {
    heroTimer = setInterval(function() {
      gotoSlide((heroIdx + 1) % heroSlides.length);
    }, 4000);
  }
}

var INFO_PAGES = {
  'fl-about': {
    title: 'About &AElig;THER',
    body: '<p>&AElig;THER was founded in 2019 with a single conviction: that the objects surrounding us shape how we think, feel, and live.</p><h3>Our Philosophy</h3><p>Every piece is chosen for its ability to improve with age, tell a story, and hold meaning beyond its function. We work with makers who understand materials, honour process, and build things that last.</p><h3>Where We Work</h3><p>Our team is based in New York, with sourcing partners across Copenhagen, Kyoto, Oaxaca, and Marrakech. We visit every workshop before we carry their work.</p><h3>Our Promise</h3><ul><li>No fast-fashion furniture. No disposable objects.</li><li>Every item is photographed and described honestly.</li><li>We stand behind everything we sell, indefinitely.</li></ul>'
  },
  'fl-makers': {
    title: 'Our Makers',
    body: '<p>The people who make our products are collaborators, chosen for skill, integrity, and vision.</p><h3>Studio Ferro &mdash; Copenhagen</h3><p>Three-generation family atelier specialising in architectural lighting and furniture hardware. All pieces are hand-forged and patinated by hand.</p><h3>Atelier Nishida &mdash; Kyoto</h3><p>Wheel-thrown ceramic studio. Known for restraint, asymmetry, and exceptional glazework.</p><h3>Casa Textil &mdash; Oaxaca</h3><p>Women-led cooperative of backstrap loom weavers working with natural dyes and merino wool.</p><h3>Travert &amp; Co &mdash; Burgundy</h3><p>Natural stone sourcing and fabrication from abandoned European quarries.</p>'
  },
  'fl-sustain': {
    title: 'Sustainability',
    body: '<p>Sustainability at &AElig;THER is a constraint we design around from the beginning.</p><h3>Materials</h3><ul><li>No virgin plastics in any product or packaging.</li><li>All wood from FSC-certified or reclaimed stock.</li><li>Textiles dyed with non-toxic, biodegradable pigments.</li></ul><h3>Shipping</h3><ul><li>All packaging is recycled cardboard and paper wrap.</li><li>Carbon-offset shipping on all domestic orders.</li></ul><h3>End of Life</h3><p>We offer a take-back programme for any &AElig;THER product at end of life. Contact us to arrange a return.</p><h3>Our Goal</h3><p>Net-zero operational carbon by 2027. We publish our annual impact report every January.</p>'
  },
  'fl-shipping': {
    title: 'Shipping & Returns',
    body: '<h3>Domestic Shipping (USA)</h3><ul><li>Free standard shipping on orders over $150.</li><li>Standard delivery: 4-7 business days &mdash; $15.</li><li>Express delivery: 1-2 business days &mdash; $28.</li><li>White-glove delivery for furniture &mdash; $95.</li></ul><h3>International Shipping</h3><ul><li>We ship to 42 countries worldwide.</li><li>Delivery: 7-14 business days.</li><li>Free international shipping on orders over $400.</li></ul><h3>Returns</h3><ul><li>30-day returns on all items in original condition.</li><li>Free return shipping on domestic orders.</li><li>Custom and made-to-order pieces are non-returnable.</li></ul><h3>Damaged Items</h3><p>If your order arrives damaged, photograph it within 48 hours and email returns@aether.com. We will arrange a replacement or full refund immediately.</p>'
  },
  'fl-faq': {
    title: 'Frequently Asked Questions',
    body: '<h3>How do I track my order?</h3><p>Once your order ships you will receive a confirmation email with a tracking number.</p><h3>Can I change or cancel my order?</h3><p>Orders can be modified within 2 hours of placement. Contact orders@aether.com immediately.</p><h3>Do you offer gift wrapping?</h3><p>Yes. Select gift wrapping at checkout for signature tissue paper, ribbon, and an optional handwritten note card. Gift wrapping is $8 per item.</p><h3>Do you have a showroom?</h3><p>Our New York showroom is open by appointment at 141 Hudson Street, Tribeca. Email showroom@aether.com to schedule a visit.</p><h3>Do you offer trade pricing?</h3><p>Yes. Designers and architects can apply for a trade account at trade@aether.com. Trade pricing is 20% below retail.</p>'
  },
  'fl-contact': {
    title: 'Contact Us',
    body: '<p>We typically respond within one business day.</p><h3>Email Us Directly</h3><ul><li>General: hello@aether.com</li><li>Orders: orders@aether.com</li><li>Returns: returns@aether.com</li><li>Trade: trade@aether.com</li><li>Press: press@aether.com</li></ul><h3>Send a Message</h3><div class="info-contact-form"><input type="text" id="cf-name" placeholder="Your name"><input type="email" id="cf-email" placeholder="Email address"><input type="text" id="cf-subject" placeholder="Subject"><textarea id="cf-msg" placeholder="Your message..."></textarea><button type="button" onclick="submitContactForm()">Send Message</button></div>'
  }
};

function openInfoPage(key) {
  var page = INFO_PAGES[key]; if (!page) return;
  $('info-modal-body').innerHTML = '<h2>' + page.title + '</h2>' + page.body;
  $('info-overlay').classList.add('open');
  document.body.style.overflow = 'hidden';
}
function closeInfoModal() {
  $('info-overlay').classList.remove('open');
  document.body.style.overflow = '';
}
function submitContactForm() {
  var name = document.getElementById('cf-name');
  var email = document.getElementById('cf-email');
  var msg = document.getElementById('cf-msg');
  if (!name || !name.value.trim() || !email || !email.value.trim() || !msg || !msg.value.trim()) {
    showToast('Please fill in all fields');
    return;
  }
  $('info-modal-body').innerHTML = '<h2>Message Sent</h2><p style="color:var(--mut);line-height:1.75">Thank you for reaching out. We will be in touch within one business day.</p>';
}
var _imc = $('info-modal-close'); if(_imc) _imc.addEventListener('click', closeInfoModal);
var _iov = $('info-overlay'); if(_iov) _iov.addEventListener('click', function(e) { if (e.target === this) closeInfoModal(); });

;['fl-about','fl-makers','fl-sustain','fl-shipping','fl-faq','fl-contact'].forEach(function(id) {
  var el = $(id); if (el) el.addEventListener('click', function() { openInfoPage(id); });
});
