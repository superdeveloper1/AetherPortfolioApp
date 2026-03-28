function openModal(pid, vi) {
  var p = products.find(function(x) { return x.id === pid; });
  if (!p) return;
  setSearchOpen(false);
  modalProductId  = pid;
  modalVariantIdx = vi || 0;
  modalQty        = 1;

  $('modal-cat').textContent  = p.cat;
  $('modal-name').textContent = p.name;
  $('modal-price').textContent = '$' + p.price;
  var oldEl = $('modal-old-price');
  if (p.oldPrice) { oldEl.textContent = '$' + p.oldPrice; oldEl.style.display = 'inline'; }
  else { oldEl.style.display = 'none'; }
  $('modal-desc').textContent = p.desc || '';

  // See more / see less â€” only show if text actually overflows 3 lines
  var descEl = $('modal-desc');
  var seeBtn = $('see-more-btn');
  descEl.classList.remove('clamped');
  seeBtn.style.display = 'none';
  seeBtn.textContent = 'See more \u2193';
  // Measure after browser renders: clamp then check if content was cut
  requestAnimationFrame(function() {
    descEl.classList.add('clamped');
    requestAnimationFrame(function() {
      var overflows = descEl.scrollHeight > descEl.clientHeight + 2;
      if (!overflows) {
        descEl.classList.remove('clamped');
        seeBtn.style.display = 'none';
      } else {
        seeBtn.style.display = 'block';
      }
      seeBtn.onclick = function() {
        var expanded = !descEl.classList.contains('clamped');
        descEl.classList.toggle('clamped', expanded);
        seeBtn.textContent = expanded ? 'See more \u2193' : 'See less \u2191';
      };
    });
  });
  $('modal-qty').textContent  = 1;

  // Reset tabs to Overview
  document.querySelectorAll('.modal-tab').forEach(function(b) { b.classList.remove('active'); });
  document.querySelectorAll('.modal-tab-panel').forEach(function(p2) { p2.classList.remove('active'); });
  var firstTab = document.querySelector('.modal-tab[data-tab="overview"]');
  if (firstTab) firstTab.classList.add('active');
  var overviewPanel = $('tab-overview');
  if (overviewPanel) overviewPanel.classList.add('active');

  // Features tab
  var featList = $('modal-features-list');
  var feats = p.features || [];
  if (featList) {
    featList.innerHTML = '';
    feats.forEach(function(f) {
      var li = document.createElement('li');
      li.textContent = f;
      featList.appendChild(li);
    });
  }

  // Details tab (specs + care)
  var specsEl = $('modal-specs'); var specsWrap = $('modal-specs-wrap');
  var careEl  = $('modal-care');  var careWrap  = $('modal-care-wrap');
  if (p.specs) { specsEl.textContent = p.specs; specsWrap.style.display = 'block'; }
  else { specsWrap.style.display = 'none'; }
  if (p.care)  { careEl.textContent  = p.care;  careWrap.style.display  = 'block'; }
  else { careWrap.style.display = 'none'; }

  // Show/hide Features and Details tabs only if content exists
  var featTabBtn = document.querySelector('.modal-tab[data-tab="features"]');
  var detTabBtn  = document.querySelector('.modal-tab[data-tab="details"]');
  if (featTabBtn) featTabBtn.style.display = feats.length > 0 ? '' : 'none';
  if (detTabBtn)  detTabBtn.style.display  = (p.specs || p.care) ? '' : 'none';

  // Shoe size chart
  var isShoe = isShoeProduct(p);
  var sizeTabBtn  = $('tab-size-btn');
  var sizeWrap    = $('modal-size-wrap');
  if (sizeTabBtn) sizeTabBtn.style.display = isShoe ? '' : 'none';
  if (sizeWrap)   sizeWrap.style.display   = isShoe ? 'block' : 'none';
  if (isShoe) { renderSizeChart(); renderSizeSelector(); }

  // Color variant buttons
  var varEl = $('modal-variants');
  var btnsEl = $('modal-color-btns');
  var nameEl = $('modal-color-name');
  btnsEl.innerHTML = '';
  if (p.variants && p.variants.length > 1) {
    varEl.style.display = 'block';
    if (nameEl) nameEl.textContent = p.variants[modalVariantIdx] ? p.variants[modalVariantIdx].color : '';
    p.variants.forEach(function(v, i) {
      var btn = document.createElement('button');
      btn.className = 'modal-color-btn' + (i === modalVariantIdx ? ' active' : '');
      btn.type = 'button';
      btn.title = v.color;
      btn.setAttribute('data-variant-idx', i);
      btn.style.background = hexToBg(v.hex);
      btn.onclick = (function(idx) {
        return function(e) {
          if (e) {
            e.preventDefault();
            e.stopPropagation();
          }
          selectModalVariant(idx);
        };
      })(i);
      btnsEl.appendChild(btn);
    });
  } else {
    varEl.style.display = 'none';
  }

  renderModalGallery(p, modalVariantIdx);
  updateModalWishlistButton();
  renderRelated(p);
  var modalOverlay = $('modal-overlay');
  if (modalOverlay) {
    modalOverlay.classList.add('open');
  }
}

