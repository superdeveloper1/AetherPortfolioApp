function renderDash(){
  var orders=getAdminOrders();
  var revenue=orders.reduce(function(sum,o){return sum+(Number(o.total)||0);},0);
  g('d-prods').textContent=products.length;
  g('d-cats').textContent=categories.length;
  var revCard=document.querySelector('.srow .sc:nth-child(1) .sv');
  var ordCard=document.querySelector('.srow .sc:nth-child(2) .sv');
  if(revCard) revCard.textContent='$'+revenue.toFixed(0);
  if(ordCard) ordCard.textContent=orders.length;
  g('d-ptbl').innerHTML=products.slice(0,5).map(function(p){
    var vc=(p.variants||[]).length;
    return '<tr><td><div class="pcell"><div class="thumb">'+thumbFor(p)+'</div><span style="font-weight:500">'+p.name+'</span></div></td>'
      +'<td style="color:var(--mut);text-transform:capitalize">'+p.cat+'</td>'
      +'<td>'+vc+' color'+(vc===1?'':'s')+'</td>'
      +'<td style="font-weight:500">$'+p.price+'</td></tr>';
  }).join('');
  g('d-otbl').innerHTML=orders.slice(0,4).map(function(o){
    var cs={pending:'ppend',processing:'pproc',delivered:'pdel',cancelled:'pcanc'}[o.status]||'';
    return '<tr><td style="font-weight:500;color:var(--acc)">'+o.id+'</td><td>'+(o.cust||o.email||'Guest')+'</td><td>$'+o.total+'</td><td><span class="pill '+cs+'">'+o.status+'</span></td></tr>';
  }).join('') || '<tr><td colspan="4" style="text-align:center;padding:24px;color:var(--mut)">No orders yet</td></tr>';
}

