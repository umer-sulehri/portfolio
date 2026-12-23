import fs from "node:fs";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";
import { SQLITE_SCHEMA_SQL } from "./sqlite-schema";

let dbInstance: DatabaseSync | null = null;
let schemaInitialized = false;

export function getSqliteDbPath(): string {
  const configured = process.env.SQLITE_DB_PATH || "./data/portfolio.db";
  return path.isAbsolute(configured)
    ? configured
    : path.join(process.cwd(), configured);
}

export function getSqliteDb(): DatabaseSync {
  if (!dbInstance) {
    const dbPath = getSqliteDbPath();
    const dir = path.dirname(dbPath);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    dbInstance = new DatabaseSync(dbPath);
  }
  if (!schemaInitialized) {
    dbInstance.exec(SQLITE_SCHEMA_SQL);
    schemaInitialized = true;
  }
  return dbInstance;
}