function setModalMainDisplay(mainEl, src, hex, surfaceBg, altText, isVideo, isModel) {
  mainEl.innerHTML = '';
  if (isModel) {
    var wrap = document.createElement('div');
    wrap.className = 'modal-viewer-wrap';
    // Detect Sketchfab embed vs direct .glb/.gltf
    var isSketchfab = src.indexOf('sketchfab.com') > -1;
    if (isSketchfab) {
      // Normalize to embed URL
      var sfEmbed = src.replace('sketchfab.com/models/', 'sketchfab.com/models/').replace('/embed', '') + '/embed';
      var sfWrap = document.createElement('div');
      sfWrap.className = 'sketchfab-wrap';
      sfWrap.style.cssText = 'width:100%;height:100%;min-height:300px';
      var sfFrame = document.createElement('iframe');
      sfFrame.src = sfEmbed + '?autospin=0&ui_theme=dark&ui_infos=0&ui_watermark=0';
      sfFrame.style.cssText = 'width:100%;height:100%;min-height:300px;border:none';
      sfFrame.allow = 'autoplay; fullscreen; xr-spatial-tracking';
      sfWrap.appendChild(sfFrame);
      wrap.appendChild(sfWrap);
    } else {
      // Native model-viewer for .glb / .gltf
      var mv = document.createElement('model-viewer');
      mv.setAttribute('src', src);
      mv.setAttribute('camera-controls', '');
      mv.setAttribute('auto-rotate', '');
      mv.setAttribute('shadow-intensity', '1');
      mv.setAttribute('environment-image', 'neutral');
      mv.setAttribute('exposure', '0.8');
      mv.style.cssText = 'width:100%;height:100%;min-height:300px;background:#111';
      wrap.appendChild(mv);
      var hint = document.createElement('div');
      hint.className = 'modal-viewer-hint';
      hint.textContent = '\u27F3 Drag to rotate \u00B7 Scroll to zoom';
      wrap.appendChild(hint);
    }
    mainEl.appendChild(wrap);
    return;
  }
  if (isVideo) {
    // Embed video
    var videoUrl = src;
    // Convert YouTube/Vimeo to embed
    var ytMatch = videoUrl.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/)([^&?]+)/);
    var vmMatch = videoUrl.match(/vimeo\.com\/(\d+)/);
    if (ytMatch) {
      var iframe = document.createElement('iframe');
      iframe.src = 'https://www.youtube.com/embed/' + ytMatch[1] + '?autoplay=0';
      iframe.style.cssText = 'width:100%;height:100%;min-height:300px;border:none';
      iframe.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope';
      iframe.allowFullscreen = true;
      mainEl.appendChild(iframe);
    } else if (vmMatch) {
      var iframe = document.createElement('iframe');
      iframe.src = 'https://player.vimeo.com/video/' + vmMatch[1];
      iframe.style.cssText = 'width:100%;height:100%;min-height:300px;border:none';
      iframe.allow = 'autoplay; fullscreen; picture-in-picture';
      mainEl.appendChild(iframe);
    } else {
      // Direct mp4
      var video = document.createElement('video');
      video.src = videoUrl;
      video.controls = true;
      video.style.cssText = 'width:100%;height:100%;min-height:300px;object-fit:cover';
      mainEl.appendChild(video);
    }
    return;
  }
  if (src) {
    var img = document.createElement('img');
    img.src = src; img.alt = altText || '';
    mainEl.appendChild(img);
  } else {
    var fill = document.createElement('div');
    fill.className = 'color-fill';
    fill.style.cssText = 'width:100%;min-height:300px;background:' + (surfaceBg || hexToBg(hex || '#444'));
    mainEl.appendChild(fill);
  }
}

