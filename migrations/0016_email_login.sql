-- 邮箱验证码登录：一次性 6 位验证码，只存加盐哈希；过期或已消费的记录不可再用。
-- 同一邮箱 60 秒内只能发一次、每小时最多 6 次；单个验证码最多试 5 次。
CREATE TABLE IF NOT EXISTS arv_email_codes (
  id TEXT PRIMARY KEY,
  email TEXT NOT NULL,
  code_hash TEXT NOT NULL,
  ip TEXT,
  attempts INTEGER NOT NULL DEFAULT 0,
  expires_at TEXT NOT NULL,
  consumed_at TEXT,
  created_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS arv_idx_email_codes_email ON arv_email_codes(email, created_at);
