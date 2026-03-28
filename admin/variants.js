// â”€â”€ THUMBNAIL â”€â”€
function thumbFor(p){
  var v=p.variants&&p.variants[0];
  var img=v&&(v.mainImage||(v.angleImages&&v.angleImages[0])||(v.images&&v.images[0]));
  if(img)return '<img src="'+img+'" style="width:100%;height:100%;object-fit:cover">';
  // Image swatch stored as img:dataURL
  if(v&&v.hex&&v.hex.indexOf('img:')===0){
    var src=v.hex.slice(4);
    return '<img src="'+src+'" style="width:100%;height:100%;object-fit:cover;border-radius:50%">';
  }
  if(v&&v.hex){
    var raw=v.hex,colorStr=raw,mode='solid';
    if(raw.indexOf('|')>-1){var p2=raw.split('|');colorStr=p2[0];mode=p2[1]||'solid';}
    var bg=buildSwatchCSS(colorStr.split(',').map(function(s){return s.trim();}),mode);
    return '<div style="width:100%;height:100%;background:'+bg+'"></div>';
  }
  return '<div style="width:100%;height:100%;background:var(--sur2)"></div>';
}

// â”€â”€ VARIANTS BUILDER â”€â”€
// Data model per variant:
//   { id, color, hex, mainImage:'', angleImages:[], video:'' }

