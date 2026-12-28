import { DatabaseSync } from "node:sqlite";
import fs from "node:fs";
import { createRequire } from "node:module";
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
function getSafeStorage() {
  if (!process.versions.electron) return null;
  try {
    const req =
      typeof require === "function"
        ? require
        : createRequire(import.meta.url);
    const ss = req("electron")?.safeStorage;
    return ss?.isEncryptionAvailable?.() ? ss : null;
  } catch {
    return null;
  }
}
export const key = (v?: string) => {
  const path = dir + "/provider.key";
  const ss = getSafeStorage();
  if (v !== undefined) {
    if (v) {
      const payload = ss
        ? "enc:" + ss.encryptString(v).toString("base64")
        : v;
      fs.writeFileSync(path, payload, { mode: 0o600 });
    } else fs.rmSync(path, { force: true });
  }
  if (!fs.existsSync(path)) return "";
  const raw = fs.readFileSync(path, "utf8");
  if (raw.startsWith("enc:") && ss) {
    try {
      return ss.decryptString(Buffer.from(raw.slice(4), "base64"));
    } catch {
      return "";
    }
  }
  return raw;
};