function decorateModalMainDisplay(mainEl, variant) {
  var badge;
  var swatch;
  var text;
  var label;
  if (!mainEl || !variant) return;
  badge = document.createElement('div');
  badge.className = 'modal-main-badge';
  swatch = document.createElement('span');
  swatch.className = 'modal-main-badge-swatch';
  swatch.style.background = hexToBg(variant.hex || '#444');
  text = document.createElement('span');
  text.className = 'modal-main-badge-text';
  text.textContent = variant.color || 'Variant';
  badge.appendChild(swatch);
  badge.appendChild(text);
  mainEl.appendChild(badge);
  label = document.createElement('div');
  label.className = 'modal-main-variant-label';
  label.textContent = variant.color || 'Variant';
  mainEl.appendChild(label);
}

function applyModalVariantTheme(variant) {
  var gallery = $('modal').querySelector('.modal-gallery');
  var mainEl = $('modal-main-img');
  var bg = getVariantSurfaceBg(variant);
  if (gallery) {
    gallery.style.background = 'linear-gradient(rgba(10,10,10,.18), rgba(10,10,10,.18)), ' + bg;
    gallery.style.boxShadow = 'inset 0 0 0 1px rgba(255,255,255,.06)';
  }
  if (mainEl) {
    mainEl.style.background = bg;
  }
}

function renderModalGallery(p, vi) {
  var v      = (p.variants && p.variants[vi]) || { hex: '#444' };
  var mainEl   = $('modal-main-img');
  var thumbsEl = $('modal-thumbs');
  var surfaceBg = getVariantSurfaceBg(v);

  // Gather all media for this variant
  var mainSrc    = v.mainImage || (v.images && v.images[0]) || '';
  var angleSrcs  = v.angleImages || (v.images ? v.images.slice(1) : []);
  var videoSrc   = v.video || '';
  var hasMedia   = mainSrc || angleSrcs.length > 0 || videoSrc;

  // Show main image first
  applyModalVariantTheme(v);
  setModalMainDisplay(mainEl, mainSrc, v.hex, surfaceBg, p.name, false, false);
  decorateModalMainDisplay(mainEl, v);

  // Build thumbnail strip
  thumbsEl.innerHTML = '';
  var modelSrc = v.model || '';
  var thumbItems = []; // {src, isVideo, isModel}
  if (mainSrc)   thumbItems.push({ src: mainSrc, isVideo: false, isModel: false });
  angleSrcs.forEach(function(s) { thumbItems.push({ src: s, isVideo: false, isModel: false }); });
  if (videoSrc)  thumbItems.push({ src: videoSrc, isVideo: true, isModel: false });
  if (modelSrc)  thumbItems.push({ src: modelSrc, isVideo: false, isModel: true });

  if (thumbItems.length > 1) {
    thumbsEl.style.display = 'flex';
    thumbItems.forEach(function(item, i) {
      var thumb = document.createElement('div');
      thumb.className = 'modal-thumb' + (i === 0 ? ' active' : '');

      if (item.isModel) {
        // 3D model thumbnail
        thumb.classList.add('is-model-thumb');
        var mt = document.createElement('div');
        mt.className = 'mdl-thumb-icon';
        mt.innerHTML = '<span>&#9672;</span><span class="mdl-thumb-lbl">3D</span>';
        thumb.appendChild(mt);
      } else if (item.isVideo) {
        // Video thumbnail â€” try YouTube preview image
        var ytM = item.src.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/)([^&?]+)/);
        if (ytM) {
          var ytImg = document.createElement('img');
          ytImg.src = 'https://img.youtube.com/vi/' + ytM[1] + '/mqdefault.jpg';
          ytImg.style.cssText = 'width:100%;height:100%;object-fit:cover';
          thumb.appendChild(ytImg);
          var playBadge = document.createElement('div');
          playBadge.style.cssText = 'position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font-size:16px;color:#fff;text-shadow:0 1px 4px rgba(0,0,0,.8)';
          playBadge.textContent = '\u25B6';
          thumb.appendChild(playBadge);
        } else {
          var vt = document.createElement('div');
          vt.style.cssText = 'width:100%;height:100%;background:#1a1a1a;display:flex;align-items:center;justify-content:center;font-size:18px;color:rgba(255,255,255,.7)';
          vt.textContent = '\u25B6';
          thumb.appendChild(vt);
        }
      } else {
        var tImg = document.createElement('img');
        tImg.src = item.src;
        thumb.appendChild(tImg);
      }

      thumb.setAttribute('data-thumb-idx', i);
      thumb.onclick = (function(idx) {
        return function(e) {
          if (e) {
            e.preventDefault();
            e.stopPropagation();
          }
          selectModalGalleryItem(idx);
        };
      })(i);
      thumbsEl.appendChild(thumb);
    });
  } else {
    thumbsEl.style.display = 'none';
  }
  modalGalleryItems = thumbItems.slice();
  modalActiveThumbIdx = 0;
}