function addVariantRow(listId) {
  var list = g(listId);
  var id   = 'v' + (++vid);
  var row  = document.createElement('div');
  row.className = 'variant-row';
  row.id = 'vr-' + id;

  // Build via DOM to avoid all escaping issues
  var head = document.createElement('div');
  head.className = 'variant-head';
  head.innerHTML =
    '<div class="variant-swatch" id="vsw-' + id + '" style="background:#ccc"></div>'
    + '<span class="variant-name" id="vn-' + id + '">New variant</span>'
    + '<span class="variant-count" id="vc-' + id + '">0 media</span>'
    + '<span class="variant-toggle" id="vt-' + id + '">&#9662;</span>';
  head.addEventListener('click', (function(vid_) {
    return function() { toggleVariant(vid_); };
  })(id));
  row.appendChild(head);

  var body = document.createElement('div');
  body.className = 'variant-body open';
  body.id = 'vb-' + id;

  // Color name + swatch
  var colorRow = document.createElement('div');
  colorRow.className = 'half';
  colorRow.style.marginBottom = '10px';
  // Color name
  var nameField = document.createElement('div');
  nameField.className = 'f';
  nameField.innerHTML = '<label class="fl">Color name</label>'
    + '<input class="fi" id="vcn-' + id + '" placeholder="e.g. Cobalt Blue" style="padding:6px 8px;font-size:12px">';
  var colorNameInput = nameField.querySelector('input');
  if (colorNameInput) {
    colorNameInput.addEventListener('input', function() { updateVariantName(id); });
  }
  colorRow.appendChild(nameField);

  // Color combo builder
  var swatchField = document.createElement('div');
  swatchField.className = 'f';
  swatchField.innerHTML = '<label class="fl">Color swatch</label>';

  // Preview canvas â€” arc-clipped circle, 88x88 internal â†’ 44x44 CSS
  var cvPreview = document.createElement('canvas');
  cvPreview.id = 'sw-' + id;
  cvPreview.width = 88; cvPreview.height = 88;
  cvPreview.style.cssText = 'width:44px;height:44px;display:block;border-radius:50%;margin-bottom:8px;box-shadow:0 1px 4px rgba(0,0,0,.25)';

  // Mode tabs: Color | Image
  var modeTabs = document.createElement('div');
  modeTabs.className = 'swatch-mode-tabs';
  var tabColor = document.createElement('button');
  tabColor.type = 'button'; tabColor.className = 'swatch-mode-tab on'; tabColor.textContent = 'Color';
  tabColor.id = 'swt-color-' + id;
  var tabImg = document.createElement('button');
  tabImg.type = 'button'; tabImg.className = 'swatch-mode-tab'; tabImg.textContent = 'Image';
  tabImg.id = 'swt-img-' + id;
  modeTabs.appendChild(tabColor);
  modeTabs.appendChild(tabImg);

  // â”€â”€ COLOR panel â”€â”€
  var colorPanel = document.createElement('div');
  colorPanel.className = 'swatch-mode-panel on';
  colorPanel.id = 'swp-color-' + id;

  // Color slots row
  var slotsRow = document.createElement('div');
  slotsRow.style.cssText = 'display:flex;align-items:center;gap:6px;flex-wrap:wrap;margin-bottom:8px';
  var slots = document.createElement('div');
  slots.className = 'color-combo-slots';
  slots.id = 'slots-' + id;
  slots.style.cssText = 'display:flex;gap:6px;flex-wrap:wrap;align-items:center';
  var addColorBtn = document.createElement('button');
  addColorBtn.className = 'add-color-btn';
  addColorBtn.type = 'button';
  addColorBtn.textContent = '+ Color';
  addColorBtn.addEventListener('click', function() { addColorSlot(id); });
  slotsRow.appendChild(slots);
  slotsRow.appendChild(addColorBtn);

  // Blend mode row
  var blendRow = document.createElement('div');
  blendRow.className = 'blend-mode-row';
  blendRow.id = 'blend-' + id;
  var BLEND_MODES = [
    {key:'solid',      title:'Solid'},
    {key:'split-h',    title:'Top / Bottom'},
    {key:'split-v',    title:'Left / Right'},
    {key:'split-d45',  title:'Diagonal 45 deg'},
    {key:'split-d135', title:'Diagonal 135 deg'},
    {key:'gradient-h', title:'Gradient L->R'},
    {key:'gradient-d', title:'Gradient Diagonal'},
  ];
  BLEND_MODES.forEach(function(m) {
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'blend-btn' + (m.key === 'solid' ? ' on' : '');
    btn.setAttribute('data-mode', m.key);
    btn.title = m.title;
    var cv = document.createElement('canvas');
    cv.width = 40; cv.height = 40;
    cv.style.cssText = 'display:block;width:34px;height:34px;border-radius:3px';
    btn.appendChild(cv);
    btn.addEventListener('click', (function(b) {
      return function() {
        blendRow.querySelectorAll('.blend-btn').forEach(function(x) { x.classList.remove('on'); });
        b.classList.add('on');
        updateSwatchPreview(id);
      };
    })(btn));
    blendRow.appendChild(btn);
  });

  colorPanel.appendChild(slotsRow);
  colorPanel.appendChild(blendRow);

  // â”€â”€ IMAGE panel â”€â”€
  var imgPanel = document.createElement('div');
  imgPanel.className = 'swatch-mode-panel';
  imgPanel.id = 'swp-img-' + id;

  // File upload
  var imgUpload = document.createElement('div');
  imgUpload.className = 'swatch-img-upload';
  var imgFileIn = document.createElement('input');
  imgFileIn.type = 'file'; imgFileIn.accept = 'image/*';
  var imgPreview = document.createElement('img');
  imgPreview.className = 'swatch-img-preview';
  imgPreview.id = 'swimgprev-' + id;
  var imgLbl = document.createElement('div');
  imgLbl.className = 'swatch-img-lbl';
  imgLbl.textContent = 'Upload texture / pattern image';
  imgUpload.appendChild(imgFileIn);
  imgUpload.appendChild(imgPreview);
  imgUpload.appendChild(imgLbl);

  // URL input
  var imgUrlWrap = document.createElement('div');
  imgUrlWrap.style.cssText = 'display:flex;gap:6px';
  var imgUrlIn = document.createElement('input');
  imgUrlIn.className = 'fi'; imgUrlIn.id = 'swimgurl-' + id;
  imgUrlIn.placeholder = 'Or paste image URL...';
  imgUrlIn.style.cssText = 'flex:1;font-size:12px;padding:5px 8px';
  var imgUrlBtn = document.createElement('button');
  imgUrlBtn.type = 'button'; imgUrlBtn.className = 'add-color-btn';
  imgUrlBtn.textContent = 'Use';
  imgUrlWrap.appendChild(imgUrlIn);
  imgUrlWrap.appendChild(imgUrlBtn);

  imgPanel.appendChild(imgUpload);
  imgPanel.appendChild(imgUrlWrap);

  // â”€â”€ Wire tab switching â”€â”€
  tabColor.addEventListener('click', function() {
    tabColor.classList.add('on'); tabImg.classList.remove('on');
    colorPanel.classList.add('on'); imgPanel.classList.remove('on');
    // Clear image data, revert to color preview
    var sw = g('sw-' + id);
    if (sw) sw.removeAttribute('data-swimg');
    updateSwatchPreview(id);
  });
  tabImg.addEventListener('click', function() {
    tabImg.classList.add('on'); tabColor.classList.remove('on');
    imgPanel.classList.add('on'); colorPanel.classList.remove('on');
  });

  // â”€â”€ Wire image file input â”€â”€
  imgFileIn.addEventListener('change', function() {
    var file = this.files[0]; if (!file) return;
    var reader = new FileReader();
    reader.onload = function(e) { applySwatchImage(id, e.target.result); };
    reader.readAsDataURL(file);
    this.value = '';
  });

  // â”€â”€ Wire URL button â”€â”€
  imgUrlBtn.addEventListener('click', function() {
    var url = imgUrlIn.value.trim(); if (!url) return;
    applySwatchImage(id, url);
    imgUrlIn.value = '';
  });

  // Assemble
  var comboWrap = document.createElement('div');
  comboWrap.style.cssText = 'display:flex;flex-direction:column';
  comboWrap.appendChild(cvPreview);
  comboWrap.appendChild(modeTabs);
  comboWrap.appendChild(colorPanel);
  comboWrap.appendChild(imgPanel);
  swatchField.appendChild(comboWrap);
  colorRow.appendChild(swatchField);

  g_later_bind_color(colorRow, id);
  body.appendChild(colorRow);

  // â”€â”€ MAIN IMAGE â”€â”€
  var mainSection = document.createElement('div');
  mainSection.className = 'media-section';
  mainSection.innerHTML = '<div class="media-section-label">Main image <span class="badge-main">carousel</span></div>';

  var mainSlot = document.createElement('div');
  mainSlot.className = 'main-img-slot';
  mainSlot.id = 'mslot-' + id;
  mainSlot.innerHTML =
    '<input type="file" accept="image/*">'
    + '<div class="slot-placeholder" id="mplaceholder-' + id + '">Main photo</div>'
    + '<img id="mimg-' + id + '" style="display:none">'
    + '<button class="del-main" id="mdel-' + id + '" type="button">&#10005;</button>';
  mainSection.appendChild(mainSlot);

  // Main URL input
  var mainUrlRow = document.createElement('div');
  mainUrlRow.className = 'url-row';
  mainUrlRow.innerHTML = '<input class="fi" id="murl-' + id + '" placeholder="Or paste main image URL">'
    + '<button type="button">Set</button>';
  mainSection.appendChild(mainUrlRow);
  body.appendChild(mainSection);

  // â”€â”€ ANGLE SHOTS â”€â”€
  var angSection = document.createElement('div');
  angSection.className = 'media-section';
  angSection.innerHTML = '<div class="media-section-label">Angle shots <span class="badge-angle">gallery</span></div>';

  var angUrlRow = document.createElement('div');
  angUrlRow.className = 'url-row';
  angUrlRow.innerHTML = '<input class="fi" id="aurl-' + id + '" placeholder="Paste angle image URL">'
    + '<button type="button">Add</button>';
  angSection.appendChild(angUrlRow);

  var galGrid = document.createElement('div');
  galGrid.className = 'gallery-grid';
  galGrid.id = 'vg-' + id;
  var addLabel = document.createElement('label');
  addLabel.className = 'gallery-add';
  addLabel.innerHTML = '<input type="file" accept="image/*" multiple>+';
  galGrid.appendChild(addLabel);
  angSection.appendChild(galGrid);
  body.appendChild(angSection);

  // â”€â”€ VIDEO â”€â”€
  var vidSection = document.createElement('div');
  vidSection.className = 'media-section';
  vidSection.innerHTML = '<div class="media-section-label">Video <span class="badge-video">optional</span></div>';
  var videoSlot = document.createElement('div');
  videoSlot.className = 'video-slot';
  videoSlot.innerHTML =
    '<input class="video-input" id="vid-' + id + '" placeholder="YouTube, Vimeo, or direct .mp4 URL">'
    + '<div class="video-thumb-preview" id="vthumb-' + id + '">&#9654; Video linked</div>';
  vidSection.appendChild(videoSlot);
  body.appendChild(vidSection);

  // â”€â”€ 3D MODEL â”€â”€
  var mdlSection = document.createElement('div');
  mdlSection.className = 'media-section';
  mdlSection.innerHTML = '<div class="media-section-label">3D Model <span class="badge-model">interactive</span></div>';
  var mdlSlot = document.createElement('div');
  mdlSlot.className = 'video-slot';
  mdlSlot.innerHTML =
    '<input class="video-input" id="mdl-' + id + '" placeholder=".glb / .gltf URL or Sketchfab embed URL">'
    + '<div class="video-thumb-preview" id="mdlthumb-' + id + '" style="display:none;gap:6px">&#9672; 3D model linked</div>';
  mdlSection.appendChild(mdlSlot);
  body.appendChild(mdlSection);

  // Delete variant button
  var delBtn = document.createElement('button');
  delBtn.className = 'variant-del-btn';
  delBtn.textContent = 'Remove this variant';
  delBtn.type = 'button';
  delBtn.addEventListener('click', (function(vid_, lid_) {
    return function() { removeVariantRow(vid_, lid_); };
  })(id, listId));
  body.appendChild(delBtn);

  row.appendChild(body);
  list.appendChild(row);

  // Wire events â€” synchronous wiring of all inputs
  bindVariantEvents(id);

  // Seed default color slot â€” skip if this row is being populated externally
  var _doSeed = !addVariantRow._populating;
  if (_doSeed) {
    setTimeout(function() {
      addColorSlot(id, '#c9a96e');
      setTimeout(function() { updateSwatchPreview(id); }, 20);
    }, 0);
  }
  if (typeof refreshMediaWarningsForList === 'function') refreshMediaWarningsForList(listId);
}

