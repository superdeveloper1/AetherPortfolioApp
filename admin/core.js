// â”€â”€ DATA â”€â”€
var DEFAULT_CATS = [
  {id:'lighting',name:'Lighting'},
  {id:'furniture',name:'Furniture'},
  {id:'objects',name:'Objects'},
  {id:'textiles',name:'Textiles'}
];
var DEFAULT_PRODS = [
  {id:1,name:'Arc Brass Pendant',cat:'lighting',price:348,oldPrice:null,badge:'new',rating:5,desc:'Hand-formed brass pendant. 32cm diameter.',
   variants:[{id:'v1',color:'Brass',hex:'#c9a96e',images:[]},{id:'v2',color:'Matte Black',hex:'#2a2a2a',images:[]}]},
  {id:2,name:'Travertine Side Table',cat:'furniture',price:520,oldPrice:680,badge:'sale',rating:5,desc:'Honed travertine on blackened steel.',
   variants:[{id:'v1',color:'Natural',hex:'#d4c4a8',images:[]}]},
  {id:3,name:'Studio Ceramic Vase',cat:'objects',price:128,oldPrice:null,badge:'new',rating:5,desc:'Wheel-thrown stoneware, matte ash glaze.',
   variants:[{id:'v1',color:'Ash Grey',hex:'#a0a0a0',images:[]},{id:'v2',color:'Terracotta',hex:'#c07050',images:[]},{id:'v3',color:'Cream',hex:'#f0e8d8',images:[]}]},
  {id:4,name:'Linen Throw',cat:'textiles',price:195,oldPrice:null,badge:null,rating:4,desc:'100% stonewashed Belgian linen.',
   variants:[{id:'v1',color:'Natural',hex:'#d4c4a8',images:[]},{id:'v2',color:'Slate',hex:'#708090',images:[]}]},
  {id:5,name:'Wabi-Sabi Mirror',cat:'objects',price:285,oldPrice:null,badge:'new',rating:5,desc:'Hand-cut mirror, raw oak frame.',
   variants:[{id:'v1',color:'Oak',hex:'#b8860b',images:[]}]},
  {id:6,name:'Shaker Chair',cat:'furniture',price:460,oldPrice:null,badge:null,rating:4,desc:'Solid ash, woven rush seat.',
   variants:[{id:'v1',color:'Light Ash',hex:'#d4c4a8',images:[]},{id:'v2',color:'Dark Walnut',hex:'#4a2c0a',images:[]}]},
  {id:7,name:'Oxide Table Lamp',cat:'lighting',price:215,oldPrice:265,badge:'sale',rating:5,desc:'Iron-oxide ceramic base, linen shade.',
   variants:[{id:'v1',color:'Rust',hex:'#8b3a1a',images:[]},{id:'v2',color:'Sage',hex:'#7a9a7a',images:[]}]},
  {id:8,name:'Linen Cushion',cat:'textiles',price:89,oldPrice:null,badge:null,rating:4,desc:'Hand-knotted wool blend.',
   variants:[{id:'v1',color:'Ecru',hex:'#f0e8d8',images:[]},{id:'v2',color:'Charcoal',hex:'#404040',images:[]}]}
];
var ORDERS=[
  {id:'#1041',cust:'Margot Vidal',total:348,date:'Mar 14',status:'processing'},
  {id:'#1040',cust:'James Holloway',total:390,date:'Mar 13',status:'delivered'},
  {id:'#1039',cust:'Ayasha Nkosi',total:384,date:'Mar 13',status:'pending'},
  {id:'#1038',cust:'Tomas Bauer',total:520,date:'Mar 12',status:'delivered'},
  {id:'#1037',cust:'Lea Dupont',total:285,date:'Mar 12',status:'processing'},
  {id:'#1036',cust:'Riku Tanaka',total:920,date:'Mar 11',status:'delivered'},
  {id:'#1035',cust:'Isla Mackay',total:288,date:'Mar 11',status:'cancelled'},
];

function cloneCatalogState(value){
  return JSON.parse(JSON.stringify(value));
}

if(Array.isArray(window.AETHER_DEFAULT_CATS)&&window.AETHER_DEFAULT_CATS.length){
  DEFAULT_CATS=cloneCatalogState(window.AETHER_DEFAULT_CATS);
}
if(Array.isArray(window.AETHER_DEFAULT_PRODS)&&window.AETHER_DEFAULT_PRODS.length){
  DEFAULT_PRODS=cloneCatalogState(window.AETHER_DEFAULT_PRODS);
}

function load(){
  return {
    products: cloneCatalogState(DEFAULT_PRODS),
    categories: cloneCatalogState(DEFAULT_CATS)
  };
}

function applyCatalogSnapshot(catalog){
  products=Array.isArray(catalog&&catalog.products)?cloneCatalogState(catalog.products):cloneCatalogState(DEFAULT_PRODS);
  categories=Array.isArray(catalog&&catalog.categories)?cloneCatalogState(catalog.categories):cloneCatalogState(DEFAULT_CATS);
  window.products=products;
  window.categories=categories;
  syncCatalogCounters();
  return {products:products,categories:categories};
}

function currentCatalog(){
  return {
    products: cloneCatalogState(products),
    categories: cloneCatalogState(categories)
  };
}

function broadcastCatalogUpdate(){
  try{localStorage.setItem('aether_catalog_updated_at',String(Date.now()));}catch(e){}
}

