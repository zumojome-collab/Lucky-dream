-- Logical SQLite schema for IndexedDB/SQLite-compatible future migration.
CREATE TABLE categories (category_id TEXT PRIMARY KEY, slug TEXT UNIQUE NOT NULL, name_th TEXT NOT NULL, target_records INTEGER NOT NULL);
CREATE TABLE sources (source_id TEXT PRIMARY KEY, name TEXT NOT NULL, source_type TEXT NOT NULL, url TEXT NOT NULL, accessed_on TEXT, independence_group TEXT, status TEXT NOT NULL, usage_note TEXT);
CREATE TABLE dreams (dream_id TEXT PRIMARY KEY, category_id TEXT NOT NULL REFERENCES categories(category_id), title TEXT NOT NULL, review_status TEXT NOT NULL, content_rights TEXT, created_at TEXT, updated_at TEXT);
CREATE TABLE keywords (keyword_id TEXT PRIMARY KEY, dream_id TEXT NOT NULL REFERENCES dreams(dream_id), term TEXT NOT NULL, relation TEXT NOT NULL);
CREATE TABLE interpretations (interpretation_id TEXT PRIMARY KEY, dream_id TEXT NOT NULL REFERENCES dreams(dream_id), source_id TEXT NOT NULL REFERENCES sources(source_id), summary TEXT NOT NULL, evidence_status TEXT NOT NULL, source_number_type TEXT NOT NULL, notes TEXT);
CREATE TABLE number_links (number_link_id TEXT PRIMARY KEY, interpretation_id TEXT NOT NULL REFERENCES interpretations(interpretation_id), digit_length INTEGER NOT NULL CHECK(digit_length BETWEEN 1 AND 4), number_text TEXT NOT NULL, number_role TEXT, CHECK(length(number_text)=digit_length));
CREATE TABLE user_history (history_id TEXT PRIMARY KEY, dream_id TEXT, query_text TEXT NOT NULL, created_at TEXT NOT NULL, result_snapshot_json TEXT);
CREATE TABLE favorites (favorite_id TEXT PRIMARY KEY, dream_id TEXT, number_text TEXT, created_at TEXT NOT NULL);
CREATE INDEX idx_dreams_category ON dreams(category_id);
CREATE INDEX idx_keywords_term ON keywords(term);
CREATE INDEX idx_number_links_value ON number_links(number_text);
