const liveStats = {
  products: '--',
  categories: '--',
  tests: '15',
  apiRoutes: '5',
  storeModules: '7',
  adminModules: '4'
};

const capabilityCards = [
  {
    kicker: 'Customer Commerce',
    title: 'Storefront discovery and product storytelling',
    body: 'Sticky navigation, live search suggestions, category filtering, merchandising hero surfaces, product cards, and no-result recovery states support exploration without a framework runtime.'
  },
  {
    kicker: 'Product Detail UX',
    title: 'Variant-aware modal system',
    body: 'The product modal supports color swatches, thumbnail galleries, specs, care instructions, related items, quantity controls, media fallbacks, and add-to-cart actions after search or filtered navigation.'
  },
  {
    kicker: 'Account Layer',
    title: 'Wishlist, orders, and sign-in flows',
    body: 'Browser-based customer accounts include sign up, sign in, password reveal controls, per-user wishlist persistence, order history cards, and account summary counters in the header.'
  },
  {
    kicker: 'Owner Operations',
    title: 'Admin workspace with validation',
    body: 'The owner-only admin area includes product and category CRUD, media readiness warnings, variant builders, validation before save, inventory views, and order snapshots.'
  },
  {
    kicker: 'Shared Data',
    title: 'Central catalog for every visitor',
    body: 'The storefront and admin now hydrate from the same SQLite-backed catalog API, so changes made by the owner are visible to every storefront visitor instead of living in one browser only.'
  },
  {
    kicker: 'Regression Safety',
    title: 'Browser-tested critical paths',
    body: 'A Playwright suite covers swatches, modal stability after search, auth visibility toggles, admin access, validation, readiness warnings, legacy restore behavior, and shared catalog visibility.'
  }
];

const architectureLayers = [
  {
    kicker: 'Layer 1',
    title: 'Presentation surfaces',
    body: 'Three HTML entry points define the user-facing system: the storefront, the owner admin workspace, and this portfolio case-study page.'
  },
  {
    kicker: 'Layer 2',
    title: 'Feature modules',
    body: 'The storefront is split across core, catalog, cart, modal, experience, bindings, and bootstrap modules. The admin is split across core, variants, views, and init.'
  },
  {
    kicker: 'Layer 3',
    title: 'Shared browser services',
    body: 'Shared services handle auth and session logic, default catalog seeding, and API communication so the two applications can reuse common concerns without duplicating code.'
  },
  {
    kicker: 'Layer 4',
    title: 'Node API edge',
    body: 'A lightweight Node.js HTTP server serves static assets and exposes catalog endpoints for read, write, and reset actions with no-store caching and safe path resolution.'
  },
  {
    kicker: 'Layer 5',
    title: 'SQLite persistence',
    body: 'The catalog database stores categories and products, including serialized feature and variant payloads, which makes the catalog portable and shared across sessions.'
  }
];

const moduleAtlas = [
  {
    path: 'store/',
    title: 'Storefront modules',
    points: [
      'core.js manages catalog state, auth-driven UI, search normalization, wishlist state, and account rendering.',
      'catalog.js and experience.js render collections, hero surfaces, navigation, and category-driven browsing.',
      'cart.js and modal.js handle checkout, cart interactions, modal galleries, and product detail behavior.',
      'bindings.js wires DOM events, while bootstrap.js waits for catalog hydration before first render.'
    ]
  },
  {
    path: 'admin/',
    title: 'Owner workspace modules',
    points: [
      'core.js manages catalog hydration, counters, persistence, and reset behavior.',
      'variants.js powers swatch building, media uploads, previews, and variant editor controls.',
      'views.js renders dashboard, products, categories, validation, readiness warnings, and edit/delete flows.',
      'init.js enforces owner access and boots the admin after catalog sync.'
    ]
  },
  {
    path: 'shared/',
    title: 'Shared services',
    points: [
      'default-catalog.js seeds the baseline catalog in both Node and browser contexts.',
      'catalog-api.js wraps API reads, writes, resets, and legacy catalog recovery.',
      'auth.js provides browser-account records, session persistence modes, wishlist storage, orders, and password reveal controls.'
    ]
  },
  {
    path: 'tests/',
    title: 'Automation and QA',
    points: [
      'Playwright runs browser-level regressions against a dedicated test server on port 4174.',
      'The test harness uses an isolated data directory so test resets cannot wipe the live product catalog.',
      'Coverage focuses on high-value flows where UI regressions would immediately affect shoppers or the owner workflow.'
    ]
  }
];