function g_later_bind_color(container, id) {
  setTimeout(function() {
    var cn = g('vcn-' + id); if(cn) cn.addEventListener('input', function() { updateVariantName(id); });
    // vch no longer exists â€” color slots handle their own events
  }, 0);
}

function bindVariantEvents(id) {
  setTimeout(function() {
    // Main image file input
    var mslot = g('mslot-' + id);
    if (mslot) {
      var fileIn = mslot.querySelector('input[type=file]');
      if (fileIn) fileIn.addEventListener('change', function() {
        var file = this.files[0]; if (!file) return;
        var reader = new FileReader();
        reader.onload = function(e) { setMainImage(id, e.target.result); };
        reader.readAsDataURL(file);
        this.value = '';
      });
      var delBtn = g('mdel-' + id);
      if (delBtn) delBtn.addEventListener('click', function(e) {
        e.stopPropagation();
        clearMainImage(id);
      });
    }

    // Main URL set button
    var murlRow = mslot && mslot.nextElementSibling;
    if (murlRow && murlRow.classList.contains('url-row')) {
      var murlInput = g('murl-' + id);
      var murlBtn   = murlRow.querySelector('button');
      if (murlBtn && murlInput) murlBtn.addEventListener('click', function() {
        var url = murlInput.value.trim(); if (!url) return;
        setMainImage(id, url);
        murlInput.value = '';
      });
    }

    // Angle file input
    var gal = g('vg-' + id);
    if (gal) {
      var angFileIn = gal.querySelector('input[type=file]');
      if (angFileIn) angFileIn.addEventListener('change', function() {
        Array.from(this.files).forEach(function(file) {
          var reader = new FileReader();
          reader.onload = function(e) { appendAngleImg(id, e.target.result); };
          reader.readAsDataURL(file);
        });
        this.value = '';
      });
    }

    // Angle URL add button
    var aurlInput = g('aurl-' + id);
    var angSection = gal && gal.closest('.media-section');
    var aurlRow = angSection && angSection.querySelector('.url-row');
    if (aurlRow) {
      var aurlBtn = aurlRow.querySelector('button');
      if (aurlBtn && aurlInput) aurlBtn.addEventListener('click', function() {
        var url = aurlInput.value.trim(); if (!url) return;
        appendAngleImg(id, url);
        aurlInput.value = '';
      });
    }

    // Video URL â€” show preview indicator + add reorderable thumb card
    var vidIn = g('vid-' + id);
    var vthumb = g('vthumb-' + id);
    if (vidIn && vthumb) vidIn.addEventListener('input', function() {
      var hasUrl = this.value.trim().length > 0;
      vthumb.style.display = hasUrl ? 'flex' : 'none';
      addVideoThumbToGrid(id);
    });
    if (vidIn && vidIn.value.trim()) addVideoThumbToGrid(id);

    // 3D model URL
    var mdlIn    = g('mdl-' + id);
    var mdlthumb = g('mdlthumb-' + id);
    if (mdlIn && mdlthumb) mdlIn.addEventListener('input', function() {
      var hasUrl = this.value.trim().length > 0;
      mdlthumb.style.display = hasUrl ? 'flex' : 'none';
      addModelThumbToGrid(id);
    });
    if (mdlIn && mdlIn.value.trim()) addModelThumbToGrid(id);
  }, 0);
}