async function syncAdminCatalogFromServer(opts){
  opts=opts||{};
  if(!window.AetherCatalogApi||typeof AetherCatalogApi.fetchCatalog!=='function'){
    return currentCatalog();
  }
  try{
    var catalog=await AetherCatalogApi.fetchCatalog();
    if(opts.allowLegacyRestore&&typeof AetherCatalogApi.restoreLegacyCatalogIfNeeded==='function'){
      catalog=await AetherCatalogApi.restoreLegacyCatalogIfNeeded(catalog);
    }
    return applyCatalogSnapshot(catalog);
  }catch(e){
    if(!opts.silent&&window.console&&console.warn)console.warn('Unable to sync catalog from server.',e);
    return currentCatalog();
  }
}

async function save(){
  if(!window.AetherCatalogApi||typeof AetherCatalogApi.saveCatalog!=='function'){
    return currentCatalog();
  }
  try{
    applyCatalogSnapshot(await AetherCatalogApi.saveCatalog(currentCatalog()));
    broadcastCatalogUpdate();
    return currentCatalog();
  }catch(e){
    if(e&&e.status===401){
      setAdminSession({configured:true,authenticated:false,email:'',role:''});
      setAdminAuthError('Owner sign in required.');
    }
    throw e;
  }
}

async function resetToDefaults(){
  if(!confirm('Reset all products and categories to defaults? This cannot be undone.'))return false;
  try{
    if(window.AetherCatalogApi&&typeof AetherCatalogApi.resetCatalog==='function'){
      applyCatalogSnapshot(await AetherCatalogApi.resetCatalog());
    }else{
      applyCatalogSnapshot(load());
    }
    broadcastCatalogUpdate();
    fillCatSelects();
    renderDash();
    renderProds();
    renderCats();
    renderInv();
    toast('Reset to defaults');
    return true;
  }catch(e){
    if(e&&e.status===401){
      setAdminSession({configured:true,authenticated:false,email:'',role:''});
      setAdminAuthError('Owner sign in required.');
    }
    toast('Unable to reset catalog');
    return false;
  }
}

var d=load(), products=d.products, categories=d.categories;
var nid = 1;
var vid = 1000;
var adminSession = {configured:true,authenticated:false,email:'',role:''};

function syncCatalogCounters(){
  nid = products.reduce(function(m, p) { return Math.max(m, Number(p.id) || 0); }, 0) + 1;
  vid = products.reduce(function(max, p) {
    if (!p.variants || !p.variants.length) return max;
    var pMax = p.variants.reduce(function(vMax, v) {
      var num = parseInt(String(v.id || 'v0').replace('v', ''), 10);
      return Math.max(vMax, isNaN(num) ? 0 : num);
    }, 0);
    return Math.max(max, pMax);
  }, 1000);
}

syncCatalogCounters();
window.aetherAdminReady = false;
window.syncAdminCatalogFromServer = syncAdminCatalogFromServer;
window.cloneAdminCatalogState = currentCatalog;
window.restoreAdminCatalogState = applyCatalogSnapshot;

var pf='',of='all',delType=null,delTgt=null,editId=null,editCatId=null;

function g(id){return document.getElementById(id);}
function show(id){g(id).style.display='flex';}
function hide(id){g(id).style.display='none';}
var tT;
function toast(m){var t=g('toast');t.textContent=m;t.classList.add('on');clearTimeout(tT);tT=setTimeout(function(){t.classList.remove('on');},2400);}
function getAdminOrders(){return window.AetherAuth ? AetherAuth.getOrders() : [];}
function getOwnerUser(){
  return adminSession&&adminSession.authenticated
    ?{email:adminSession.email,role:adminSession.role||'owner'}
    :null;
}
function setAdminSession(session){
  adminSession={
    configured:!(session&&session.configured===false),
    authenticated:!!(session&&session.authenticated),
    email:String(session&&session.email||''),
    role:String(session&&session.role||'')
  };
  syncAdminAccess();
  return adminSession;
}
async function refreshAdminSession(){
  if(!window.AetherAdminApi||typeof AetherAdminApi.fetchSession!=='function'){
    return setAdminSession({configured:false,authenticated:false,email:'',role:''});
  }
  try{
    return setAdminSession(await AetherAdminApi.fetchSession());
  }catch(e){
    if(window.console&&console.warn)console.warn('Unable to verify admin session.',e);
    return setAdminSession({configured:false,authenticated:false,email:'',role:''});
  }
}
function setAdminAuthError(msg){var el=g('admin-auth-error');if(!el)return;el.textContent=msg||'';el.classList.toggle('show',!!msg);}
function syncAdminAccess(){
  var user=getOwnerUser(), gate=g('admin-auth-gate'), label=g('admin-session-label'), signout=g('admin-signout-btn');
  if(label) label.textContent=user&&user.role==='owner'?(user.email||'Owner session'):(adminSession.configured?'Owner required':'Admin not configured');
  if(signout) signout.style.display=user&&user.role==='owner'?'':'none';
  if(gate) gate.style.display=user&&user.role==='owner'?'none':'flex';
}
window.refreshAdminSession = refreshAdminSession;
window.setAdminSession = setAdminSession;

// â”€â”€ NAV â”€â”€
function nav(name,el){
  document.querySelectorAll('.view').forEach(function(v){v.classList.remove('on');});
  document.querySelectorAll('.nb').forEach(function(b){b.classList.remove('on');});
  g('v-'+name).classList.add('on');
  el.classList.add('on');
  if(name==='dashboard')renderDash();
  if(name==='products'){fillCatSelects();renderProds();}
  if(name==='categories')renderCats();
  if(name==='orders')renderOrders();
  if(name==='inventory')renderInv();
}

function fillCatSelects(){
  ['np-c','ep-c'].forEach(function(id){
    var el=g(id);if(!el)return;
    el.innerHTML=categories.map(function(c){return '<option value="'+c.id+'">'+c.name+'</option>';}).join('');
  });
}