function renderRelated(currentProduct) {
  var wrap = $('modal-related');
  var grid = $('modal-related-grid');
  if (!wrap || !grid) return;

  // Only show products from the same category
  var others = products.filter(function(p) {
    return p.id !== currentProduct.id && p.cat === currentProduct.cat;
  });

  others.forEach(function(p) {
    p._score = 0;
    if (p.badge && p.badge === currentProduct.badge) p._score += 1;
    // fuzzy name overlap â€” shared word of 4+ chars
    var curWords = (currentProduct.name || '').toLowerCase().split(/\W+/);
    var pWords   = (p.name || '').toLowerCase().split(/\W+/);
    curWords.forEach(function(w) {
      if (w.length >= 4 && pWords.indexOf(w) > -1) p._score += 2;
    });
    p._score += Math.random() * 0.4; // tiebreaker
  });

  // Sort descending, take top 3
  others.sort(function(a, b) { return b._score - a._score; });
  var picks = others.slice(0, 3);

  if (!picks.length) { wrap.style.display = 'none'; return; }

  grid.innerHTML = '';
  picks.forEach(function(p) {
    var v   = p.variants && p.variants[0];
    var img = v && (v.mainImage || (v.angleImages && v.angleImages[0]) || (v.images && v.images[0]));
    var hex = hexToBg(v && v.hex || '#444');

    var card = document.createElement('div');
    card.className = 'related-card';

    var imgDiv = document.createElement('div');
    imgDiv.className = 'related-card-img';
    if (img) {
      var imgEl = document.createElement('img');
      imgEl.src = img; imgEl.alt = p.name;
      imgDiv.appendChild(imgEl);
    } else {
      var swatch = document.createElement('div');
      swatch.className = 'rc-swatch';
      swatch.style.background = hex;
      imgDiv.appendChild(swatch);
    }

    var info = document.createElement('div');
    info.className = 'related-card-info';
    var nameEl = document.createElement('div');
    nameEl.className = 'related-card-name';
    nameEl.textContent = p.name;
    var priceEl = document.createElement('div');
    priceEl.className = 'related-card-price';
    priceEl.textContent = '$' + p.price;
    info.appendChild(nameEl);
    info.appendChild(priceEl);

    card.appendChild(imgDiv);
    card.appendChild(info);

    card.addEventListener('click', (function(pid) {
      return function() { openModal(pid, 0); };
    })(p.id));

    grid.appendChild(card);
  });

  wrap.style.display = 'block';
}

