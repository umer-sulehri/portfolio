import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";

let cachedSecret: string | null = null;

export function getSessionSecret(): string {
  if (cachedSecret) return cachedSecret;
  if (process.env.SESSION_SECRET && process.env.SESSION_SECRET.length >= 32) {
    cachedSecret = process.env.SESSION_SECRET;
    return cachedSecret;
  }
  if (process.env.NODE_ENV === "production" && !process.env.SQLITE_DB_PATH) {
    // Allow local production builds/starts with ./data/.session-secret, warn if unset
  }
  const secretPath = path.join(process.cwd(), "data", ".session-secret");
  const dir = path.dirname(secretPath);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  if (fs.existsSync(secretPath)) {
    cachedSecret = fs.readFileSync(secretPath, "utf8").trim();
    if (cachedSecret.length >= 32) return cachedSecret;
  }
  const generated = crypto.randomBytes(32).toString("hex");
  fs.writeFileSync(secretPath, generated, { mode: 0o600 });
  cachedSecret = generated;
  return generated;
}

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(password, salt, 64).toString("hex");
  return `scrypt:${salt}:${derived}`;
}

export function verifyPassword(password: string, storedHash: string): boolean {
  if (!storedHash || !storedHash.startsWith("scrypt:")) return false;
  const parts = storedHash.split(":");
  if (parts.length !== 3) return false;
  const [, salt, hexKey] = parts;
  const expected = Buffer.from(hexKey, "hex");
  const actual = crypto.scryptSync(password, salt, 64);
  if (expected.length !== actual.length) return false;
  return crypto.timingSafeEqual(expected, actual);
}

export function sha256(value: string): string {
  return crypto.createHash("sha256").update(value).digest("hex");
}

export function signToken(rawToken: string): string {
  const secret = getSessionSecret();
  const sig = crypto
    .createHmac("sha256", secret)
    .update(rawToken)
    .digest("hex");
  return `${rawToken}.${sig}`;
}

export function verifySignedToken(signedValue: string): string | null {
  const dotIdx = signedValue.lastIndexOf(".");
  if (dotIdx <= 0) return null;
  const rawToken = signedValue.slice(0, dotIdx);
  const providedSig = signedValue.slice(dotIdx + 1);
  const expectedSig = crypto
    .createHmac("sha256", getSessionSecret())
    .update(rawToken)
    .digest("hex");

  const a = Buffer.from(providedSig, "hex");
  const b = Buffer.from(expectedSig, "hex");
  if (a.length !== b.length) return null;
  if (!crypto.timingSafeEqual(a, b)) return null;
  return rawToken;
}