function setMainImage(id, src) {
  var img  = g('mimg-' + id);
  var ph   = g('mplaceholder-' + id);
  var del  = g('mdel-' + id);
  if (img)  { img.src = src; img.style.display = 'block'; }
  if (ph)   { ph.style.display = 'none'; }
  if (del)  { del.style.display = 'flex'; }
  updateVariantCount(id);
  if (typeof refreshMediaWarningsForVariant === 'function') refreshMediaWarningsForVariant(id);
}
function clearMainImage(id) {
  var img  = g('mimg-' + id);
  var ph   = g('mplaceholder-' + id);
  var del  = g('mdel-' + id);
  if (img)  { img.src = ''; img.style.display = 'none'; }
  if (ph)   { ph.style.display = 'flex'; }
  if (del)  { del.style.display = 'none'; }
  updateVariantCount(id);
  if (typeof refreshMediaWarningsForVariant === 'function') refreshMediaWarningsForVariant(id);
}

function makeDraggableThumb(grid, thumb, vid) {
  thumb.draggable = true;

  // Wire grid-level events once
  if (!grid._dndBound) {
    grid._dndBound = true;
    grid.addEventListener('dragover', function(e) {
      e.preventDefault();
      e.dataTransfer.dropEffect = 'move';
      grid.classList.add('drag-active');
    });
    grid.addEventListener('dragleave', function(e) {
      if (!grid.contains(e.relatedTarget)) grid.classList.remove('drag-active');
    });
    grid.addEventListener('drop', function(e) {
      e.preventDefault();
      grid.classList.remove('drag-active');
      grid.querySelectorAll('.gallery-thumb').forEach(function(t) {
        t.classList.remove('drag-over-before', 'drag-over-after');
      });
      updateOrderNums(grid);
      updateVariantCount(vid);
    });
  }

  thumb.addEventListener('dragstart', function(e) {
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/plain', '');
    // Small delay so the drag image renders before opacity drops
    setTimeout(function() { thumb.classList.add('dragging'); }, 0);
    grid._dragging = thumb;
  });

  thumb.addEventListener('dragend', function() {
    thumb.classList.remove('dragging');
    grid.classList.remove('drag-active');
    grid.querySelectorAll('.gallery-thumb').forEach(function(t) {
      t.classList.remove('drag-over-before', 'drag-over-after');
    });
    grid._dragging = null;
    updateOrderNums(grid);
    updateVariantCount(vid);
  });

  thumb.addEventListener('dragover', function(e) {
    e.preventDefault();
    e.stopPropagation();
    var src = grid._dragging;
    if (!src || src === thumb) return;
    grid.querySelectorAll('.gallery-thumb').forEach(function(t) {
      t.classList.remove('drag-over-before', 'drag-over-after');
    });
    // Determine before/after by cursor X position within the thumb
    var rect   = thumb.getBoundingClientRect();
    var midX   = rect.left + rect.width / 2;
    if (e.clientX < midX) {
      thumb.classList.add('drag-over-before');
    } else {
      thumb.classList.add('drag-over-after');
    }
  });

  thumb.addEventListener('dragleave', function(e) {
    if (!thumb.contains(e.relatedTarget)) {
      thumb.classList.remove('drag-over-before', 'drag-over-after');
    }
  });

  thumb.addEventListener('drop', function(e) {
    e.preventDefault();
    e.stopPropagation();
    var isBefore = thumb.classList.contains('drag-over-before');
    thumb.classList.remove('drag-over-before', 'drag-over-after');
    grid.classList.remove('drag-active');
    var src = grid._dragging;
    if (!src || src === thumb) return;
    if (isBefore) {
      grid.insertBefore(src, thumb);
    } else {
      grid.insertBefore(src, thumb.nextSibling);
    }
    updateOrderNums(grid);
    updateVariantCount(vid);
  });

  // Drag handle + order number
  if (!thumb.querySelector('.drag-handle')) {
    var handle = document.createElement('div');
    handle.className = 'drag-handle';
    handle.innerHTML = '<span style="pointer-events:none">&#9776;</span>';
    thumb.appendChild(handle);
  }
  updateOrderNums(grid);
}

function updateOrderNums(grid) {
  var thumbs = grid.querySelectorAll('.gallery-thumb');
  thumbs.forEach(function(t, i) {
    var num = t.querySelector('.gallery-order-num');
    if (!num) {
      num = document.createElement('div');
      num.className = 'gallery-order-num';
      t.appendChild(num);
    }
    num.textContent = i + 1;
  });
}

function appendAngleImg(id, src) {
  var grid   = g('vg-' + id); if (!grid) return;
  var addBtn = grid.querySelector('.gallery-add');
  var thumb  = document.createElement('div');
  thumb.className = 'gallery-thumb';
  var img = document.createElement('img');
  img.src = src;
  img.onerror = function() {
    thumb.remove();
    updateVariantCount(id);
    if (typeof refreshMediaWarningsForVariant === 'function') refreshMediaWarningsForVariant(id);
  };
  var del = document.createElement('button');
  del.className = 'del-img'; del.textContent = '\u00D7'; del.type = 'button';
  del.addEventListener('click', function() {
    thumb.remove();
    updateVariantCount(id);
    if (typeof refreshMediaWarningsForVariant === 'function') refreshMediaWarningsForVariant(id);
  });
  thumb.appendChild(img);
  thumb.appendChild(del);
  makeDraggableThumb(grid, thumb, id);
  grid.insertBefore(thumb, addBtn);
  updateVariantCount(id);
  if (typeof refreshMediaWarningsForVariant === 'function') refreshMediaWarningsForVariant(id);
}

