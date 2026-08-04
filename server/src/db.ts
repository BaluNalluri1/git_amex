import Database from "better-sqlite3";
import path from "node:path";
import fs from "node:fs";

const dataDir = path.join(__dirname, "..", "data");
if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir, { recursive: true });

export const db = new Database(path.join(dataDir, "golinks.db"));
db.pragma("journal_mode = WAL");

db.exec(`
  CREATE TABLE IF NOT EXISTS links (
    slug TEXT PRIMARY KEY,
    destination_url TEXT NOT NULL,
    description TEXT,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL,
    click_count INTEGER NOT NULL DEFAULT 0,
    last_visited_at TEXT
  );
`);

export interface GoLink {
  slug: string;
  destination_url: string;
  description: string | null;
  created_at: string;
  updated_at: string;
  click_count: number;
  last_visited_at: string | null;
}