function closeModal() {
  $('modal-overlay').classList.remove('open');
  modalProductId = null;
}

function selectModalVariant(idx) {
  var p = products.find(function(x) { return x.id === modalProductId; });
  var btnsEl = $('modal-color-btns');
  var nameEl = $('modal-color-name');
  if (!p || !p.variants || !p.variants[idx]) return;
  modalVariantIdx = idx;
  if (btnsEl) {
    btnsEl.querySelectorAll('.modal-color-btn').forEach(function(b, i) {
      b.classList.toggle('active', i === modalVariantIdx);
    });
  }
  if (nameEl) nameEl.textContent = p.variants[modalVariantIdx].color || '';
  renderModalGallery(p, modalVariantIdx);
  updateModalWishlistButton();
}

function selectModalGalleryItem(idx) {
  var p = products.find(function(x) { return x.id === modalProductId; });
  var v = p && p.variants ? p.variants[modalVariantIdx] : null;
  var item = modalGalleryItems[idx];
  var thumbsEl = $('modal-thumbs');
  if (!p || !v || !item) return;
  setModalMainDisplay($('modal-main-img'), item.src, v.hex, getVariantSurfaceBg(v), p.name, item.isVideo, item.isModel);
  decorateModalMainDisplay($('modal-main-img'), v);
  modalActiveThumbIdx = idx;
  if (thumbsEl) {
    thumbsEl.querySelectorAll('.modal-thumb').forEach(function(x, i) {
      x.classList.toggle('active', i === modalActiveThumbIdx);
    });
  }
}

function selectHeroDot(idx) {
  gotoSlide(idx);
}


// â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
// SHOE SIZE CHART
// â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
var SHOE_KEYWORDS = ['shoe','shoes','sneaker','sneakers','boot','boots','loafer','loafers','mule','mules','sandal','sandals','slipper','slippers','heel','heels','oxford','derby','brogue','trainer','trainers','pump','pumps','wedge','clog'];

var SHOE_SIZES = [
  {eu:'35', uk:'2.5', us_w:'5',   us_m:'3',   cm:'22'},
  {eu:'36', uk:'3.5', us_w:'6',   us_m:'4',   cm:'22.5'},
  {eu:'37', uk:'4',   us_w:'6.5', us_m:'4.5', cm:'23'},
  {eu:'38', uk:'5',   us_w:'7.5', us_m:'5.5', cm:'23.5'},
  {eu:'39', uk:'6',   us_w:'8.5', us_m:'6.5', cm:'24.5'},
  {eu:'40', uk:'6.5', us_w:'9',   us_m:'7',   cm:'25'},
  {eu:'41', uk:'7',   us_w:'9.5', us_m:'7.5', cm:'25.5'},
  {eu:'42', uk:'8',   us_w:'10.5',us_m:'8.5', cm:'26'},
  {eu:'43', uk:'9',   us_w:'11.5',us_m:'9.5', cm:'27'},
  {eu:'44', uk:'10',  us_w:'12',  us_m:'10',  cm:'27.5'},
  {eu:'45', uk:'10.5',us_w:'13',  us_m:'11',  cm:'28'},
  {eu:'46', uk:'11.5',us_w:'14',  us_m:'12',  cm:'29'},
];

function isShoeProduct(p) {
  var text = ((p.name || '') + ' ' + (p.desc || '') + ' ' + (p.cat || '')).toLowerCase();
  return SHOE_KEYWORDS.some(function(kw) { return text.indexOf(kw) > -1; });
}

function renderSizeChart() {
  var tbl = $('modal-size-chart-table');
  if (!tbl) return;
  tbl.innerHTML =
    '<thead><tr><th>EU</th><th>UK</th><th>US Women</th><th>US Men</th><th>cm</th></tr></thead>'
    + '<tbody>'
    + SHOE_SIZES.map(function(s) {
        return '<tr>'
          + '<td>' + s.eu + '</td><td>' + s.uk + '</td>'
          + '<td>' + s.us_w + '</td><td>' + s.us_m + '</td>'
          + '<td>' + s.cm + '</td></tr>';
      }).join('')
    + '</tbody>';
}