function addVideoThumbToGrid(id) {
  // Adds a video card to the angle grid so it can be reordered with images
  var grid = g('vg-' + id); if (!grid) return;
  // Remove existing video thumb card if any
  var existing = grid.querySelector('.is-video');
  if (existing) existing.remove();
  var vidIn = g('vid-' + id);
  var url = vidIn ? vidIn.value.trim() : '';
  if (!url) {
    updateVariantCount(id);
    if (typeof refreshMediaWarningsForVariant === 'function') refreshMediaWarningsForVariant(id);
    return;
  }
  var addBtn = grid.querySelector('.gallery-add');
  var thumb  = document.createElement('div');
  thumb.className = 'gallery-thumb is-video';
  thumb.setAttribute('data-video', url);
  // thumbnail background: try to get YouTube thumbnail
  var ytMatch = url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/)([^&?]+)/);
  if (ytMatch) {
    var bg = document.createElement('img');
    bg.src = 'https://img.youtube.com/vi/' + ytMatch[1] + '/mqdefault.jpg';
    bg.style.cssText = 'width:100%;height:100%;object-fit:cover';
    thumb.appendChild(bg);
  }
  var icon = document.createElement('div'); icon.className = 'vid-icon'; icon.textContent = '\u25B6';
  var label = document.createElement('div'); label.className = 'vid-label'; label.textContent = 'Video';
  var del = document.createElement('button');
  del.className = 'del-img'; del.textContent = '\u00D7'; del.type = 'button';
  del.addEventListener('click', function() {
    thumb.remove();
    var vi2 = g('vid-' + id); if (vi2) vi2.value = '';
    var vt2 = g('vthumb-' + id); if (vt2) vt2.style.display = 'none';
    updateVariantCount(id);
    if (typeof refreshMediaWarningsForVariant === 'function') refreshMediaWarningsForVariant(id);
  });
  thumb.appendChild(icon); thumb.appendChild(label); thumb.appendChild(del);
  makeDraggableThumb(grid, thumb, id);
  grid.insertBefore(thumb, addBtn);
  updateVariantCount(id);
  if (typeof refreshMediaWarningsForVariant === 'function') refreshMediaWarningsForVariant(id);
}

function addModelThumbToGrid(id) {
  var grid = g('vg-' + id); if (!grid) return;
  var existing = grid.querySelector('.is-model');
  if (existing) existing.remove();
  var mdlIn = g('mdl-' + id);
  var url   = mdlIn ? mdlIn.value.trim() : '';
  if (!url) {
    updateVariantCount(id);
    if (typeof refreshMediaWarningsForVariant === 'function') refreshMediaWarningsForVariant(id);
    return;
  }
  var addBtn = grid.querySelector('.gallery-add');
  var thumb  = document.createElement('div');
  thumb.className = 'gallery-thumb is-model';
  thumb.setAttribute('data-model', url);
  var icon  = document.createElement('div'); icon.className = 'mdl-icon'; icon.textContent = '\u25C8';
  var lbl   = document.createElement('div'); lbl.className  = 'mdl-label'; lbl.textContent = '3D';
  var del   = document.createElement('button');
  del.className = 'del-img'; del.textContent = '\u00D7'; del.type = 'button';
  del.addEventListener('click', function() {
    thumb.remove();
    var mi2 = g('mdl-' + id); if (mi2) mi2.value = '';
    var mt2 = g('mdlthumb-' + id); if (mt2) mt2.style.display = 'none';
    updateVariantCount(id);
    if (typeof refreshMediaWarningsForVariant === 'function') refreshMediaWarningsForVariant(id);
  });
  thumb.appendChild(icon); thumb.appendChild(lbl); thumb.appendChild(del);
  makeDraggableThumb(grid, thumb, id);
  grid.insertBefore(thumb, addBtn);
  updateVariantCount(id);
  if (typeof refreshMediaWarningsForVariant === 'function') refreshMediaWarningsForVariant(id);
}

function updateVariantCount(id) {
  var mainImg  = g('mimg-' + id);
  var hasMain  = mainImg && mainImg.src && mainImg.style.display !== 'none';
  var grid     = g('vg-' + id);
  var angCount = grid ? grid.querySelectorAll('.gallery-thumb').length : 0;
  var vidIn    = g('vid-' + id);
  var hasVid   = vidIn && vidIn.value.trim().length > 0;
  var total    = (hasMain ? 1 : 0) + angCount + (hasVid ? 1 : 0);
  var vc = g('vc-' + id);
  if (vc) vc.textContent = total + ' media';
}