const specGroups = [
  {
    title: 'Frontend Runtime',
    items: [
      { label: 'Primary stack', value: 'HTML5, CSS3, modular vanilla JavaScript' },
      { label: 'Entry points', value: ['store.html', 'admin.html', 'portfolio.html'] },
      { label: 'Storefront module files', value: ['store/core.js', 'store/catalog.js', 'store/cart.js', 'store/modal.js', 'store/experience.js', 'store/bindings.js', 'store/bootstrap.js'] },
      { label: 'Admin module files', value: ['admin/core.js', 'admin/variants.js', 'admin/views.js', 'admin/init.js'] }
    ]
  },
  {
    title: 'Backend + Data Layer',
    items: [
      { label: 'Server runtime', value: 'Node.js built on http, fs, and path with static asset serving plus JSON catalog routes' },
      { label: 'Database', value: 'SQLite via node:sqlite DatabaseSync' },
      { label: 'Catalog endpoints', value: ['GET /api/catalog', 'PUT /api/catalog', 'POST /api/catalog/reset', 'GET /api/admin/session', 'POST /api/admin/session'] },
      { label: 'Body limit', value: '25 MB JSON payload guard for catalog writes and media-rich variant payloads' },
      { label: 'Schema', value: ['categories(id, name, sort_order)', 'products(id, name, cat, price, old_price, badge, rating, description, features_json, specs, care, variants_json, sort_order)'] }
    ]
  },
  {
    title: 'Identity + State',
    items: [
      { label: 'Auth model', value: 'Browser-session account layer for shoppers plus a server-issued owner admin session cookie for catalog writes' },
      { label: 'Session persistence', value: 'Customer sessions remain browser-scoped; owner admin sessions use a signed cookie with optional persistence' },
      { label: 'User data keys', value: ['aether_users', 'aether_session', 'aether_orders'] },
      { label: 'Catalog sync signal', value: ['aether_catalog_updated_at'] },
      { label: 'Current boundary', value: 'Catalog is shared in SQLite; accounts, sessions, wishlists, and orders are still browser-scoped in the current prototype.' }
    ]
  },
  {
    title: 'Quality + Operations',
    items: [
      { label: 'Browser suite', value: '12 Playwright end-to-end regressions' },
      { label: 'Covered flows', value: ['swatches', 'wishlist state', 'header summaries', 'search UX', 'owner gating', 'remember me', 'password preview', 'validation', 'media readiness', 'legacy restore', 'shared catalog visibility', 'modal resilience after search'] },
      { label: 'Test isolation', value: 'AETHER_DATA_DIR points Playwright runs at .playwright-data so the live database remains untouched.' },
      { label: 'Caching', value: 'Live responses are served with no-store headers to avoid stale HTML and catalog state while iterating locally.' }
    ]
  }
];

const qaCards = [
  {
    kicker: 'Browser Regression Coverage',
    title: 'Critical user journeys are locked down',
    body: 'The Playwright suite intentionally focuses on flows that previously regressed: modal behavior after search, swatch updates, auth interactions, admin save constraints, and cross-surface catalog visibility.',
    points: [
      'Search result swatches update the correct card.',
      'Product modal variant controls stay responsive after search.',
      'Admin saves become visible to storefront visitors.',
      'Legacy browser catalog data can repopulate the shared database.'
    ]
  },
  {
    kicker: 'Operational Safeguards',
    title: 'The runtime now protects live data during QA',
    body: 'The test harness uses its own SQLite directory, which prevents automated resets from wiping the live storefront catalog while local development continues.',
    points: [
      'Port 4173 remains the live preview surface.',
      'Port 4174 is reserved for automated tests.',
      'SQLite test data is stored separately under .playwright-data.'
    ]
  },
  {
    kicker: 'Admin Hardening',
    title: 'Validation catches bad product data before save',
    body: 'Owner tools validate product names, pricing relationships, variant uniqueness, swatch definitions, media URLs, and readiness requirements before catalog writes reach the shared database.',
    points: [
      'Malformed products are blocked before persistence.',
      'Variant rows surface inline error states.',
      'Media readiness warnings flag broken storefront preview conditions.'
    ]
  }
];

const noteCards = [
  {
    kicker: 'Current Prototype Boundary',
    title: 'What is already shared vs. what remains browser-scoped',
    body: 'Products and categories are now server-backed and shared across visitors. Account records, sessions, wishlists, and order history remain browser-scoped in this local prototype architecture.'
  },
  {
    kicker: 'Production Upgrade Path',
    title: 'Next step for a hosted release',
    body: 'To move from polished prototype to production deployment, the next architectural step is server-side auth plus database-backed customer records, orders, and file storage.'
  },
  {
    kicker: 'Demonstration Value',
    title: 'Why this is portfolio-ready',
    body: 'This project shows UI craftsmanship, modular front-end structure, admin tooling, data persistence, testing discipline, and iterative debugging across real commerce flows.'
  }
];

function createRevealCard(className, innerHtml) {
  const element = document.createElement('article');
  element.className = className;
  element.dataset.reveal = 'true';
  element.innerHTML = innerHtml;
  return element;
}

function renderCapabilityCards() {
  const container = document.getElementById('capability-grid');
  capabilityCards.forEach((item) => {
    container.appendChild(createRevealCard('story-card', `
      <span class="card-kicker">${item.kicker}</span>
      <h3>${item.title}</h3>
      <p>${item.body}</p>
    `));
  });
}