function renderSizeSelector() {
  var wrap = $('modal-size-wrap');
  var btnsEl = $('modal-size-btns');
  if (!wrap || !btnsEl) return;
  btnsEl.innerHTML = '';
  SHOE_SIZES.forEach(function(s) {
    var btn = document.createElement('button');
    btn.className = 'size-btn';
    btn.textContent = 'EU ' + s.eu;
    btn.addEventListener('click', function() {
      btnsEl.querySelectorAll('.size-btn').forEach(function(b) { b.classList.remove('active'); });
      btn.classList.add('active');
    });
    btnsEl.appendChild(btn);
  });
}

// Convert stored hex (single or comma-separated combo) to CSS background value
function hexToBg(hex) {
  if (!hex) return '#444';
  if (hex.indexOf('img:') === 0) return 'url(' + hex.slice(4) + ') center/cover no-repeat';
  // Parse "c1,c2,...|mode" or legacy "c1,c2,..."
  var mode = 'split-v';
  var colorStr = hex;
  if (hex.indexOf('|') > -1) {
    var parts = hex.split('|');
    colorStr = parts[0];
    mode = parts[1] || 'solid';
  }
  var cols = colorStr.split(',').map(function(s) { return s.trim(); }).filter(Boolean);
  if (!cols.length) return '#444';
  if (cols.length === 1 || mode === 'solid') return cols[0];

  var c1 = cols[0], c2 = cols[1]||cols[0], c3 = cols[2], c4 = cols[3];
  switch(mode) {
    case 'split-h':
      if (cols.length===2) return 'linear-gradient(to bottom,'+c1+' 50%,'+c2+' 50%)';
      if (cols.length===3) return 'linear-gradient(to bottom,'+c1+' 33.3%,'+cols[1]+' 33.3% 66.6%,'+cols[2]+' 66.6%)';
      return 'linear-gradient(to bottom,'+c1+' 25%,'+c2+' 25% 50%,'+(c3||c2)+' 50% 75%,'+(c4||c3||c2)+' 75%)';
    case 'split-v':
      if (cols.length===2) return 'linear-gradient(to right,'+c1+' 50%,'+c2+' 50%)';
      if (cols.length===3) return 'linear-gradient(to right,'+c1+' 33.3%,'+cols[1]+' 33.3% 66.6%,'+cols[2]+' 66.6%)';
      return 'linear-gradient(to right,'+c1+' 25%,'+c2+' 25% 50%,'+(c3||c2)+' 50% 75%,'+(c4||c3||c2)+' 75%)';
    case 'split-d45':
      if (cols.length===2) return 'linear-gradient(45deg,'+c1+' 50%,'+c2+' 50%)';
      return 'linear-gradient(45deg,'+cols.map(function(col,i){var f=Math.round(i*100/cols.length),t=Math.round((i+1)*100/cols.length);return col+' '+f+'%,'+col+' '+t+'%';}).join(',')+')';
    case 'split-d135':
      if (cols.length===2) return 'linear-gradient(135deg,'+c1+' 50%,'+c2+' 50%)';
      return 'linear-gradient(135deg,'+cols.map(function(col,i){var f=Math.round(i*100/cols.length),t=Math.round((i+1)*100/cols.length);return col+' '+f+'%,'+col+' '+t+'%';}).join(',')+')';
    case 'gradient-h': return 'linear-gradient(to right,'+cols.join(',')+')';
    case 'gradient-d': return 'linear-gradient(45deg,'+cols.join(',')+')';
    default:
      var stops = cols.map(function(col,i){var f=Math.round(i*360/cols.length),t=Math.round((i+1)*360/cols.length);return col+' '+f+'deg '+t+'deg';});
      return 'conic-gradient('+stops.join(',')+')';
  }
}