function toggleVariant(id) {
  var body  = g('vb-' + id);
  var arrow = g('vt-' + id);
  var open  = body.classList.toggle('open');
  if (arrow) arrow.classList.toggle('open', open);
}
function updateVariantName(id) {
  var v  = g('vcn-' + id); if (!v) return;
  var el = g('vn-' + id);  if (el) el.textContent = v.value.trim() || 'New variant';
  if (typeof refreshMediaWarningsForVariant === 'function') refreshMediaWarningsForVariant(id);
}
// â”€â”€ COLOR COMBO HELPERS â”€â”€
function addColorSlot(id, initialHex) {
  var slots = g('slots-' + id); if (!slots) return;
  var existing = slots.querySelectorAll('.color-slot').length;
  if (existing >= 4) return; // max 4

  var slot = document.createElement('div');
  slot.className = 'color-slot';

  var inp = document.createElement('input');
  inp.type = 'color';
  inp.value = initialHex || '#888888';
  inp.addEventListener('input', function() { updateSwatchPreview(id); });

  var rm = document.createElement('button');
  rm.className = 'color-slot-rm';
  rm.type = 'button';
  rm.textContent = '\u00D7';
  rm.addEventListener('click', function() {
    if (slots.querySelectorAll('.color-slot').length > 1) {
      slot.remove();
      var addBtn2 = slots.parentNode && slots.parentNode.querySelector('.add-color-btn');
      if (addBtn2) addBtn2.style.display = slots.querySelectorAll('.color-slot').length >= 4 ? 'none' : '';
      updateSwatchPreview(id);
    }
  });

  slot.appendChild(inp);
  slot.appendChild(rm);
  slots.appendChild(slot);

  // Show/hide + button based on count
  var addBtn = slots.parentNode && slots.parentNode.querySelector('.add-color-btn');
  if (addBtn) addBtn.style.display = slots.querySelectorAll('.color-slot').length >= 4 ? 'none' : '';

  updateSwatchPreview(id);
}

function getSwatchColors(id) {
  var slots = g('slots-' + id); if (!slots) return ['#cccccc'];
  return Array.from(slots.querySelectorAll('input[type=color]')).map(function(i) { return i.value; });
}

function getBlendMode(id) {
  var row = g('blend-' + id); if (!row) return 'solid';
  var on = row.querySelector('.blend-btn.on');
  return on ? on.getAttribute('data-mode') : 'solid';
}

// Build CSS background from colors + mode
function buildSwatchCSS(colors, mode) {
  if (!colors || !colors.length) return '#ccc';
  if (colors.length === 1 || mode === 'solid') return colors[0];

  var c1 = colors[0], c2 = colors[1] || colors[0];
  var c3 = colors[2], c4 = colors[3];

  // Hard splits â€” use conic-gradient for 2/3/4 slices
  // Gradient blends â€” use linear-gradient
  switch(mode) {
    case 'split-h': { // top/bottom
      if (colors.length === 2) return 'linear-gradient(to bottom, ' + c1 + ' 50%, ' + c2 + ' 50%)';
      if (colors.length === 3) return 'linear-gradient(to bottom, ' + c1 + ' 33.3%, ' + (colors[1]) + ' 33.3% 66.6%, ' + (colors[2]) + ' 66.6%)';
      return 'linear-gradient(to bottom, ' + c1 + ' 25%, ' + c2 + ' 25% 50%, ' + (c3||c2) + ' 50% 75%, ' + (c4||c3||c2) + ' 75%)';
    }
    case 'split-v': { // left/right
      if (colors.length === 2) return 'linear-gradient(to right, ' + c1 + ' 50%, ' + c2 + ' 50%)';
      if (colors.length === 3) return 'linear-gradient(to right, ' + c1 + ' 33.3%, ' + (colors[1]) + ' 33.3% 66.6%, ' + (colors[2]) + ' 66.6%)';
      return 'linear-gradient(to right, ' + c1 + ' 25%, ' + c2 + ' 25% 50%, ' + (c3||c2) + ' 50% 75%, ' + (c4||c3||c2) + ' 75%)';
    }
    case 'split-d45': { // diagonal 45Â° (top-left to bottom-right)
      if (colors.length === 2) return 'linear-gradient(45deg, ' + c1 + ' 50%, ' + c2 + ' 50%)';
      var stops45 = colors.map(function(col, i) {
        var from = Math.round(i * 100 / colors.length);
        var to   = Math.round((i + 1) * 100 / colors.length);
        return col + ' ' + from + '%, ' + col + ' ' + to + '%';
      });
      return 'linear-gradient(45deg, ' + stops45.join(', ') + ')';
    }
    case 'split-d135': { // diagonal 135Â°
      if (colors.length === 2) return 'linear-gradient(135deg, ' + c1 + ' 50%, ' + c2 + ' 50%)';
      var stops135 = colors.map(function(col, i) {
        var from = Math.round(i * 100 / colors.length);
        var to   = Math.round((i + 1) * 100 / colors.length);
        return col + ' ' + from + '%, ' + col + ' ' + to + '%';
      });
      return 'linear-gradient(135deg, ' + stops135.join(', ') + ')';
    }
    case 'gradient-h': { // smooth gradient Lâ†’R
      return 'linear-gradient(to right, ' + colors.join(', ') + ')';
    }
    case 'gradient-d': { // smooth gradient diagonal
      return 'linear-gradient(45deg, ' + colors.join(', ') + ')';
    }
    default: { // fallback: equal conic slices
      var stops = colors.map(function(col, i) {
        var from = Math.round(i * 360 / colors.length);
        var to   = Math.round((i + 1) * 360 / colors.length);
        return col + ' ' + from + 'deg ' + to + 'deg';
      });
      return 'conic-gradient(' + stops.join(', ') + ')';
    }
  }
}

