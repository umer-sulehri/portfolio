// Sets a new password for an existing admin. Run: npm run admin:password
// The password is typed here, hashed on this computer, and only the hash is saved.
import crypto from "node:crypto";
import { existsSync } from "node:fs";
import readline from "node:readline";

if (existsSync(".env.local")) process.loadEnvFile(".env.local");
const url = process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL;
const key = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_SECRET_KEY;

const stop = (msg) => {
  console.error(`\n${msg}`);
  process.exit(1);
};
if (!url || !key) stop("Supabase settings are missing from .env.local.");
if (!process.stdin.isTTY) stop("Please run this in a terminal window.");

function askHidden(label) {
  return new Promise((resolve) => {
    const rl = readline.createInterface({ input: process.stdin, output: process.stdout, terminal: true });
    process.stdout.write(label);
    rl._writeToOutput = () => {}; // do not show what is typed
    rl.on("SIGINT", () => stop("Cancelled. Nothing was changed."));
    rl.question("", (answer) => {
      rl.close();
      process.stdout.write("\n");
      resolve(answer);
    });
  });
}

async function api(path, options = {}) {
  const res = await fetch(`${url}/rest/v1/${path}`, {
    ...options,
    headers: { apikey: key, authorization: `Bearer ${key}`, "content-type": "application/json", prefer: "return=representation" },
  }).catch(() => stop("Could not reach the database. Check your internet connection."));
  if (!res.ok) stop(`The database refused the request (${res.status}). Nothing was changed.`);
  return res.json();
}

const admins = await api("admin_users?select=id,email&is_active=eq.true&order=created_at");
const wanted = process.argv[2]?.toLowerCase();
const admin = wanted ? admins.find((a) => a.email === wanted) : admins[0];
if (!admin) stop("No active admin account was found.");
if (!wanted && admins.length > 1) stop(`Several admins exist. Run it with one email:\n${admins.map((a) => `  npm run admin:password -- ${a.email}`).join("\n")}`);

console.log(`New password for ${admin.email} (at least 10 characters, nothing shows while you type).`);
const password = await askHidden("New password: ");
if (password.length < 10 || password.length > 128) stop("Use 10 to 128 characters. Nothing was changed.");
if ((await askHidden("Type it again: ")) !== password) stop("The two passwords are different. Nothing was changed.");

// Same format as src/lib/auth/crypto.ts
const salt = crypto.randomBytes(16).toString("hex");
const password_hash = `scrypt:${salt}:${crypto.scryptSync(password, salt, 64).toString("hex")}`;
const saved = await api(`admin_users?id=eq.${admin.id}`, { method: "PATCH", body: JSON.stringify({ password_hash }) });
if (saved.length !== 1) stop("The password was not saved. Please try again.");
await api(`admin_sessions?user_id=eq.${admin.id}`, { method: "DELETE" }); // sign out old sessions
console.log("Done. Sign in at /admin/login with your new password.");
process.exit(0);