// â”€â”€ PRODUCTS â”€â”€
function renderProds(){
  var list=pf?products.filter(function(p){return p.name.toLowerCase().indexOf(pf)>-1||p.cat.indexOf(pf)>-1;}):products;
  g('pcnt').textContent='('+list.length+' of '+products.length+')';
  if(!list.length){g('ptbl').innerHTML='<tr><td colspan="6" style="text-align:center;padding:24px;color:var(--mut)">No products</td></tr>';return;}
  g('ptbl').innerHTML=list.map(function(p){
    var b=p.badge?'<span class="pill p'+p.badge+'">'+p.badge+'</span>':'<span style="color:var(--mut)">-</span>';
    var vc=p.variants||[];
    var swatches=vc.slice(0,5).map(function(v){
      var raw=v.hex||'#ccc';
      var style='width:16px;height:16px;border-radius:50%;border:1px solid rgba(0,0,0,.15);display:inline-block;margin-right:2px;';
      if(raw.indexOf('img:')===0){
        style+='background-image:url('+raw.slice(4)+');background-size:cover;background-position:center';
      } else {
        var colorStr=raw,mode='solid';
        if(raw.indexOf('|')>-1){var p2=raw.split('|');colorStr=p2[0];mode=p2[1]||'solid';}
        var bg=buildSwatchCSS(colorStr.split(',').map(function(s){return s.trim();}),mode);
        style+='background:'+bg;
      }
      return '<div title="'+v.color+'" style="'+style+'"></div>';
    }).join('');
    return '<tr id="pr'+p.id+'">'
      +'<td><div class="pcell"><div class="thumb">'+thumbFor(p)+'</div><div><div class="pname">'+p.name+'</div><div class="psub">#'+p.id+'</div></div></div></td>'
      +'<td style="color:var(--mut);text-transform:capitalize;font-size:12px">'+p.cat+'</td>'
      +'<td style="font-weight:500">$'+p.price+'</td>'
      +'<td><div style="display:flex;align-items:center;gap:4px">'+swatches+'<span style="font-size:11px;color:var(--mut)">'+vc.length+'</span></div></td>'
      +'<td>'+b+'</td>'
      +'<td><div class="acts"><button class="sbtn" onclick="openEdit('+p.id+')">Edit</button><button class="dbtn" onclick="askDel(\'product\','+p.id+',\''+p.name.replace(/'/g,'')+'\')">Delete</button></div></td>'
      +'</tr>';
  }).join('');
}
function filterProds(v){pf=v.toLowerCase();renderProds();}

function parseMoneyInput(value){
  var text=String(value==null?'':value).trim();
  if(!text)return null;
  if(!/^\d+$/.test(text))return NaN;
  return parseInt(text,10);
}

function normalizeInlineText(value){
  return String(value||'').replace(/\s+/g,' ').trim();
}

function setFieldError(inputId,errorId,message){
  var input=g(inputId),err=g(errorId);
  if(input)input.classList.toggle('bad',!!message);
  if(err){
    err.textContent=message||'';
    err.style.display=message?'block':'none';
  }
}

function setFormErrors(id,messages){
  var el=g(id);
  if(!el)return;
  if(!messages||!messages.length){
    el.innerHTML='';
    el.classList.remove('show');
    return;
  }
  el.innerHTML=messages.map(function(msg){return '<div>'+msg+'</div>';}).join('');
  el.classList.add('show');
}

function setVariantErrors(listId,errorId,rowErrors,summaryMessage){
  var list=g(listId),err=g(errorId),seen={},messages=[];
  if(list){
    list.querySelectorAll('.variant-row').forEach(function(row){
      var rowId=row.id.replace('vr-','');
      var msg=rowErrors&&rowErrors[rowId]?rowErrors[rowId]:'';
      row.classList.toggle('invalid',!!msg);
      if(msg){
        row.setAttribute('title',msg);
        if(!seen[msg]){
          seen[msg]=true;
          messages.push(msg);
        }
        var body=row.querySelector('.variant-body');
        var toggle=row.querySelector('.variant-toggle');
        if(body)body.classList.add('open');
        if(toggle)toggle.classList.add('open');
      } else {
        row.removeAttribute('title');
      }
    });
  }
  if(err){
    err.textContent=summaryMessage||messages[0]||'';
    err.style.display=err.textContent?'block':'none';
  }
}

function setMediaWarnings(prefix,warnings,status){
  var panel=g(prefix+'-media-readiness'),list=g(prefix+'-media-readiness-list');
  var messages=[],item;
  if(!panel||!list)return;
  panel.classList.remove('ready','warn');
  while(list.firstChild)list.removeChild(list.firstChild);

  if(status==='warn'){
    panel.classList.add('warn');
    messages=warnings&&warnings.length
      ?warnings
      :['Some variants still need media before the storefront preview will be consistent.'];
  } else if(status==='ready'){
    panel.classList.add('ready');
    messages=warnings&&warnings.length
      ?warnings
      :['All variants include at least one still image for consistent cards and modal previews.'];
  } else {
    messages=['Add variants to preview storefront media warnings.'];
  }

  messages.forEach(function(message){
    item=document.createElement('div');
    item.className='media-readiness-item';
    item.textContent=message;
    list.appendChild(item);
  });
}

function appendRowError(rowErrors,id,message){
  if(!id||!message)return;
  if(!rowErrors[id]){
    rowErrors[id]=message;
    return;
  }
  if(rowErrors[id].indexOf(message)===-1)rowErrors[id]+=' '+message;
}

function isLikelyMediaSource(src){
  var text=String(src||'').trim();
  if(!text)return false;
  return /^(?:https?|data|blob|file):/i.test(text)
    || text.indexOf('//')===0
    || text.indexOf('/')===0
    || text.indexOf('./')===0
    || text.indexOf('../')===0;
}

function hasStillMedia(variant){
  return !!((variant&&variant.mainImage)||((variant&&variant.angleImages)||[]).length);
}

function analyzeProductMedia(variants){
  var warnings=[],firstVariant,withoutStill=[];
  if(!variants||!variants.length)return{status:'idle',warnings:[]};

  firstVariant=variants[0];
  variants.forEach(function(variant){
    if(!hasStillMedia(variant))withoutStill.push(variant);
  });

  if(withoutStill.length===variants.length){
    warnings.push('No variant has a still image. Storefront cards and modal previews will fall back to swatches.');
  } else if(withoutStill.length){
    warnings.push('Some variants still lack photos. Shoppers will see a mix of photo and swatch-only states when switching colors.');
  }

  if(firstVariant&&!hasStillMedia(firstVariant)){
    warnings.push('Default variant "'+firstVariant.color+'" has no still image, so product cards will open on a swatch-only view.');
  }

  withoutStill.forEach(function(variant){
    var label=variant.color||'Default';
    if(variant.video||variant.model){
      warnings.push('Variant "'+label+'" has video or 3D media but no still image. Add a photo for card and modal previews.');
      return;
    }
    warnings.push('Variant "'+label+'" has no still image. Add a main image or angle shot.');
  });

  return {status:warnings.length?'warn':'ready',warnings:warnings};
}

function refreshMediaWarnings(prefix){
  var analysis=analyzeProductMedia(collectProductDraft(prefix).variants);
  setMediaWarnings(prefix,analysis.warnings,analysis.status);
  return analysis;
}

function refreshMediaWarningsForList(listId){
  var prefix=String(listId||'').split('-')[0];
  if(prefix==='np'||prefix==='ep')return refreshMediaWarnings(prefix);
  return null;
}

function refreshMediaWarningsForVariant(id){
  var row=g('vr-'+id),list=row&&row.parentElement;
  if(list&&list.id)return refreshMediaWarningsForList(list.id);
  return null;
}

function clearProductValidation(prefix){
  setFieldError(prefix+'-n',prefix+'-nerr','');
  setFieldError(prefix+'-p',prefix+'-perr','');
  setFieldError(prefix+'-sp',prefix+'-sperr','');
  setVariantErrors(prefix+'-variants',prefix+'-verr',{},'');
  setFormErrors(prefix+'-form-errors',[]);
  setMediaWarnings(prefix,[],'idle');
}

function applyProductValidation(prefix,validation){
  clearProductValidation(prefix);
  setFieldError(prefix+'-n',prefix+'-nerr',validation.fieldErrors.name||'');
  setFieldError(prefix+'-p',prefix+'-perr',validation.fieldErrors.price||'');
  setFieldError(prefix+'-sp',prefix+'-sperr',validation.fieldErrors.compareAt||'');
  setVariantErrors(prefix+'-variants',prefix+'-verr',validation.rowErrors,validation.fieldErrors.variants||'');
  setFormErrors(prefix+'-form-errors',validation.formErrors);
  setMediaWarnings(prefix,validation.mediaWarnings,validation.mediaStatus);
}

function focusFirstProductError(prefix,validation){
  var firstInvalidRow;
  if(validation.fieldErrors.name&&g(prefix+'-n')){g(prefix+'-n').focus();return;}
  if(validation.fieldErrors.price&&g(prefix+'-p')){g(prefix+'-p').focus();return;}
  if(validation.fieldErrors.compareAt&&g(prefix+'-sp')){g(prefix+'-sp').focus();return;}
  if(validation.fieldErrors.variants){
    firstInvalidRow=g(prefix+'-variants')&&g(prefix+'-variants').querySelector('.variant-row.invalid, .variant-row');
    if(firstInvalidRow&&firstInvalidRow.scrollIntoView)firstInvalidRow.scrollIntoView({block:'center',behavior:'smooth'});
  }
}

function collectProductDraft(prefix){
  return {
    name:normalizeInlineText((g(prefix+'-n')||{}).value),
    category:(g(prefix+'-c')||{}).value||'',
    priceRaw:(g(prefix+'-p')||{}).value,
    compareAtRaw:(g(prefix+'-sp')||{}).value,
    badge:(g(prefix+'-b')||{}).value||null,
    desc:String((g(prefix+'-d')||{}).value||'').trim(),
    features:readFeatures(prefix+'-features'),
    specs:String((g(prefix+'-specs')||{}).value||'').trim(),
    care:String((g(prefix+'-care')||{}).value||'').trim(),
    variants:readVariants(prefix+'-variants')
  };
}

function validateProductDraft(draft,currentId){
  var fieldErrors={},formErrors=[],rowErrors={},seenVariantNames={};
  var normalizedName=normalizeInlineText(draft.name);
  var price=parseMoneyInput(draft.priceRaw);
  var compareAt=parseMoneyInput(draft.compareAtRaw);
  var productMatch=products.find(function(p){
    return p.id!==currentId&&normalizeInlineText(p.name).toLowerCase()===normalizedName.toLowerCase();
  });
  var variants=(draft.variants||[]).map(function(variant){
    return {
      id:variant.id,
      color:normalizeInlineText(variant.color)||'Default',
      hex:String(variant.hex||'').trim(),
      mainImage:String(variant.mainImage||'').trim(),
      angleImages:Array.isArray(variant.angleImages)?variant.angleImages.map(function(src){return String(src||'').trim();}).filter(Boolean):[],
      video:String(variant.video||'').trim(),
      model:String(variant.model||'').trim()
    };
  });
  var mediaAnalysis=analyzeProductMedia(variants);

  if(!normalizedName)fieldErrors.name='Name required.';
  else if(normalizedName.length>90)fieldErrors.name='Keep product names under 90 characters.';
  else if(productMatch)fieldErrors.name='A product with this name already exists.';

  if(price===null)fieldErrors.price='Price required.';
  else if(isNaN(price)||price<=0)fieldErrors.price='Use a whole-dollar price above $0.';

  if(compareAt!==null){
    if(isNaN(compareAt)||compareAt<=0)fieldErrors.compareAt='Use a whole-dollar compare-at price above $0.';
    else if(!(price===null||isNaN(price))&&compareAt<=price)fieldErrors.compareAt='Compare-at price must be higher than the main price.';
  } else if(draft.badge==='sale') {
    fieldErrors.compareAt='Sale items need a compare-at price.';
  }

  if(!draft.category||!categories.find(function(cat){return cat.id===draft.category;})){
    formErrors.push('Choose a valid category before saving.');
  }

  if(!variants.length){
    fieldErrors.variants='Add at least one variant.';
  } else {
    variants.forEach(function(variant){
      var key=variant.color.toLowerCase();
      if(variant.color.length>40)appendRowError(rowErrors,variant.id,'Keep variant names under 40 characters.');
      if(seenVariantNames[key]){
        appendRowError(rowErrors,variant.id,'Variant names must be unique within a product.');
        appendRowError(rowErrors,seenVariantNames[key].id,'Variant names must be unique within a product.');
      } else {
        seenVariantNames[key]=variant;
      }
      if(!variant.hex)appendRowError(rowErrors,variant.id,'Each variant needs a swatch color or swatch image.');
      if(variant.hex.indexOf('img:')===0&&!isLikelyMediaSource(variant.hex.slice(4))){
        appendRowError(rowErrors,variant.id,'Swatch images must use a valid image URL or upload.');
      }
      if(variant.mainImage&&!isLikelyMediaSource(variant.mainImage)){
        appendRowError(rowErrors,variant.id,'Main images must use a valid image URL or upload.');
      }
      variant.angleImages.forEach(function(src,index){
        if(!isLikelyMediaSource(src)){
          appendRowError(rowErrors,variant.id,'Angle image '+(index+1)+' must use a valid image URL or upload.');
        }
      });
      if(variant.video&&!isLikelyMediaSource(variant.video)){
        appendRowError(rowErrors,variant.id,'Video links must use a valid URL.');
      }
      if(variant.model&&!isLikelyMediaSource(variant.model)){
        appendRowError(rowErrors,variant.id,'3D model links must use a valid URL.');
      }
    });
    if(Object.keys(rowErrors).length&&!fieldErrors.variants){
      fieldErrors.variants='Fix the highlighted variant rows before saving.';
    }
  }

  return {
    ok:!Object.keys(fieldErrors).length&&!formErrors.length,
    fieldErrors:fieldErrors,
    formErrors:formErrors,
    rowErrors:rowErrors,
    mediaWarnings:mediaAnalysis.warnings,
    mediaStatus:mediaAnalysis.status,
    product:{
      name:normalizedName,
      cat:draft.category,
      price:price,
      oldPrice:compareAt,
      badge:draft.badge||null,
      desc:draft.desc,
      features:draft.features,
      specs:draft.specs,
      care:draft.care,
      variants:variants
    }
  };
}

function clearNewProductForm(){
  ['np-n','np-p','np-sp','np-d','np-specs','np-care'].forEach(function(id){
    var el=g(id);
    if(el){el.value='';el.classList.remove('bad');}
  });
  g('np-b').value='';
  g('np-variants').innerHTML='';
  g('np-features').innerHTML='';
  clearProductValidation('np');
}

async function addProd(){
  var validation=validateProductDraft(collectProductDraft('np'),null);
  var previous;
  var p;
  if(!validation.ok){
    applyProductValidation('np',validation);
    focusFirstProductError('np',validation);
    toast('Fix the highlighted fields before saving');
    return;
  }
  previous=cloneAdminCatalogState();
  p=Object.assign({id:nid++,rating:5},validation.product);
  products.push(p);
  try{
    await save();
  }catch(e){
    restoreAdminCatalogState(previous);
    toast('Unable to save product');
    return;
  }
  clearNewProductForm();
  renderProds();renderDash();
  setTimeout(function(){var r=g('pr'+p.id);if(r){r.classList.add('hi');setTimeout(function(){r.classList.remove('hi');},1400);}},60);
  toast('Added "'+p.name+'"');if(g('np-n'))g('np-n').focus();
}

function openEdit(id){
  var p=products.find(function(x){return x.id===id;});if(!p)return;
  editId=id;fillCatSelects();
  clearProductValidation('ep');
  g('ep-n').value=p.name;g('ep-c').value=p.cat;g('ep-p').value=p.price;
  g('ep-sp').value=p.oldPrice||'';g('ep-b').value=p.badge||'';
  g('ep-d').value=p.desc||'';
  g('ep-specs').value=p.specs||'';g('ep-care').value=p.care||'';
  populateFeatures('ep-features',p.features||[]);
  show('msk-edit');
  populateVariants('ep-variants',p.variants||[]);
}
async function saveEdit(){
  var idx=products.findIndex(function(x){return x.id===editId;});if(idx<0)return;
  var validation=validateProductDraft(collectProductDraft('ep'),editId);
  var previous;
  var savedName;
  if(!validation.ok){
    applyProductValidation('ep',validation);
    focusFirstProductError('ep',validation);
    toast('Fix the highlighted fields before saving');
    return;
  }
  previous=cloneAdminCatalogState();
  products[idx]=Object.assign({},products[idx],validation.product);
  clearProductValidation('ep');
  savedName=products[idx].name;
  try{
    await save();
  }catch(e){
    restoreAdminCatalogState(previous);
    toast('Unable to save changes');
    return;
  }
  hide('msk-edit');editId=null;renderProds();renderDash();
  toast('Saved "'+savedName+'"');
}

// â”€â”€ FEATURES EDITOR â”€â”€
function addFeatureRow(listId,value){
  var list=document.getElementById(listId);if(!list)return;
  var row=document.createElement('div');row.className='feature-row-item';
  var input=document.createElement('input');input.className='fi';
  input.placeholder='e.g. Hand-formed brass, adjustable cord';input.value=value||'';
  var rm=document.createElement('button');rm.className='rm-feat';rm.textContent='\u00D7';rm.type='button';
  rm.addEventListener('click',function(){row.remove();});
  row.appendChild(input);row.appendChild(rm);list.appendChild(row);
}
function readFeatures(listId){
  var list=document.getElementById(listId);if(!list)return[];
  return Array.from(list.querySelectorAll('input')).map(function(i){return i.value.trim();}).filter(Boolean);
}
function populateFeatures(listId,features){
  var list=document.getElementById(listId);if(!list)return;
  list.innerHTML='';(features||[]).forEach(function(f){addFeatureRow(listId,f);});
}

// â”€â”€ CATEGORIES â”€â”€
function renderCats(){
  g('cat-grid').innerHTML=categories.map(function(c){
    var cnt=products.filter(function(p){return p.cat===c.id;}).length;
    return '<div class="cat-card">'
      +'<div class="cat-info-box"><div class="cat-n">'+c.name+'</div><div class="cat-c">'+cnt+' product'+(cnt===1?'':'s')+' - '+c.id+'</div></div>'
      +'<div class="acts">'
      +'<button class="sbtn" onclick="openEditCat(\''+c.id+'\')" style="font-size:11px">Edit</button>'
      +'<button class="dbtn" style="width:28px;height:28px;padding:0;border-radius:50%;display:flex;align-items:center;justify-content:center" onclick="askDel(\'category\',\''+c.id+'\',\''+c.name+'\')">&#10005;</button>'
      +'</div></div>';
  }).join('');
  g('cat-tbl').innerHTML=categories.map(function(c){
    var cnt=products.filter(function(p){return p.cat===c.id;}).length;
    return '<tr><td style="font-weight:500">'+c.name+'</td>'
      +'<td style="color:var(--mut);font-size:12px">'+c.id+'</td>'
      +'<td>'+cnt+'</td>'
      +'<td><div class="acts"><button class="sbtn" onclick="openEditCat(\''+c.id+'\')" style="font-size:11px">Edit</button>'
      +'<button class="dbtn" onclick="askDel(\'category\',\''+c.id+'\',\''+c.name+'\')">Delete</button></div></td></tr>';
  }).join('');
}
async function addCat(){
  var ne=g('nc-n'),name=ne.value.trim();
  var rawId;
  var previous;
  if(!name){ne.classList.add('bad');g('nc-nerr').style.display='block';ne.focus();return;}
  ne.classList.remove('bad');g('nc-nerr').style.display='none';
  rawId=g('nc-id').value.trim()||name.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
  if(categories.find(function(c){return c.id===rawId;})){toast('ID "'+rawId+'" already exists');return;}
  previous=cloneAdminCatalogState();
  categories.push({id:rawId,name:name});
  try{
    await save();
  }catch(e){
    restoreAdminCatalogState(previous);
    toast('Unable to save category');
    return;
  }
  ne.value='';g('nc-id').value='';
  renderCats();fillCatSelects();toast('Added "'+name+'"');
}
function openEditCat(id){
  var c=categories.find(function(x){return x.id===id;});if(!c)return;
  editCatId=id;g('ec-n').value=c.name;g('ec-id').value=c.id;
  show('msk-edit-cat');g('ec-n').focus();
}
async function saveEditCat(){
  var name=g('ec-n').value.trim();
  var newId=g('ec-id').value.trim()||name.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
  var previous;
  if(!name){toast('Name required');return;}
  if(newId!==editCatId&&categories.find(function(c){return c.id===newId;})){toast('ID already in use');return;}
  previous=cloneAdminCatalogState();
  if(newId!==editCatId)products.forEach(function(p){if(p.cat===editCatId)p.cat=newId;});
  var idx=categories.findIndex(function(c){return c.id===editCatId;});
  if(idx>-1)categories[idx]={id:newId,name:name};
  try{
    await save();
  }catch(e){
    restoreAdminCatalogState(previous);
    toast('Unable to update category');
    return;
  }
  hide('msk-edit-cat');editCatId=null;
  renderCats();fillCatSelects();renderDash();toast('Category updated');
}

// â”€â”€ DELETE â”€â”€
function askDel(type,target,name){
  delType=type;delTgt=target;
  g('del-desc').textContent=type==='product'
    ?'"'+name+'" will be permanently removed.'
    :'"'+name+'" will be deleted. Products remain but become uncategorised.';
  show('msk-del');
}
async function doDelete(){
  var previous=cloneAdminCatalogState();
  var message='';
  if(delType==='product'){
    products=products.filter(function(x){return x.id!==delTgt;});
    message='Deleted';
  }
  else if(delType==='category'){
    categories=categories.filter(function(c){return c.id!==delTgt;});
    message='Category deleted';
  }
  try{
    await save();
  }catch(e){
    restoreAdminCatalogState(previous);
    toast('Unable to delete item');
    return;
  }
  if(delType==='product'){renderProds();renderDash();toast(message);}
  else if(delType==='category'){renderCats();fillCatSelects();renderDash();toast(message);}
  hide('msk-del');delType=null;delTgt=null;
}

// â”€â”€ ORDERS â”€â”€
var ORDERS=[
  {id:'#1041',cust:'Margot Vidal',total:348,date:'Mar 14',status:'processing'},
  {id:'#1040',cust:'James Holloway',total:390,date:'Mar 13',status:'delivered'},
  {id:'#1039',cust:'Ayasha Nkosi',total:384,date:'Mar 13',status:'pending'},
  {id:'#1038',cust:'Tomas Bauer',total:520,date:'Mar 12',status:'delivered'},
  {id:'#1037',cust:'Lea Dupont',total:285,date:'Mar 12',status:'processing'},
  {id:'#1036',cust:'Riku Tanaka',total:920,date:'Mar 11',status:'delivered'},
  {id:'#1035',cust:'Isla Mackay',total:288,date:'Mar 11',status:'cancelled'},
];
function renderOrders(){
  var orders=getAdminOrders();
  var list=of==='all'?orders:orders.filter(function(o){return o.status===of;});
  g('otbl').innerHTML=list.map(function(o){
    var cs={pending:'ppend',processing:'pproc',delivered:'pdel',cancelled:'pcanc'}[o.status]||'';
    return '<tr><td style="font-weight:500;color:var(--acc)">'+o.id+'</td><td>'+(o.cust||o.email||'Guest')+'</td>'
      +'<td style="font-weight:500">$'+o.total+'</td><td style="color:var(--mut)">'+o.date+'</td>'
      +'<td><span class="pill '+cs+'">'+o.status+'</span></td>'
      +'<td><button class="sbtn" onclick="toast(\'Viewing '+o.id+'\')">View</button></td></tr>';
  }).join('') || '<tr><td colspan="6" style="text-align:center;padding:24px;color:var(--mut)">No orders yet</td></tr>';
}
function filterOrders(v){of=v;renderOrders();}

// â”€â”€ INVENTORY â”€â”€
function renderInv(){
  g('itbl').innerHTML=products.map(function(p,i){
    var stock=[32,5,18,44,2,12,8,29,67,14,3,21][i]||10;
    var pct=Math.min(100,Math.round(stock/50*100));
    var col=stock===0?'var(--red)':stock<6?'#a06c10':'var(--grn)';
    var sc=stock===0?'pcanc':stock<6?'plow':'pdel';
    return '<tr><td><div class="pcell"><div class="thumb">'+thumbFor(p)+'</div><span style="font-weight:500">'+p.name+'</span></div></td>'
      +'<td style="color:var(--mut);font-size:11px">AE-'+String(1001+p.id)+'</td>'
      +'<td style="font-weight:500">$'+p.price+'</td>'
      +'<td><div class="ibar-w"><div class="ibar-f" style="width:'+pct+'%;background:'+col+'"></div></div>'
      +'<span style="font-size:12px;font-weight:500;color:'+col+'">'+stock+'</span></td>'
      +'<td><span class="pill '+sc+'">'+(stock===0?'Out of stock':stock<6?'Low stock':'In stock')+'</span></td>'
      +'<td><button class="sbtn" onclick="toast(\'Restock ordered\')">Restock</button></td></tr>';
  }).join('');
}

// â”€â”€ VARIANTS READ/WRITE â”€â”€
function readVariants(listId){
  var rows=g(listId).querySelectorAll('.variant-row');
  var result=[];
  rows.forEach(function(row){
    var id=row.id.replace('vr-','');
    var color=(g('vcn-'+id)||{}).value||'Default';
    var hex=readVariantHex(id);
    var mainImg=g('mimg-'+id);
    var mainSrc=mainImg&&mainImg.style.display!=='none'?mainImg.src:'';
    var angles=[];var videoSrc='';var modelSrc='';
    var grid=g('vg-'+id);
    if(grid){
      grid.querySelectorAll('.gallery-thumb').forEach(function(thumb){
        if(thumb.classList.contains('is-video'))videoSrc=thumb.getAttribute('data-video')||'';
        else if(thumb.classList.contains('is-model'))modelSrc=thumb.getAttribute('data-model')||'';
        else{var img=thumb.querySelector('img');if(img)angles.push(img.src);}
      });
    }
    if(!videoSrc){var vi=g('vid-'+id);videoSrc=vi?vi.value.trim():'';}
    if(!modelSrc){var mi=g('mdl-'+id);modelSrc=mi?mi.value.trim():'';}
    result.push({id:id,color:color,hex:hex,mainImage:mainSrc,angleImages:angles,video:videoSrc,model:modelSrc});
  });
  return result;
}

function populateVariants(listId, variants) {
  var list = g(listId);
  list.innerHTML = '';
  if (!variants || !variants.length) {
    refreshMediaWarningsForList(listId);
    return;
  }

  variants.forEach(function(v) {
    addVariantRow._populating = true;
    addVariantRow(listId);
    addVariantRow._populating = false;
    var rows = list.querySelectorAll('.variant-row');
    if (rows.length === 0) return;
    var id = rows[rows.length - 1].id.replace('vr-', '');

    // Color name â€” synchronous
    var cn = g('vcn-' + id);
    if (cn) { cn.value = v.color || ''; updateVariantName(id); }

    // Main image â€” synchronous (elements created inline in addVariantRow)
    if (v.mainImage) setMainImage(id, v.mainImage);

    // Angle images â€” synchronous
    var imgs = v.angleImages || v.images || [];
    imgs.forEach(function(src) { appendAngleImg(id, src); });

    // Video â€” synchronous
    var vi = g('vid-' + id);
    if (vi && v.video) {
      vi.value = v.video;
      var vt = g('vthumb-' + id);
      if (vt) vt.style.display = 'flex';
      addVideoThumbToGrid(id);
    }

    // 3D model â€” synchronous
    var mi = g('mdl-' + id);
    if (mi && v.model) {
      mi.value = v.model;
      var mt = g('mdlthumb-' + id);
      if (mt) mt.style.display = 'flex';
      addModelThumbToGrid(id);
    }

    // Color swatch â€” store data synchronously so readVariantHex works immediately
    var sw = g('sw-' + id);
    if (sw) {
      if (v.hex && v.hex.indexOf('img:') === 0) {
        sw.setAttribute('data-swimg', v.hex.slice(4));
      } else {
        sw.setAttribute('data-colors', v.hex || '#c9a96e|solid');
      }
    }
    // Visual redraw deferred â€” purely cosmetic
    setTimeout(function() { populateColorSlots(id, v.hex || '#c9a96e'); }, 50);
  });
  refreshMediaWarningsForList(listId);
}

function updateVariantSwatch(id){updateSwatchPreview(id);}
function removeVariantRow(id,listId){
  var row=g('vr-'+id);
  var resolvedListId=listId||(row&&row.parentElement&&row.parentElement.id)||'';
  if(row)row.remove();
  if(resolvedListId)refreshMediaWarningsForList(resolvedListId);
}

function readVariantHex(id){
  var sw=g('sw-'+id);
  if(sw&&sw.getAttribute('data-swimg'))return 'img:'+sw.getAttribute('data-swimg');
  if(sw&&sw.getAttribute('data-colors'))return sw.getAttribute('data-colors');
  return '#cccccc|solid';
}

function populateColorSlots(id,hexValue){
  var slots=g('slots-'+id);if(!slots)return;
  slots.innerHTML='';
  if(hexValue&&hexValue.indexOf('img:')===0){
    var imgSrc=hexValue.slice(4);
    setTimeout(function(){
      var tabImg=g('swt-img-'+id),tabColor=g('swt-color-'+id);
      var imgPanel=g('swp-img-'+id),colorPanel=g('swp-color-'+id);
      if(tabImg){tabImg.classList.add('on');tabColor.classList.remove('on');}
      if(imgPanel){imgPanel.classList.add('on');colorPanel.classList.remove('on');}
      // Draw the saved cropped data URL directly onto the preview canvas â€” no crop picker
      var sw=g('sw-'+id);
      if(sw&&sw.getContext){
        var img=new Image();
        img.onload=function(){
          var s=sw.width,ctx=sw.getContext('2d');
          ctx.clearRect(0,0,s,s);
          ctx.save();
          ctx.beginPath();ctx.arc(s/2,s/2,s/2-1,0,Math.PI*2);ctx.clip();
          ctx.drawImage(img,0,0,s,s);
          ctx.restore();
          ctx.beginPath();ctx.arc(s/2,s/2,s/2-1,0,Math.PI*2);
          ctx.strokeStyle='rgba(0,0,0,.18)';ctx.lineWidth=1.5;ctx.stroke();
          sw.setAttribute('data-swimg',imgSrc);
          var vsw=g('vsw-'+id);
          if(vsw){vsw.style.backgroundImage='url('+imgSrc+')';vsw.style.backgroundSize='cover';vsw.style.borderRadius='50%';}
          var prev=g('swimgprev-'+id);
          if(prev){prev.src=imgSrc;prev.style.display='block';}
        };
        img.src=imgSrc;
      }
    },60);
    return;
  }
  var mode='solid',colorStr=hexValue||'#c9a96e';
  if(colorStr.indexOf('|')>-1){var parts=colorStr.split('|');colorStr=parts[0];mode=parts[1]||'solid';}
  var colors=colorStr.split(',').filter(Boolean);
  colors.forEach(function(col){addColorSlot(id,col.trim());});
  setTimeout(function(){
    var row=g('blend-'+id);
    if(row)row.querySelectorAll('.blend-btn').forEach(function(b){b.classList.toggle('on',b.getAttribute('data-mode')===mode);});
    updateSwatchPreview(id);
  },30);
}
