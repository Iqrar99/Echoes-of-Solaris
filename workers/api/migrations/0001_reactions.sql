-- Globally aggregated reaction counts (spec §52). Lore content is never stored here.
CREATE TABLE IF NOT EXISTS reactions (
  content_id    TEXT    NOT NULL,
  reaction_type TEXT    NOT NULL,
  count         INTEGER NOT NULL DEFAULT 0 CHECK (count >= 0),
  updated_at    TEXT    NOT NULL DEFAULT (datetime('now')),
  PRIMARY KEY (content_id, reaction_type)
);