// Shared drawing function â€” draws into any canvas ctx at given w/h
function drawModeOnCtx(ctx, colors, mode, w, h) {
  var cols = colors.length >= 2 ? colors : [colors[0], '#dddddd'];
  var grd;
  if (mode === 'solid' || colors.length === 1) {
    ctx.fillStyle = colors[0] || '#ccc';
    ctx.fillRect(0, 0, w, h);
    return;
  }
  switch(mode) {
    case 'split-h': {
      var step = h / cols.length;
      cols.forEach(function(col, i) {
        ctx.fillStyle = col;
        ctx.fillRect(0, i * step, w, step + 1);
      });
      break;
    }
    case 'split-v': {
      var step = w / cols.length;
      cols.forEach(function(col, i) {
        ctx.fillStyle = col;
        ctx.fillRect(i * step, 0, step + 1, h);
      });
      break;
    }
    case 'split-d45': {
      // Fill quadrants diagonally
      ctx.fillStyle = cols[0]; ctx.fillRect(0, 0, w, h);
      ctx.beginPath(); ctx.moveTo(w, 0); ctx.lineTo(w, h); ctx.lineTo(0, h); ctx.closePath();
      ctx.fillStyle = cols[1]; ctx.fill();
      if (cols[2]) {
        ctx.beginPath(); ctx.moveTo(w*0.5, h); ctx.lineTo(w, h); ctx.lineTo(w, h*0.5); ctx.closePath();
        ctx.fillStyle = cols[2]; ctx.fill();
      }
      if (cols[3]) {
        ctx.beginPath(); ctx.moveTo(0,h*0.5); ctx.lineTo(0,h); ctx.lineTo(w*0.5,h); ctx.closePath();
        ctx.fillStyle = cols[3]; ctx.fill();
      }
      break;
    }
    case 'split-d135': {
      ctx.fillStyle = cols[0]; ctx.fillRect(0, 0, w, h);
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(w, 0); ctx.lineTo(w, h); ctx.closePath();
      ctx.fillStyle = cols[1]; ctx.fill();
      if (cols[2]) {
        ctx.beginPath(); ctx.moveTo(w*0.5, 0); ctx.lineTo(w, 0); ctx.lineTo(w, h*0.5); ctx.closePath();
        ctx.fillStyle = cols[2]; ctx.fill();
      }
      break;
    }
    case 'gradient-h': {
      grd = ctx.createLinearGradient(0, 0, w, 0);
      cols.forEach(function(col, i) { grd.addColorStop(i / (cols.length - 1 || 1), col); });
      ctx.fillStyle = grd; ctx.fillRect(0, 0, w, h);
      break;
    }
    case 'gradient-d': {
      grd = ctx.createLinearGradient(0, 0, w, h);
      cols.forEach(function(col, i) { grd.addColorStop(i / (cols.length - 1 || 1), col); });
      ctx.fillStyle = grd; ctx.fillRect(0, 0, w, h);
      break;
    }
    default: {
      // Conic-style: equal wedges
      var angle = 0, step2 = (Math.PI * 2) / cols.length;
      cols.forEach(function(col) {
        ctx.beginPath();
        ctx.moveTo(w/2, h/2);
        ctx.arc(w/2, h/2, Math.max(w,h), angle, angle + step2 + 0.02);
        ctx.closePath();
        ctx.fillStyle = col; ctx.fill();
        angle += step2;
      });
    }
  }
}


function updateSwatchPreview(id) {
  var colors = getSwatchColors(id);
  var mode   = getBlendMode(id);
  var bg     = buildSwatchCSS(colors, mode);
  var encoded = colors.join(',') + '|' + mode;
  var sw = g('sw-' + id);
  if (sw) {
    sw.setAttribute('data-colors', encoded);
  }
  drawCirclePreview(id, colors, mode);
  var vsw = g('vsw-' + id);
  if (vsw) { vsw.style.background = bg; }
  drawBlendPreviews(id);
}