function renderArchitecture() {
  const stack = document.getElementById('architecture-stack');
  const atlas = document.getElementById('module-atlas');

  architectureLayers.forEach((item) => {
    stack.appendChild(createRevealCard('stack-card', `
      <span class="card-kicker">${item.kicker}</span>
      <h3>${item.title}</h3>
      <p>${item.body}</p>
    `));
  });

  moduleAtlas.forEach((item) => {
    atlas.appendChild(createRevealCard('module-card', `
      <span class="module-path">${item.path}</span>
      <h3>${item.title}</h3>
      <ul>${item.points.map((point) => `<li>${point}</li>`).join('')}</ul>
    `));
  });
}

function renderValue(value) {
  if (Array.isArray(value)) {
    return `<div class="spec-chip-row">${value.map((entry) => `<span class="spec-chip">${entry}</span>`).join('')}</div>`;
  }
  return `<span>${value}</span>`;
}

function renderSpecs() {
  const container = document.getElementById('spec-grid');
  specGroups.forEach((group) => {
    container.appendChild(createRevealCard('spec-card', `
      <span class="card-kicker">Specification Group</span>
      <h3>${group.title}</h3>
      <dl>
        ${group.items.map((item) => `
          <div>
            <dt>${item.label}</dt>
            <dd>${renderValue(item.value)}</dd>
          </div>
        `).join('')}
      </dl>
    `));
  });
}

function renderQuality() {
  const qaGrid = document.getElementById('qa-grid');
  const notesGrid = document.getElementById('notes-grid');

  qaCards.forEach((item) => {
    qaGrid.appendChild(createRevealCard('quality-item', `
      <span class="card-kicker">${item.kicker}</span>
      <h3>${item.title}</h3>
      <p>${item.body}</p>
      <ul>${item.points.map((point) => `<li>${point}</li>`).join('')}</ul>
    `));
  });

  noteCards.forEach((item) => {
    notesGrid.appendChild(createRevealCard('note-card', `
      <span class="card-kicker">${item.kicker}</span>
      <h3>${item.title}</h3>
      <p>${item.body}</p>
    `));
  });
}

function renderStats() {
  const stats = [
    { value: liveStats.products, label: 'Live products in the shared catalog' },
    { value: liveStats.categories, label: 'Live categories available to the storefront' },
    { value: liveStats.tests, label: 'Playwright browser regressions' },
    { value: liveStats.apiRoutes, label: 'Catalog API routes' },
    { value: liveStats.storeModules, label: 'Storefront JavaScript modules' },
    { value: liveStats.adminModules, label: 'Admin JavaScript modules' }
  ];
  const container = document.getElementById('hero-stats');
  container.innerHTML = '';
  stats.forEach((item) => {
    container.appendChild(createRevealCard('stat-card', `
      <strong>${item.value}</strong>
      <span>${item.label}</span>
    `));
  });
}

async function hydrateLiveCatalogStats() {
  try {
    const response = await fetch('/api/catalog', { cache: 'no-store' });
    if (!response.ok) throw new Error('catalog fetch failed');
    const payload = await response.json();
    liveStats.products = String(Array.isArray(payload.products) ? payload.products.length : '--');
    liveStats.categories = String(Array.isArray(payload.categories) ? payload.categories.length : '--');
  } catch (error) {
    liveStats.products = 'live';
    liveStats.categories = 'shared';
  }
  renderStats();
}

function buildSpecExport() {
  return {
    project: 'AETHER Commerce Platform',
    generatedAt: new Date().toISOString(),
    liveMetrics: {
      products: liveStats.products,
      categories: liveStats.categories,
      browserTests: liveStats.tests,
      catalogApiRoutes: liveStats.apiRoutes,
      storefrontModules: liveStats.storeModules,
      adminModules: liveStats.adminModules
    },
    capabilities: capabilityCards,
    architectureLayers,
    moduleAtlas,
    technicalSpecifications: specGroups,
    qualityControls: qaCards,
    implementationNotes: noteCards
  };
}

function bindSpecDownload() {
  const button = document.getElementById('download-specs');
  button.addEventListener('click', () => {
    const blob = new Blob([JSON.stringify(buildSpecExport(), null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'aether-tech-specs.json';
    link.click();
    URL.revokeObjectURL(url);
  });
}

function bindRevealObserver() {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.16 });

  document.querySelectorAll('[data-reveal]').forEach((element) => observer.observe(element));
}

function renderFooterDate() {
  document.getElementById('portfolio-date').textContent =
    `Spec snapshot ${new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}`;
}

function bindBackToTop() {
  const button = document.getElementById('portfolio-back-to-top');
  const syncVisibility = () => {
    button.classList.toggle('visible', window.scrollY > 320);
  };

  button.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
  window.addEventListener('scroll', syncVisibility, { passive: true });
  syncVisibility();
}

function initPortfolio() {
  renderCapabilityCards();
  renderArchitecture();
  renderSpecs();
  renderQuality();
  renderStats();
  renderFooterDate();
  bindSpecDownload();
  bindBackToTop();
  bindRevealObserver();
  hydrateLiveCatalogStats();
}

initPortfolio();
