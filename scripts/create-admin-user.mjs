import { neon } from "@neondatabase/serverless";
import { randomBytes, scryptSync } from "node:crypto";

function readRequiredEnv(name) {
  const value = process.env[name]?.trim();
  if (!value) {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return value;
}

function hashPassword(password, salt = randomBytes(16).toString("hex")) {
  const derived = scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${derived}`;
}

async function main() {
  const databaseUrl = readRequiredEnv("NEON_DATABASE_URL");
  const email = readRequiredEnv("ADMIN_BOOTSTRAP_EMAIL").toLowerCase();
  const password = readRequiredEnv("ADMIN_BOOTSTRAP_PASSWORD");
  const displayName =
    process.env.ADMIN_BOOTSTRAP_NAME?.trim() || "Main Admin";
  const sql = neon(databaseUrl);
  const passwordHash = hashPassword(password);

  console.log(`Creating or updating admin user for ${email}...`);

  await sql`
    create table if not exists admin_users (
      email text primary key,
      display_name text not null default 'Admin',
      password_hash text,
      created_at timestamptz not null default now(),
      updated_at timestamptz not null default now()
    );
  `;

  await sql`
    alter table admin_users
    add column if not exists password_hash text;
  `;

  await sql`
    alter table admin_users
    add column if not exists updated_at timestamptz not null default now();
  `;

  await sql`
    insert into admin_users (email, display_name, password_hash, updated_at)
    values (${email}, ${displayName}, ${passwordHash}, now())
    on conflict (email) do update
    set display_name = excluded.display_name,
        password_hash = excluded.password_hash,
        updated_at = now();
  `;

  console.log("");
  console.log("Admin user created successfully.");
  console.log(`Email: ${email}`);
  console.log("Next step: log in at /admin with this email and password.");
}

main().catch((error) => {
  console.error("");
  console.error("Failed to create admin user.");
  if (error instanceof Error) {
    console.error(`Message: ${error.message}`);
    if (error.cause) {
      console.error("Cause:");
      console.error(error.cause);
    }
    if (error.stack) {
      console.error("Stack:");
      console.error(error.stack);
    }
  } else {
    console.error(error);
  }
  process.exit(1);
});
