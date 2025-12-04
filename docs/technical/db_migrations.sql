-- Users -------------------------------------------------------
CREATE TABLE users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  email TEXT NOT NULL UNIQUE,
  name TEXT,
  password_hash TEXT NOT NULL,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

-- Vendors -----------------------------------------------------
CREATE TABLE vendors (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  biz_number TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

-- Categories --------------------------------------------------
CREATE TABLE categories (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  parent_id INTEGER REFERENCES categories(id),
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

-- Tags --------------------------------------------------------
CREATE TABLE tags (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  color TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  UNIQUE(name)
);

-- Receipts ----------------------------------------------------
CREATE TABLE receipts (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  vendor_id INTEGER REFERENCES vendors(id),
  category_id INTEGER REFERENCES categories(id),
  total REAL NOT NULL,
  currency TEXT NOT NULL DEFAULT 'KRW',
  paid_at TEXT NOT NULL,
  payment_method TEXT,
  memo TEXT,
  status TEXT NOT NULL DEFAULT 'parsed',
  source TEXT,
  file_path TEXT,
  thumbnail_path TEXT,
  ocr_engine TEXT,
  ocr_status TEXT,
  ocr_raw_text TEXT,
  ocr_fields_json TEXT,
  ocr_conf_json TEXT,
  file_hash TEXT,
  dup_group_key TEXT,
  is_dup_suspect INTEGER NOT NULL DEFAULT 0,
  last_action TEXT,
  last_action_by TEXT,
  last_action_at TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

-- Receipt Tags (M:N relationship) ---------------------------
CREATE TABLE receipt_tags (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  receipt_id INTEGER NOT NULL REFERENCES receipts(id),
  tag_id INTEGER NOT NULL REFERENCES tags(id),
  created_at TEXT NOT NULL,
  UNIQUE(receipt_id, tag_id)
);

-- Transactions -----------------------------------------------
CREATE TABLE transactions (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  date TEXT NOT NULL,
  name TEXT,
  withdrawal REAL,
  deposit REAL,
  major_category TEXT,
  middle_category TEXT,
  minor_category TEXT,
  source_file TEXT,
  raw_row TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

-- Link Table --------------------------------------------------
CREATE TABLE transaction_receipt_links (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  transaction_id INTEGER NOT NULL REFERENCES transactions(id),
  receipt_id INTEGER NOT NULL REFERENCES receipts(id),
  match_score REAL,
  day_diff INTEGER,
  amount_diff REAL,
  linked_by TEXT NOT NULL,
  linked_at TEXT NOT NULL,
  UNIQUE(transaction_id, receipt_id)
);

