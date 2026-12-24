import { DatabaseSync } from "node:sqlite";
import fs from "node:fs";
export const dir = process.env.TEST_DIR || ".local";
fs.mkdirSync(dir, { recursive: true });
const db = new DatabaseSync(dir + "/study.sqlite");
if (!db.prepare("pragma user_version").get().user_version)
  db.exec(
    "BEGIN; CREATE TABLE store(k TEXT PRIMARY KEY,value TEXT NOT NULL); PRAGMA user_version=1;COMMIT",
  );
export const read = (k) =>
  JSON.parse(
    String(
      db.prepare("select value from store where k=?").get(k)?.value || "null",
    ),
  );
export const write = (k, v) =>
  db
    .prepare("insert or replace into store values (?,?)")
    .run(k, JSON.stringify(v));
export const clear = () => db.exec("DELETE FROM store; VACUUM");
export const key = (v?: string) => {
  const path = dir + "/provider.key";
  if (v !== undefined) {
    if (v) fs.writeFileSync(path, v, { mode: 0o600 });
    else fs.rmSync(path, { force: true });
  }
  return fs.existsSync(path) ? fs.readFileSync(path, "utf8") : "";
};