function drawCirclePreview(id, colors, mode) {
  var cv = g('sw-' + id);
  if (!cv || !cv.getContext) return;
  var s = cv.width;
  var ctx = cv.getContext('2d');
  ctx.clearRect(0, 0, s, s);
  ctx.save();
  ctx.beginPath();
  ctx.arc(s/2, s/2, s/2 - 1, 0, Math.PI * 2);
  ctx.clip();
  drawModeOnCtx(ctx, colors, mode, s, s);
  ctx.restore();
  ctx.beginPath();
  ctx.arc(s/2, s/2, s/2 - 1, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(0,0,0,0.18)';
  ctx.lineWidth = 1.5;
  ctx.stroke();
}

function drawBlendPreviews(id) {
  var row = g('blend-' + id); if (!row) return;
  var colors = getSwatchColors(id);
  var cols = colors.length >= 2 ? colors : [colors[0], '#dddddd'];
  row.querySelectorAll('.blend-btn').forEach(function(btn) {
    var mode = btn.getAttribute('data-mode');
    var cv = btn.querySelector('canvas'); if (!cv) return;
    var s = cv.width;
    var ctx = cv.getContext('2d');
    ctx.clearRect(0, 0, s, s);
    drawModeOnCtx(ctx, cols, mode, s, s);
  });
}

function applySwatchImage(id, src) {
  var img = new Image();
  img.crossOrigin = 'anonymous';
  img.onload = function() { openCropPicker(id, img); };
  img.onerror = function() {
    var img2 = new Image();
    img2.onload = function() { openCropPicker(id, img2); };
    img2.src = src;
  };
  img.src = src;
}

function openCropPicker(id, img) {
  var VW = 200; // viewport circle diameter in px
  var overlay = document.createElement('div');
  overlay.className = 'crop-overlay';

  var hint = document.createElement('div');
  hint.className = 'crop-hint';
  hint.textContent = 'Drag to pan - Scroll to zoom - Position the texture inside the circle';

  // Circle viewport
  var viewport = document.createElement('div');
  viewport.className = 'crop-viewport';
  var cvs = document.createElement('canvas');
  cvs.width = VW; cvs.height = VW;
  viewport.appendChild(cvs);

  // Zoom controls
  var controls = document.createElement('div');
  controls.className = 'crop-controls';
  var zoomOut = document.createElement('button');
  zoomOut.className = 'crop-zoom-btn'; zoomOut.type = 'button'; zoomOut.textContent = '-';
  var zoomLabel = document.createElement('span');
  zoomLabel.className = 'crop-zoom-label'; zoomLabel.textContent = '100%';
  var zoomIn = document.createElement('button');
  zoomIn.className = 'crop-zoom-btn'; zoomIn.type = 'button'; zoomIn.textContent = '+';
  controls.appendChild(zoomOut);
  controls.appendChild(zoomLabel);
  controls.appendChild(zoomIn);

  // Buttons
  var actions = document.createElement('div');
  actions.className = 'crop-actions';
  var cancelBtn = document.createElement('button');
  cancelBtn.className = 'crop-cancel'; cancelBtn.type = 'button'; cancelBtn.textContent = 'Cancel';
  var confirmBtn = document.createElement('button');
  confirmBtn.className = 'crop-confirm'; confirmBtn.type = 'button'; confirmBtn.textContent = 'Use this sample';
  actions.appendChild(cancelBtn);
  actions.appendChild(confirmBtn);

  overlay.appendChild(hint);
  overlay.appendChild(viewport);
  overlay.appendChild(controls);
  overlay.appendChild(actions);
  document.body.appendChild(overlay);

  // State: offsetX/Y are the top-left of the image in viewport coords
  // Start zoomed in: the circle shows roughly 25% of the image width
  // so the user is already seeing a close-up texture sample
  var scale = (VW / Math.min(img.naturalWidth, img.naturalHeight)) * 4;
  var ox = (VW - img.naturalWidth  * scale) / 2;
  var oy = (VW - img.naturalHeight * scale) / 2;

  function clamp() {
    // Image must always cover the viewport (no empty edges)
    var dw = img.naturalWidth  * scale;
    var dh = img.naturalHeight * scale;
    if (dw >= VW) { ox = Math.min(ox, 0); ox = Math.max(ox, VW - dw); }
    else           { ox = (VW - dw) / 2; }
    if (dh >= VW) { oy = Math.min(oy, 0); oy = Math.max(oy, VW - dh); }
    else           { oy = (VW - dh) / 2; }
  }

  function draw() {
    var ctx = cvs.getContext('2d');
    ctx.clearRect(0, 0, VW, VW);
    ctx.drawImage(img, ox, oy, img.naturalWidth * scale, img.naturalHeight * scale);
    zoomLabel.textContent = Math.round(scale / (VW / Math.min(img.naturalWidth, img.naturalHeight))) + 'x';
  }

  clamp(); draw();

  // â”€â”€ Pointer events for reliable drag (works even when cursor leaves window) â”€â”€
  var lastX = 0, lastY = 0;

  viewport.addEventListener('pointerdown', function(e) {
    viewport.setPointerCapture(e.pointerId);
    lastX = e.clientX; lastY = e.clientY;
    viewport.classList.add('grabbing');
    e.preventDefault();
  });

  viewport.addEventListener('pointermove', function(e) {
    if (!e.buttons) return;
    ox += e.clientX - lastX;
    oy += e.clientY - lastY;
    lastX = e.clientX; lastY = e.clientY;
    clamp(); draw();
    e.preventDefault();
  });

  viewport.addEventListener('pointerup',    function() { viewport.classList.remove('grabbing'); });
  viewport.addEventListener('pointercancel',function() { viewport.classList.remove('grabbing'); });

  // Zoom via scroll
  viewport.addEventListener('wheel', function(e) {
    e.preventDefault();
    var factor = e.deltaY > 0 ? 0.88 : 1.14;
    var cx = VW / 2, cy = VW / 2;
    ox = cx - (cx - ox) * factor;
    oy = cy - (cy - oy) * factor;
    scale *= factor;
    scale = Math.max(scale, VW / Math.max(img.naturalWidth, img.naturalHeight) * 2);
    scale = Math.min(scale, 20);
    clamp(); draw();
  }, {passive: false});

  // Zoom buttons
  function zoom(factor) {
    var cx = VW/2, cy = VW/2;
    ox = cx - (cx - ox) * factor;
    oy = cy - (cy - oy) * factor;
    scale *= factor;
    scale = Math.max(scale, VW / Math.max(img.naturalWidth, img.naturalHeight) * 2);
    scale = Math.min(scale, 20);
    clamp(); draw();
  }
  zoomIn.addEventListener('click',  function() { zoom(1.25); });
  zoomOut.addEventListener('click', function() { zoom(0.8);  });

  // Confirm â€” export canvas as the swatch
  confirmBtn.addEventListener('click', function() {
    commitFromCanvas(id, cvs);
    closeOverlay();
  });
  cancelBtn.addEventListener('click', closeOverlay);
  overlay.addEventListener('click', function(e) { if (e.target === overlay) closeOverlay(); });

  function closeOverlay() {
    if (overlay.parentNode) overlay.parentNode.removeChild(overlay);
  }
}

function commitFromCanvas(id, cvs) {
  var sw = g('sw-' + id); if (!sw || !sw.getContext) return;
  var s = sw.width;
  var ctx = sw.getContext('2d');
  ctx.clearRect(0, 0, s, s);
  ctx.save();
  ctx.beginPath();
  ctx.arc(s/2, s/2, s/2 - 1, 0, Math.PI * 2);
  ctx.clip();
  ctx.drawImage(cvs, 0, 0, s, s);
  ctx.restore();
  ctx.beginPath();
  ctx.arc(s/2, s/2, s/2 - 1, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(0,0,0,.18)';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  var dataUrl = sw.toDataURL('image/jpeg', 0.88);
  sw.setAttribute('data-swimg', dataUrl);

  var vsw = g('vsw-' + id);
  if (vsw) { vsw.style.backgroundImage = 'url(' + dataUrl + ')'; vsw.style.backgroundSize = 'cover'; vsw.style.borderRadius = '50%'; }

  var imgPrev = g('swimgprev-' + id);
  if (imgPrev) { imgPrev.src = dataUrl; imgPrev.style.display = 'block'; }
}

