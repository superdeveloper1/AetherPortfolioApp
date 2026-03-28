(async function bootstrapStorefront() {
  window.aetherStoreReady = false;
  if (typeof syncCatalogFromServer === 'function') {
    await syncCatalogFromServer({ render: false, auth: false, silent: true });
  }
  renderAll();
  handleAuthStateChange();
  if (window.aetherLegacyCatalogRestored && typeof showToast === 'function') {
    showToast('Restored your older products to the shared catalog');
    window.aetherLegacyCatalogRestored = false;
  }
  window.aetherStoreReady = true;
})();
