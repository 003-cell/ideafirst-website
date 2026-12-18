-- 아이디어퍼스트 상담 리드 저장용 D1 스키마 (database: ideafirst-leads)
-- 적용: npx wrangler d1 execute ideafirst-leads --file=schema.sql --remote
CREATE TABLE IF NOT EXISTS leads (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  hospital TEXT, dept TEXT, name TEXT, phone TEXT, email TEXT,
  marketing INTEGER DEFAULT 0,
  diag_total INTEGER, diag_stage TEXT,
  brand INTEGER, patient INTEGER, growth INTEGER, platform INTEGER,
  weak TEXT, rec TEXT, source TEXT, ua TEXT, ip TEXT
);
CREATE INDEX IF NOT EXISTS idx_leads_created ON leads(created_at);
CREATE INDEX IF NOT EXISTS idx_leads_marketing ON leads(marketing);
