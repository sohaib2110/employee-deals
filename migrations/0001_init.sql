CREATE TABLE IF NOT EXISTS users(
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  email TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  phone TEXT,
  pass_hash TEXT NOT NULL,
  salt TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'employee',      -- employee | merchant | admin
  status TEXT NOT NULL DEFAULT 'active',      -- active | suspended
  company_id INTEGER,
  proof TEXT,                                  -- work email / employee id given for verification
  verification TEXT NOT NULL DEFAULT 'none',   -- none | pending | verified | rejected
  governorate TEXT,
  seen_bc INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE TABLE IF NOT EXISTS companies(
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL UNIQUE,
  name_en TEXT,
  domain TEXT,
  status TEXT NOT NULL DEFAULT 'approved',     -- approved | pending
  created_by INTEGER,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE TABLE IF NOT EXISTS merchants(
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL UNIQUE,
  store_name TEXT NOT NULL,
  description TEXT,
  governorate TEXT,
  address TEXT,
  phone TEXT,
  website TEXT,
  license_no TEXT,
  logo_id INTEGER,
  status TEXT NOT NULL DEFAULT 'pending',      -- pending | approved | suspended
  plan TEXT NOT NULL DEFAULT 'free',           -- free | pro | featured
  plan_until TEXT,
  commission_rate REAL NOT NULL DEFAULT 5,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE TABLE IF NOT EXISTS images(
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  owner_id INTEGER,
  mime TEXT NOT NULL,
  data TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE TABLE IF NOT EXISTS offers(
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  merchant_id INTEGER NOT NULL,
  title TEXT NOT NULL,
  title_en TEXT,
  description TEXT,
  terms TEXT,
  kind TEXT NOT NULL DEFAULT 'product',        -- product | service
  category TEXT NOT NULL,
  governorate TEXT NOT NULL DEFAULT 'all',
  company_id INTEGER,                          -- null = all employees; else exclusive to that company
  original_price REAL NOT NULL,
  discount_price REAL NOT NULL,
  start_at TEXT NOT NULL,
  end_at TEXT NOT NULL,
  stock INTEGER,                               -- null = unlimited
  image_id INTEGER,
  status TEXT NOT NULL DEFAULT 'pending',      -- pending | approved | rejected | paused
  reject_reason TEXT,
  featured INTEGER NOT NULL DEFAULT 0,
  views INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_offers_status ON offers(status, end_at);
CREATE INDEX IF NOT EXISTS idx_offers_merchant ON offers(merchant_id);
CREATE TABLE IF NOT EXISTS favorites(
  user_id INTEGER NOT NULL, offer_id INTEGER NOT NULL,
  PRIMARY KEY(user_id, offer_id)
);
CREATE TABLE IF NOT EXISTS orders(
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  code TEXT NOT NULL UNIQUE,
  offer_id INTEGER NOT NULL,
  merchant_id INTEGER NOT NULL,
  user_id INTEGER NOT NULL,
  qty INTEGER NOT NULL DEFAULT 1,
  unit_price REAL NOT NULL,
  total REAL NOT NULL,
  commission_rate REAL NOT NULL DEFAULT 0,
  commission REAL NOT NULL DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'pending',      -- pending | confirmed | completed | cancelled | rejected
  note TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_orders_user ON orders(user_id);
CREATE INDEX IF NOT EXISTS idx_orders_merchant ON orders(merchant_id);
CREATE TABLE IF NOT EXISTS reviews(
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  order_id INTEGER NOT NULL UNIQUE,
  offer_id INTEGER NOT NULL,
  merchant_id INTEGER NOT NULL,
  user_id INTEGER NOT NULL,
  rating INTEGER NOT NULL,
  comment TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE TABLE IF NOT EXISTS notifications(
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL,
  title TEXT NOT NULL,
  body TEXT,
  link TEXT,
  read INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_notif_user ON notifications(user_id, read);
CREATE TABLE IF NOT EXISTS broadcasts(
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  title TEXT NOT NULL,
  link TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE TABLE IF NOT EXISTS complaints(
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL,
  order_id INTEGER,
  merchant_id INTEGER,
  subject TEXT NOT NULL,
  body TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'open',         -- open | resolved
  admin_reply TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE TABLE IF NOT EXISTS ledger(
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  merchant_id INTEGER NOT NULL,
  kind TEXT NOT NULL,                          -- commission | subscription | ad | feature
  amount REAL NOT NULL,
  status TEXT NOT NULL DEFAULT 'due',          -- due | paid | void
  order_id INTEGER,
  note TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  paid_at TEXT
);
CREATE TABLE IF NOT EXISTS settings(key TEXT PRIMARY KEY, value TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS attempts(k TEXT PRIMARY KEY, n INTEGER NOT NULL, reset_at INTEGER NOT NULL);
INSERT OR IGNORE INTO settings(key,value) VALUES
 ('default_commission','5'),('pro_price','299'),('featured_price','599'),('free_offer_limit','3'),('contact_email','');
