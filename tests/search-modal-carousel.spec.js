const { test, expect } = require('@playwright/test');

const BASE_URL = 'http://127.0.0.1:4174';
const STORE_URL = BASE_URL + '/store';
const ADMIN_URL = BASE_URL + '/admin';

async function waitForStoreReady(page) {
  await page.waitForFunction(() => window.aetherStoreReady === true);
}

async function waitForAdminReady(page) {
  await page.waitForFunction(() => window.aetherAdminReady === true);
}

function buildLegacyCatalog(productName) {
  return {
    categories: [
      { id: 'lighting', name: 'Lighting' },
      { id: 'objects', name: 'Objects' },
      { id: 'archive', name: 'Archive' }
    ],
    products: [
      {
        id: 1,
        name: 'Arc Brass Pendant',
        cat: 'lighting',
        price: 348,
        oldPrice: null,
        badge: 'new',
        rating: 5,
        desc: 'Hand-formed brass pendant.',
        variants: [{ id: 'v1', color: 'Brass', hex: '#c9a96e', images: [] }]
      },
      {
        id: 77,
        name: productName,
        cat: 'archive',
        price: 615,
        oldPrice: null,
        badge: 'new',
        rating: 5,
        desc: 'Recovered from legacy browser storage.',
        variants: [{ id: 'v77', color: 'Recovered', hex: '#7a6f5c', images: [] }]
      }
    ]
  };
}

