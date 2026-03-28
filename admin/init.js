g('admin-auth-submit').addEventListener('click', async function(){
  var button=this;
  if(!window.AetherAdminApi||typeof AetherAdminApi.signIn!=='function'){
    setAdminAuthError('Admin login is unavailable right now.');
    return;
  }
  button.disabled=true;
  setAdminAuthError('');
  try{
    setAdminSession(await AetherAdminApi.signIn(
      (g('admin-auth-email').value||'').trim(),
      g('admin-auth-password').value||'',
      {persist:!!(g('admin-auth-remember')&&g('admin-auth-remember').checked)}
    ));
    await syncAdminCatalogFromServer({silent:true,allowLegacyRestore:true});
    fillCatSelects();
    renderDash();
    renderProds();
    renderCats();
    renderInv();
    renderOrders();
  }catch(error){
    setAdminSession({
      configured:error&&error.status===503?false:true,
      authenticated:false,
      email:'',
      role:''
    });
    setAdminAuthError(error&&error.message?error.message:'Unable to sign in');
  }finally{
    button.disabled=false;
  }
});
g('admin-signout-btn').addEventListener('click', async function(){
  if(window.AetherAdminApi&&typeof AetherAdminApi.signOut==='function'){
    try{await AetherAdminApi.signOut();}catch(error){}
  }
  setAdminSession({configured:true,authenticated:false,email:'',role:''});
});
window.addEventListener('storage', function(e){
  if(e.key==='aether_users'||e.key==='aether_orders'){
    renderDash();
    renderOrders();
  } else if(e.key==='aether_catalog_updated_at'){
    syncAdminCatalogFromServer({silent:true}).then(function(){
      fillCatSelects();
      renderDash();
      renderProds();
      renderCats();
      renderInv();
    });
  }
});

// INIT
(async function bootstrapAdmin(){
  window.aetherAdminReady = false;
  await refreshAdminSession();
  if(document.getElementById('admin-session-label').textContent==='Admin not configured'){
    setAdminAuthError('Set AETHER_OWNER_EMAIL, AETHER_OWNER_PASSWORD, and AETHER_ADMIN_SESSION_SECRET on the server.');
  }
  await syncAdminCatalogFromServer({silent:true,allowLegacyRestore:!!getOwnerUser()});
  fillCatSelects();
  renderDash();
  renderOrders();
  if(window.aetherLegacyCatalogRestored){
    toast('Restored your older products to the shared catalog');
    window.aetherLegacyCatalogRestored = false;
  }
  window.aetherAdminReady = true;
})();
