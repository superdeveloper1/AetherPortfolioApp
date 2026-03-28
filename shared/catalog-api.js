(function(global) {
  function clone(value) {
    return JSON.parse(JSON.stringify(value));
  }

  function normalizeCatalog(payload) {
    return {
      categories: Array.isArray(payload && payload.categories) ? payload.categories : [],
      products: Array.isArray(payload && payload.products) ? payload.products : []
    };
  }

  function readLegacyCatalog() {
    var products;
    var categories;
    try {
      products = JSON.parse(localStorage.getItem('aether_products') || 'null');
      categories = JSON.parse(localStorage.getItem('aether_categories') || 'null');
    } catch (error) {
      return null;
    }
    if (!Array.isArray(products) || !products.length) return null;
    if (!Array.isArray(categories) || !categories.length) return null;
    return normalizeCatalog({
      products: clone(products),
      categories: clone(categories)
    });
  }

  function productKey(product) {
    return String(product && product.id) + '::' + String(product && product.name || '').toLowerCase();
  }

  function categoryKey(category) {
    return String(category && category.id || '').toLowerCase();
  }

  function catalogMatchesDefaults(catalog) {
    var defaults = normalizeCatalog({
      categories: global.AETHER_DEFAULT_CATS || [],
      products: global.AETHER_DEFAULT_PRODS || []
    });
    if (catalog.products.length !== defaults.products.length || catalog.categories.length !== defaults.categories.length) {
      return false;
    }
    return defaults.products.every(function(product, index) {
      var current = catalog.products[index];
      return current && product && current.id === product.id && current.name === product.name;
    }) && defaults.categories.every(function(category, index) {
      var current = catalog.categories[index];
      return current && category && current.id === category.id && current.name === category.name;
    });
  }

  function shouldRestoreLegacyCatalog(serverCatalog, legacyCatalog) {
    var serverProductKeys = {};
    var serverCategoryKeys = {};
    var legacyHasExtraProduct = false;
    var legacyHasExtraCategory = false;
    var migrated = localStorage.getItem('aether_catalog_legacy_migrated_v1') === '1';
    if (!legacyCatalog) return false;
    serverCatalog.products.forEach(function(product) {
      serverProductKeys[productKey(product)] = true;
    });
    serverCatalog.categories.forEach(function(category) {
      serverCategoryKeys[categoryKey(category)] = true;
    });
    legacyHasExtraProduct = legacyCatalog.products.some(function(product) {
      return !serverProductKeys[productKey(product)];
    });
    legacyHasExtraCategory = legacyCatalog.categories.some(function(category) {
      return !serverCategoryKeys[categoryKey(category)];
    });
    if (!legacyHasExtraProduct && !legacyHasExtraCategory) return false;
    if (migrated && !catalogMatchesDefaults(serverCatalog)) return false;
    if (legacyCatalog.products.length > serverCatalog.products.length) return true;
    return catalogMatchesDefaults(serverCatalog);
  }

  async function requestCatalog(url, options) {
    var response = await fetch(url, Object.assign({
      cache: 'no-store',
      credentials: 'same-origin'
    }, options || {}));
    var payload = null;
    var requestError;
    try {
      payload = await response.json();
    } catch (error) {
      payload = null;
    }
    if (!response.ok) {
      requestError = new Error(payload && payload.error ? payload.error : 'Catalog request failed with status ' + response.status);
      requestError.status = response.status;
      requestError.payload = payload;
      throw requestError;
    }
    return payload;
  }

  global.AetherCatalogApi = {
    fetchCatalog: async function() {
      return normalizeCatalog(await requestCatalog('/api/catalog'));
    },
    saveCatalog: async function(catalog) {
      var payload = await requestCatalog('/api/catalog', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(catalog || {})
      });
      return normalizeCatalog(payload && payload.catalog ? payload.catalog : payload);
    },
    resetCatalog: async function() {
      var payload = await requestCatalog('/api/catalog/reset', { method: 'POST' });
      return normalizeCatalog(payload && payload.catalog ? payload.catalog : payload);
    },
    restoreLegacyCatalogIfNeeded: async function(serverCatalog) {
      var legacyCatalog = readLegacyCatalog();
      var restored;
      if (!shouldRestoreLegacyCatalog(normalizeCatalog(serverCatalog), legacyCatalog)) {
        return normalizeCatalog(serverCatalog);
      }
      try {
        restored = await this.saveCatalog(legacyCatalog);
      } catch (error) {
        return normalizeCatalog(serverCatalog);
      }
      localStorage.setItem('aether_catalog_legacy_migrated_v1', '1');
      localStorage.setItem('aether_catalog_updated_at', String(Date.now()));
      global.aetherLegacyCatalogRestored = true;
      return restored;
    }
  };
})(window);