function makeDataSvg(label, color) {
  return `data:image/svg+xml;utf8,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="600"><rect width="100%" height="100%" fill="${color}"/><text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle" font-size="48" fill="white">${label}</text></svg>`
  )}`;
}

async function seedRegressionProduct(page) {
  await page.evaluate((seed) => {
    var product = window.products[0];
    product.name = 'Search Modal Test Product';
    product.variants = [
      {
        id: 'v1',
        color: 'Gold',
        hex: '#c9a96e',
        mainImage: seed.mainOne,
        angleImages: [seed.angleOne, seed.angleTwo],
        images: [seed.mainOne, seed.angleOne, seed.angleTwo]
      },
      {
        id: 'v2',
        color: 'Black',
        hex: '#111111',
        mainImage: seed.mainTwo,
        angleImages: [seed.mainOne],
        images: [seed.mainTwo, seed.mainOne]
      }
    ];
    window.renderAll();
  }, {
    mainOne: makeDataSvg('MAIN-1', '#7b5b2b'),
    angleOne: makeDataSvg('ANGLE-1', '#365f91'),
    angleTwo: makeDataSvg('ANGLE-2', '#8b3a3a'),
    mainTwo: makeDataSvg('MAIN-2', '#202020')
  });
}

async function seedSurfaceBgProduct(page) {
  await page.evaluate((seed) => {
    var product = window.products[0];
    product.name = 'Surface Background Test Product';
    product.variants = [
      {
        id: 'sample-v1',
        color: 'Purple Clouds',
        hex: seed.hexOne,
        surfaceBg: '#e8d4ec,#c2d3f6|gradient-d',
        mainImage: seed.mainOne,
        angleImages: [],
        images: [seed.mainOne]
      },
      {
        id: 'sample-v2',
        color: 'Galaxy',
        hex: seed.hexTwo,
        surfaceBg: '#1a2340,#4f4d7f|gradient-d',
        mainImage: seed.mainTwo,
        angleImages: [],
        images: [seed.mainTwo]
      }
    ];
    window.renderAll();
  }, {
    hexOne: '#978baa',
    hexTwo: '#5e6b7a',
    mainOne: makeDataSvg('MAIN-1', '#c8a8da'),
    mainTwo: makeDataSvg('MAIN-2', '#24314b')
  });
}

async function readModalState(page) {
  return page.evaluate(() => {
    var thumbs = Array.from(document.querySelectorAll('#modal-thumbs .modal-thumb'));
    var activeThumbIndex = thumbs.findIndex(function(el) {
      return el.classList.contains('active');
    }) + 1;
    var mainImg = document.querySelector('#modal-main-img img');

    return {
      searchOpen: document.getElementById('search-bar').classList.contains('open'),
      colorName: document.getElementById('modal-color-name').textContent.trim(),
      activeThumbIndex: activeThumbIndex,
      mainSrc: mainImg ? mainImg.getAttribute('src') : ''
    };
  });
}

async function readHeroState(page) {
  return page.evaluate(() => {
    var activeDot = document.querySelector('#hero-dots .hero-dot.active');
    return {
      activeIdx: activeDot ? activeDot.getAttribute('data-idx') : '',
      badgeName: document.getElementById('hero-badge-name').textContent.trim()
    };
  });
}

async function readCardState(page, selector) {
  return page.locator(selector).evaluate((card) => {
    var preview = card.querySelector('.product-img-inner');
    var img = preview ? preview.querySelector('img') : null;
    var block = preview ? preview.querySelector('.color-block') : null;
    var swatches = Array.from(card.querySelectorAll('.swatch'));
    return {
      imgSrc: img ? img.getAttribute('src') : '',
      blockBg: block ? getComputedStyle(block).backgroundColor : '',
      activeSwatchIndex: swatches.findIndex(function(el) {
        return el.classList.contains('active');
      })
    };
  });
}

async function readWishlistState(page) {
  return page.evaluate(() => {
    var items = window.AetherAuth ? window.AetherAuth.getWishlist() : [];
    var btn = document.getElementById('modal-wishlist-btn');
    return {
      count: Array.isArray(items) ? items.length : 0,
      buttonText: btn ? btn.textContent.trim() : '',
      pressed: btn ? btn.getAttribute('aria-pressed') : ''
    };
  });
}

async function readHeaderAccountSummary(page) {
  return page.evaluate(() => {
    var wrap = document.getElementById('account-summary');
    return {
      visible: !!(wrap && getComputedStyle(wrap).display !== 'none'),
      wishlist: document.getElementById('account-summary-wishlist-count') ? document.getElementById('account-summary-wishlist-count').textContent.trim() : '',
      orders: document.getElementById('account-summary-order-count') ? document.getElementById('account-summary-order-count').textContent.trim() : ''
    };
  });
}

async function readSearchSuggestionText(page) {
  return page.locator('#search-suggestions').innerText();
}

async function signUpStoreUser(page, name, email, password) {
  await page.click('#account-btn');
  await page.click('#auth-tab-signup');
  await page.fill('#auth-signup-name', name);
  await page.fill('#auth-signup-email', email);
  await page.fill('#auth-signup-password', password);
  await page.click('#auth-signup-submit');
}

async function signInAdmin(page, options = {}) {
  await page.fill('#admin-auth-email', 'owner@aether.store');
  await page.fill('#admin-auth-password', 'AetherOwner123!');
  if (options.persist) {
    await page.check('#admin-auth-remember');
  } else {
    await page.uncheck('#admin-auth-remember');
  }
  await page.click('#admin-auth-submit');
}

async function clearAdminSession(page) {
  await page.context().clearCookies();
}

test.beforeEach(async ({ request }) => {
  await request.post(BASE_URL + '/api/catalog/reset');
});

test('search results swatches update the visible storefront card', async ({ page }) => {
  await page.goto(STORE_URL, { waitUntil: 'load' });
  await waitForStoreReady(page);
  await seedRegressionProduct(page);

  await page.click('#search-btn');
  await expect(page.locator('#search-bar')).toHaveClass(/open/);

  await page.fill('#search-input', 'search modal');
  await expect(page.locator('#page-shop')).toHaveClass(/active/);
  await expect(page.locator('#shop-grid #pc-1')).toBeVisible();

  var state = await readCardState(page, '#shop-grid #pc-1');
  expect(state.activeSwatchIndex).toBe(0);
  expect(state.imgSrc).toContain('MAIN-1');

  await page.click('#shop-grid #pc-1 .swatch:nth-child(2)');
  state = await readCardState(page, '#shop-grid #pc-1');
  expect(state.activeSwatchIndex).toBe(1);
  expect(state.imgSrc).toContain('MAIN-2');
});

test('sampled swatches stay flat while modal surfaces stay clean', async ({ page }) => {
  await page.goto(STORE_URL, { waitUntil: 'load' });
  await waitForStoreReady(page);
  await seedSurfaceBgProduct(page);

  await expect(page.locator('#featured-grid #pc-1 .swatch').first()).toBeVisible();
  var cardState = await page.locator('#featured-grid #pc-1').evaluate((card) => {
    var swatch = card.querySelector('.swatch');
    var style = swatch ? getComputedStyle(swatch) : null;
    return {
      backgroundImage: style ? style.backgroundImage : '',
      backgroundColor: style ? style.backgroundColor : ''
    };
  });
  expect(cardState.backgroundImage).toBe('none');
  expect(cardState.backgroundColor).toBe('rgb(151, 139, 170)');

  await page.click('#featured-grid #pc-1');
  await expect(page.locator('#modal-overlay')).toHaveClass(/open/);

  var modalState = await page.evaluate(() => {
    var swatch = document.querySelector('#modal-color-btns .modal-color-btn');
    var gallery = document.querySelector('#modal .modal-gallery');
    var main = document.getElementById('modal-main-img');
    var swatchStyle = swatch ? getComputedStyle(swatch) : null;
    var galleryStyle = gallery ? getComputedStyle(gallery) : null;
    var mainStyle = main ? getComputedStyle(main) : null;
    return {
      swatchBackgroundImage: swatchStyle ? swatchStyle.backgroundImage : '',
      galleryBackgroundImage: galleryStyle ? galleryStyle.backgroundImage : '',
      mainBackgroundImage: mainStyle ? mainStyle.backgroundImage : ''
    };
  });

  expect(modalState.swatchBackgroundImage).toBe('none');
  expect(modalState.galleryBackgroundImage).toContain('linear-gradient');
  expect(modalState.mainBackgroundImage).toContain('linear-gradient');
});

test('mobile product modal stays fully inside the viewport', async ({ browser }) => {
  const context = await browser.newContext({
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true
  });
  const page = await context.newPage();

  await page.goto(STORE_URL, { waitUntil: 'load' });
  await waitForStoreReady(page);
  await page.evaluate(() => {
    openModal(window.products[0].id, 0);
  });
  await expect(page.locator('#modal-overlay')).toHaveClass(/open/);
  await page.waitForTimeout(350);

  const rect = await page.evaluate(() => {
    const modal = document.getElementById('modal');
    const box = modal.getBoundingClientRect();
    return {
      left: box.left,
      top: box.top,
      right: box.right,
      bottom: box.bottom,
      width: box.width,
      height: box.height,
      viewportWidth: window.innerWidth,
      viewportHeight: window.innerHeight
    };
  });

  expect(rect.left).toBeGreaterThanOrEqual(-1);
  expect(rect.top).toBeGreaterThanOrEqual(-1);
  expect(rect.right).toBeLessThanOrEqual(rect.viewportWidth + 1);
  expect(rect.bottom).toBeLessThanOrEqual(rect.viewportHeight + 1);
  expect(Math.abs(rect.width - rect.viewportWidth)).toBeLessThanOrEqual(6);
  expect(rect.height).toBeGreaterThan(rect.viewportHeight * 0.8);

  await context.close();
});

test('product modal wishlist tracks the selected variant', async ({ page }) => {
  await page.goto(STORE_URL, { waitUntil: 'load' });
  await waitForStoreReady(page);
  await seedRegressionProduct(page);
  await page.evaluate(() => {
    localStorage.clear();
    window.AetherAuth.ensureSeed();
  });
  await page.reload({ waitUntil: 'load' });
  await waitForStoreReady(page);
  await seedRegressionProduct(page);
  await signUpStoreUser(page, 'Wishlist Tester', 'wishlist@example.com', 'secret12');
  await page.click('#logo-btn');

  await page.click('#featured-grid #pc-1');
  await expect(page.locator('#modal-overlay')).toHaveClass(/open/);

  var state = await readWishlistState(page);
  expect(state.count).toBe(0);
  expect(state.buttonText).toContain('Save to Wishlist');
  expect(state.pressed).toBe('false');

  await page.click('#modal-wishlist-btn');
  state = await readWishlistState(page);
  expect(state.count).toBe(1);
  expect(state.buttonText).toContain('Saved');
  expect(state.pressed).toBe('true');

  await page.click('#modal-color-btns .modal-color-btn:nth-child(2)');
  state = await readWishlistState(page);
  expect(state.count).toBe(1);
  expect(state.buttonText).toContain('Save to Wishlist');
  expect(state.pressed).toBe('false');

  await page.click('#modal-wishlist-btn');
  state = await readWishlistState(page);
  expect(state.count).toBe(2);
  expect(state.buttonText).toContain('Saved');
  expect(state.pressed).toBe('true');

  await page.click('#modal-wishlist-btn');
  state = await readWishlistState(page);
  expect(state.count).toBe(1);
  expect(state.buttonText).toContain('Save to Wishlist');
  expect(state.pressed).toBe('false');
});

test('signed-in header summary tracks wishlist and orders', async ({ page }) => {
  await page.goto(STORE_URL, { waitUntil: 'load' });
  await waitForStoreReady(page);
  await seedRegressionProduct(page);
  await page.evaluate(() => {
    localStorage.clear();
    sessionStorage.clear();
    window.AetherAuth.ensureSeed();
  });
  await page.reload({ waitUntil: 'load' });
  await seedRegressionProduct(page);
  await signUpStoreUser(page, 'Header Tester', 'header@example.com', 'secret12');

  var summary = await readHeaderAccountSummary(page);
  expect(summary.visible).toBe(true);
  expect(summary.wishlist).toBe('0');
  expect(summary.orders).toBe('0');

  await page.click('#logo-btn');
  await page.click('#featured-grid #pc-1');
  await expect(page.locator('#modal-overlay')).toHaveClass(/open/);
  await page.click('#modal-wishlist-btn');

  summary = await readHeaderAccountSummary(page);
  expect(summary.wishlist).toBe('1');
  expect(summary.orders).toBe('0');

  await page.keyboard.press('Escape');
  await page.click('#featured-grid #pc-1 .add-to-cart');
  await page.click('#cart-btn');
  await page.click('#checkout-btn');

  summary = await readHeaderAccountSummary(page);
  expect(summary.wishlist).toBe('1');
  expect(summary.orders).toBe('1');

  await page.click('#account-summary-orders');
  await expect(page.locator('#page-account')).toHaveClass(/active/);
  await expect(page.locator('#account-order-count')).toContainText('1 orders');
  await expect(page.locator('#account-order-list .account-order-thumb').first()).toBeVisible();
});

test('search suggestions and empty states guide product discovery', async ({ page }) => {
  await page.goto(STORE_URL, { waitUntil: 'load' });
  await waitForStoreReady(page);

  await page.click('#search-btn');
  await expect(page.locator('#search-bar')).toHaveClass(/open/);

  await page.fill('#search-input', 'cera');
  await expect(page.locator('#search-suggestions')).toBeVisible();
  await expect(page.locator('#search-suggestions')).toContainText('Studio Ceramic Vase');

  await page.click('#search-suggestions [data-search-product="3"]');
  await expect(page.locator('#modal-overlay')).toHaveClass(/open/);
  await expect(page.locator('#modal-name')).toContainText('Studio Ceramic Vase');

  await page.keyboard.press('Escape');
  await page.click('#search-btn');
  await page.fill('#search-input', 'zzznomatch');

  await expect(page.locator('#page-shop')).toHaveClass(/active/);
  await expect(page.locator('#shop-grid')).toContainText('Nothing found for "zzznomatch"');
  await expect(page.locator('#shop-grid [data-search-clear="true"]')).toBeVisible();

  await page.click('#shop-grid [data-search-clear="true"]');
  await expect(page.locator('#shop-grid .product-card')).toHaveCount(9);
});

test('portfolio case-study page renders live metrics and spec sections', async ({ page }) => {
  await page.goto(BASE_URL + '/', { waitUntil: 'load' });
  await page.waitForFunction(() => document.querySelectorAll('#hero-stats .stat-card').length === 6);
  await expect(page.locator('h1')).toContainText('shared SQLite catalog');
  await expect(page.locator('#capability-grid .story-card')).toHaveCount(6);
  await expect(page.locator('#architecture-stack .stack-card')).toHaveCount(5);
  await expect(page.locator('#spec-grid .spec-card')).toHaveCount(4);
  await expect(page.locator('#download-specs')).toBeVisible();
});

test('admin page is blocked until the owner signs in', async ({ page }) => {
  await page.goto(ADMIN_URL, { waitUntil: 'load' });
  await waitForAdminReady(page);
  await clearAdminSession(page);
  await page.reload({ waitUntil: 'load' });
  await waitForAdminReady(page);

  await expect(page.locator('#admin-auth-gate')).toBeVisible();
  await expect(page.locator('#admin-session-label')).toContainText('Owner required');

  await signInAdmin(page);

  await expect(page.locator('#admin-auth-gate')).toBeHidden();
  await expect(page.locator('#admin-session-label')).toContainText('owner@aether.store');
});

test('admin keep me signed in stores the session only when selected', async ({ page }) => {
  await page.goto(ADMIN_URL, { waitUntil: 'load' });
  await waitForAdminReady(page);
  await clearAdminSession(page);
  await page.reload({ waitUntil: 'load' });
  await waitForAdminReady(page);

  await signInAdmin(page);
  let cookies = await page.context().cookies();
  let adminCookie = cookies.find((cookie) => cookie.name === 'aether_admin_session');
  expect(adminCookie).toBeTruthy();
  expect(adminCookie.expires).toBe(-1);

  await page.click('#admin-signout-btn');
  await signInAdmin(page, { persist: true });
  cookies = await page.context().cookies();
  adminCookie = cookies.find((cookie) => cookie.name === 'aether_admin_session');
  expect(adminCookie).toBeTruthy();
  expect(adminCookie.expires).toBeGreaterThan(0);
});

test('password preview toggles reveal storefront and admin passwords before submit', async ({ browser }) => {
  const storePage = await browser.newPage();
  await storePage.goto(STORE_URL, { waitUntil: 'load' });
  await waitForStoreReady(storePage);
  await storePage.click('#account-btn');
  await storePage.fill('#auth-signin-password', 'secret12');
  await expect(storePage.locator('#auth-signin-password')).toHaveAttribute('type', 'password');
  await storePage.click('#auth-signin-password-toggle');
  await expect(storePage.locator('#auth-signin-password')).toHaveAttribute('type', 'text');
  await expect(storePage.locator('#auth-signin-password-toggle')).toHaveText('Hide');
  await expect(storePage.locator('#auth-signin-password')).toHaveValue('secret12');

  await storePage.click('#auth-tab-signup');
  await storePage.fill('#auth-signup-password', 'preview123');
  await storePage.click('#auth-signup-password-toggle');
  await expect(storePage.locator('#auth-signup-password')).toHaveAttribute('type', 'text');
  await expect(storePage.locator('#auth-signup-password')).toHaveValue('preview123');

  const adminPage = await browser.newPage();
  await adminPage.goto(ADMIN_URL, { waitUntil: 'load' });
  await waitForAdminReady(adminPage);
  await adminPage.fill('#admin-auth-password', 'AetherOwner123!');
  await expect(adminPage.locator('#admin-auth-password')).toHaveAttribute('type', 'password');
  await adminPage.click('#admin-auth-password-toggle');
  await expect(adminPage.locator('#admin-auth-password')).toHaveAttribute('type', 'text');
  await expect(adminPage.locator('#admin-auth-password-toggle')).toHaveText('Hide');
  await expect(adminPage.locator('#admin-auth-password')).toHaveValue('AetherOwner123!');

  await storePage.close();
  await adminPage.close();
});

test('admin product validation blocks malformed products before save', async ({ page }) => {
  await page.goto(ADMIN_URL, { waitUntil: 'load' });
  await waitForAdminReady(page);
  await clearAdminSession(page);
  await page.reload({ waitUntil: 'load' });
  await waitForAdminReady(page);
  await signInAdmin(page);

  await page.locator('.nb', { hasText: 'Products' }).click();
  await expect(page.locator('#v-products')).toHaveClass(/on/);

  var initialCount = await page.locator('#ptbl tr').count();
  var addProductButton = page.locator('#v-products .gbtn').first();

  await page.fill('#np-n', 'Validation Test Product');
  await page.fill('#np-p', '120');
  await addProductButton.click();

  await expect(page.locator('#np-verr')).toBeVisible();
  await expect(page.locator('#np-verr')).toContainText('Add at least one variant');
  await expect(page.locator('#ptbl tr')).toHaveCount(initialCount);

  await page.click('button.add-variant-btn');
  await page.locator('#np-variants .variant-row').nth(0).locator('input[id^="vcn-"]').fill('Cloud');
  await page.click('button.add-variant-btn');
  await page.locator('#np-variants .variant-row').nth(1).locator('input[id^="vcn-"]').fill('Cloud');
  await addProductButton.click();

  await expect(page.locator('#np-verr')).toBeVisible();
  await expect(page.locator('#np-verr')).toContainText('highlighted variant rows');
  await expect(page.locator('#np-variants .variant-row.invalid')).toHaveCount(2);
  await expect(page.locator('#ptbl tr')).toHaveCount(initialCount);

  await page.locator('#np-variants .variant-row').nth(1).locator('input[id^="vcn-"]').fill('Storm');
  await addProductButton.click();

  await expect(page.locator('#np-verr')).toBeHidden();
  await expect(page.locator('#ptbl tr')).toHaveCount(initialCount + 1);
  await expect(page.locator('#ptbl')).toContainText('Validation Test Product');
});

test('admin storefront readiness warns when variants lack still images', async ({ page }) => {
  await page.goto(ADMIN_URL, { waitUntil: 'load' });
  await waitForAdminReady(page);
  await clearAdminSession(page);
  await page.reload({ waitUntil: 'load' });
  await waitForAdminReady(page);
  await signInAdmin(page);

  await page.locator('.nb', { hasText: 'Products' }).click();
  await expect(page.locator('#v-products')).toHaveClass(/on/);
  await expect(page.locator('#np-media-readiness-list')).toContainText('Add variants to preview storefront media warnings.');

  await page.locator('#v-products button.add-variant-btn').first().click();
  const firstRow = page.locator('#np-variants .variant-row').nth(0);
  await firstRow.locator('input[id^="vcn-"]').fill('Cloud');

  await expect(page.locator('#np-media-readiness')).toHaveClass(/warn/);
  await expect(page.locator('#np-media-readiness-list')).toContainText('Default variant "Cloud" has no still image');

  await firstRow.locator('input[id^="murl-"]').fill(makeDataSvg('CLOUD', '#7999d9'));
  await firstRow.locator('.url-row button').first().click();

  await expect(page.locator('#np-media-readiness')).toHaveClass(/ready/);
  await expect(page.locator('#np-media-readiness-list')).toContainText('All variants include at least one still image');

  await page.locator('#v-products button.add-variant-btn').first().click();
  const secondRow = page.locator('#np-variants .variant-row').nth(1);
  await secondRow.locator('input[id^="vcn-"]').fill('Night');

  await expect(page.locator('#np-media-readiness')).toHaveClass(/warn/);
  await expect(page.locator('#np-media-readiness-list')).toContainText('Some variants still lack photos');
  await expect(page.locator('#np-media-readiness-list')).toContainText('Variant "Night" has no still image');

  await secondRow.locator('input[id^="murl-"]').fill(makeDataSvg('NIGHT', '#232323'));
  await secondRow.locator('.url-row button').first().click();

  await expect(page.locator('#np-media-readiness')).toHaveClass(/ready/);
  await expect(page.locator('#np-media-readiness-list')).toContainText('All variants include at least one still image');
});

test('legacy browser catalog is restored into the shared database after owner sign-in', async ({ browser }) => {
  const legacyCatalog = buildLegacyCatalog('Recovered Archive Lamp');
  const page = await browser.newPage();
  await page.addInitScript((catalog) => {
    localStorage.setItem('aether_products', JSON.stringify(catalog.products));
    localStorage.setItem('aether_categories', JSON.stringify(catalog.categories));
    localStorage.removeItem('aether_catalog_legacy_migrated_v1');
  }, legacyCatalog);
  await page.goto(ADMIN_URL, { waitUntil: 'load' });
  await waitForAdminReady(page);
  await signInAdmin(page);
  await page.locator('.nb', { hasText: 'Products' }).click();
  await expect(page.locator('#ptbl')).toContainText('Recovered Archive Lamp');

  const verifyPage = await browser.newPage();
  await verifyPage.goto(STORE_URL, { waitUntil: 'load' });
  await waitForStoreReady(verifyPage);
  await verifyPage.click('#search-btn');
  await verifyPage.fill('#search-input', 'recovered archive');
  await expect(verifyPage.locator('#shop-grid')).toContainText('Recovered Archive Lamp');

  await page.close();
  await verifyPage.close();
});

test('admin catalog saves are visible to storefront visitors', async ({ browser }) => {
  const adminPage = await browser.newPage();
  await adminPage.goto(ADMIN_URL, { waitUntil: 'load' });
  await waitForAdminReady(adminPage);
  await clearAdminSession(adminPage);
  await adminPage.reload({ waitUntil: 'load' });
  await waitForAdminReady(adminPage);
  await signInAdmin(adminPage);

  await adminPage.locator('.nb', { hasText: 'Products' }).click();
  await expect(adminPage.locator('#v-products')).toHaveClass(/on/);
  await adminPage.fill('#np-n', 'Shared Catalog Lamp');
  await adminPage.fill('#np-p', '222');
  await adminPage.click('#v-products button.add-variant-btn');
  await adminPage.locator('#np-variants .variant-row').nth(0).locator('input[id^="vcn-"]').fill('Brass');
  await adminPage.locator('#v-products .gbtn').first().click();
  await expect(adminPage.locator('#ptbl')).toContainText('Shared Catalog Lamp');

  const storePage = await browser.newPage();
  await storePage.goto(STORE_URL, { waitUntil: 'load' });
  await waitForStoreReady(storePage);
  await storePage.click('#search-btn');
  await storePage.fill('#search-input', 'shared catalog');
  await expect(storePage.locator('#shop-grid')).toContainText('Shared Catalog Lamp');

  await adminPage.close();
  await storePage.close();
});

test('product modal carousel stays responsive after search', async ({ page }) => {
  await page.goto(STORE_URL, { waitUntil: 'load' });
  await waitForStoreReady(page);
  await seedRegressionProduct(page);

  await page.click('#search-btn');
  await expect(page.locator('#search-bar')).toHaveClass(/open/);

  await page.fill('#search-input', 'search modal');
  await page.click('#shop-grid #pc-1');

  await expect(page.locator('#modal-overlay')).toHaveClass(/open/);

  var state = await readModalState(page);
  expect(state.searchOpen).toBe(false);
  expect(state.colorName).toBe('Gold');
  expect(state.activeThumbIndex).toBe(1);
  expect(state.mainSrc).toContain('MAIN-1');

  await page.click('#modal-thumbs .modal-thumb:nth-child(2)');
  state = await readModalState(page);
  expect(state.activeThumbIndex).toBe(2);
  expect(state.mainSrc).toContain('ANGLE-1');

  await page.click('#modal-color-btns .modal-color-btn:nth-child(2)');
  state = await readModalState(page);
  expect(state.colorName).toBe('Black');
  expect(state.activeThumbIndex).toBe(1);
  expect(state.mainSrc).toContain('MAIN-2');

  await page.keyboard.press('Escape');
  await expect(page.locator('#modal-overlay')).not.toHaveClass(/open/);

  await page.click('#search-btn');
  await page.fill('#search-input', 'search modal');
  await page.click('#shop-grid #pc-1');
  await expect(page.locator('#modal-overlay')).toHaveClass(/open/);

  await page.click('#modal-thumbs .modal-thumb:nth-child(2)');
  state = await readModalState(page);
  expect(state.activeThumbIndex).toBe(2);
  expect(state.mainSrc).toContain('ANGLE-1');

  await page.keyboard.press('Escape');
  await expect(page.locator('#modal-overlay')).not.toHaveClass(/open/);

  await page.click('#nav-home');
  var heroState = await readHeroState(page);
  expect(heroState.activeIdx).toBe('0');

  await page.click('#hero-dots .hero-dot[data-idx="2"]');
  heroState = await readHeroState(page);
  expect(heroState.activeIdx).toBe('2');
});
