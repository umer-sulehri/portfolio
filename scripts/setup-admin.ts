import crypto from "node:crypto";
import readline from "node:readline/promises";
import { stdin as input, stdout as output } from "node:process";
import { createRecord, getAdminUserWithRoleByEmail, listRecords } from "../src/lib/db/repository";
import { hashPassword } from "../src/lib/auth/crypto";
import type { AdminRole } from "../src/types/cms";

async function main() {
  const rl = readline.createInterface({ input, output });
  try {
    const email = (await rl.question("Super Admin email: ")).trim().toLowerCase();
    const fullName = (await rl.question("Full name (e.g. Muhammad Umer Sulehri): ")).trim();
    const password = (await rl.question("Password (min 10 chars): ")).trim();

    if (!email || !email.includes("@")) {
      throw new Error("Invalid email address.");
    }
    if (!fullName) {
      throw new Error("Full name is required.");
    }
    if (password.length < 10) {
      throw new Error("Password must be at least 10 characters.");
    }

    const existing = await getAdminUserWithRoleByEmail(email);
    if (existing) {
      throw new Error("An admin user with this email already exists.");
    }

    const roles = await listRecords<AdminRole>("admin_roles");
    const superRole = roles.find((r) => r.slug === "super_admin");
    if (!superRole) {
      throw new Error("Super Admin role not found. Run db:seed first.");
    }

    const passwordHash = hashPassword(password);
    await createRecord("admin_users", {
      id: crypto.randomUUID(),
      email,
      full_name: fullName,
      password_hash: passwordHash,
      role_id: superRole.id,
      is_active: true,
    });

    console.log(`Super Admin user ${email} created successfully.`);
  } finally {
    rl.close();
  }
}

main().catch((err) => {
  console.error("Admin setup failed:", err.message || err);
  process.exit(1);
});
