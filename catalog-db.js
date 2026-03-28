const fs = require('fs');
const path = require('path');
const { DatabaseSync } = require('node:sqlite');
const defaults = require('./shared/default-catalog');

function clone(value) {
  return JSON.parse(JSON.stringify(value));
}

function normalizeCatalog(input) {
  const categories = Array.isArray(input && input.categories) ? input.categories : [];
  const products = Array.isArray(input && input.products) ? input.products : [];

  return {
    categories: categories.map((category, index) => ({
      id: String((category && category.id) || '').trim(),
      name: String((category && category.name) || '').trim(),
      sortOrder: index
    })).filter((category) => category.id && category.name),
    products: products.map((product, index) => ({
      id: Number(product && product.id),
      name: String((product && product.name) || '').trim(),
      cat: String((product && product.cat) || '').trim(),
      price: Number(product && product.price) || 0,
      oldPrice: product && product.oldPrice != null && product.oldPrice !== '' ? Number(product.oldPrice) : null,
      badge: product && product.badge ? String(product.badge) : null,
      rating: Number(product && product.rating) || 5,
      desc: String((product && product.desc) || '').trim(),
      features: Array.isArray(product && product.features) ? product.features : [],
      specs: String((product && product.specs) || '').trim(),
      care: String((product && product.care) || '').trim(),
      variants: Array.isArray(product && product.variants) ? product.variants : [],
      sortOrder: index
    })).filter((product) => Number.isFinite(product.id) && product.name)
  };
}

function createCatalogStore(rootDir) {
  const dataDir = path.resolve(process.env.AETHER_DATA_DIR || path.join(rootDir, 'data'));
  const dbFile = path.join(dataDir, 'aether.sqlite');
  const repoSeedDbFile = path.join(rootDir, 'data', 'aether.sqlite');
  fs.mkdirSync(dataDir, { recursive: true });
  if (!fs.existsSync(dbFile) && repoSeedDbFile !== dbFile && fs.existsSync(repoSeedDbFile)) {
    fs.copyFileSync(repoSeedDbFile, dbFile);
  }

  const db = new DatabaseSync(dbFile);
  db.exec(`
    PRAGMA journal_mode = WAL;
    CREATE TABLE IF NOT EXISTS categories (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      sort_order INTEGER NOT NULL DEFAULT 0
    );
    CREATE TABLE IF NOT EXISTS products (
      id INTEGER PRIMARY KEY,
      name TEXT NOT NULL,
      cat TEXT NOT NULL,
      price INTEGER NOT NULL DEFAULT 0,
      old_price INTEGER,
      badge TEXT,
      rating INTEGER NOT NULL DEFAULT 5,
      description TEXT,
      features_json TEXT NOT NULL DEFAULT '[]',
      specs TEXT,
      care TEXT,
      variants_json TEXT NOT NULL DEFAULT '[]',
      sort_order INTEGER NOT NULL DEFAULT 0
    );
  `);

  const insertCategory = db.prepare('INSERT INTO categories (id, name, sort_order) VALUES (?, ?, ?)');
  const insertProduct = db.prepare(`
    INSERT INTO products (
      id, name, cat, price, old_price, badge, rating, description, features_json, specs, care, variants_json, sort_order
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  function writeCatalogTx(catalog) {
    db.exec('BEGIN');
    try {
      db.exec('DELETE FROM products; DELETE FROM categories;');
      catalog.categories.forEach((category) => {
        insertCategory.run(category.id, category.name, category.sortOrder);
      });
      catalog.products.forEach((product) => {
        insertProduct.run(
          product.id,
          product.name,
          product.cat,
          product.price,
          product.oldPrice,
          product.badge,
          product.rating,
          product.desc,
          JSON.stringify(product.features || []),
          product.specs,
          product.care,
          JSON.stringify(product.variants || []),
          product.sortOrder
        );
      });
      db.exec('COMMIT');
    } catch (error) {
      db.exec('ROLLBACK');
      throw error;
    }
  }

  function readCatalog() {
    const categories = db.prepare('SELECT id, name FROM categories ORDER BY sort_order ASC, name ASC').all();
    const products = db.prepare(`
      SELECT id, name, cat, price, old_price, badge, rating, description, features_json, specs, care, variants_json
      FROM products
      ORDER BY sort_order ASC, id ASC
    `).all().map((row) => ({
      id: row.id,
      name: row.name,
      cat: row.cat,
      price: row.price,
      oldPrice: row.old_price,
      badge: row.badge,
      rating: row.rating,
      desc: row.description || '',
      features: JSON.parse(row.features_json || '[]'),
      specs: row.specs || '',
      care: row.care || '',
      variants: JSON.parse(row.variants_json || '[]')
    }));
    return {
      categories: categories.map((category) => ({ id: category.id, name: category.name })),
      products
    };
  }

  function writeCatalog(catalog) {
    const normalized = normalizeCatalog(catalog);
    writeCatalogTx(normalized);
    return readCatalog();
  }

  if (!db.prepare('SELECT COUNT(*) AS count FROM products').get().count) {
    writeCatalog(defaults);
  }

  return {
    getCatalog() {
      return clone(readCatalog());
    },
    saveCatalog(catalog) {
      return clone(writeCatalog(catalog));
    },
    resetCatalog() {
      return clone(writeCatalog(defaults));
    }
  };
}

module.exports = { createCatalogStore };
