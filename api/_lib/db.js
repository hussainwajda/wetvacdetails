import { neon } from "@neondatabase/serverless";
import { randomBytes, randomUUID, scryptSync } from "node:crypto";

const connectionString =
  process.env.NEON_DATABASE_URL || process.env.DATABASE_URL || "";

if (!connectionString) {
  console.warn(
    "Missing NEON_DATABASE_URL or DATABASE_URL. API routes that require the database will fail.",
  );
}

const sql = neon(connectionString);

function normalizeEmail(value) {
  return value.trim().toLowerCase();
}

function hashPassword(password, salt = randomBytes(16).toString("hex")) {
  const derived = scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${derived}`;
}

let setupPromise;

export async function ensureDatabase() {
  if (!connectionString) {
    throw new Error("Database connection is not configured.");
  }

  if (!setupPromise) {
    setupPromise = (async () => {
      await sql`
        CREATE TABLE IF NOT EXISTS admin_users (
          email TEXT PRIMARY KEY,
          display_name TEXT NOT NULL DEFAULT 'Admin',
          password_hash TEXT,
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
          updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        );
      `;

      await sql`
        ALTER TABLE admin_users
        ADD COLUMN IF NOT EXISTS password_hash TEXT;
      `;
      await sql`
        ALTER TABLE admin_users
        ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW();
      `;

      await sql`
        CREATE TABLE IF NOT EXISTS appointments (
          id TEXT PRIMARY KEY,
          name TEXT NOT NULL,
          email TEXT NOT NULL,
          phone TEXT NOT NULL,
          location TEXT NOT NULL,
          vehicle TEXT NOT NULL,
          service TEXT NOT NULL,
          preferred_date TEXT NOT NULL,
          preferred_time TEXT NOT NULL,
          notes TEXT NOT NULL DEFAULT '',
          status TEXT NOT NULL DEFAULT 'pending',
          admin_message TEXT NOT NULL DEFAULT '',
          proposed_date TEXT,
          proposed_time TEXT,
          accepted_at TIMESTAMPTZ,
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
          updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        );
      `;

      await sql`
        CREATE TABLE IF NOT EXISTS work_ledger (
          id TEXT PRIMARY KEY,
          appointment_id TEXT REFERENCES appointments(id) ON DELETE SET NULL,
          customer_name TEXT NOT NULL,
          service TEXT NOT NULL,
          work_date TEXT NOT NULL,
          amount NUMERIC(10, 2),
          status TEXT NOT NULL DEFAULT 'scheduled',
          notes TEXT NOT NULL DEFAULT '',
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
          updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        );
      `;

      const adminEmails = Array.from(
        new Set(
          [
            process.env.ADMIN_EMAIL || "",
            ...(process.env.ADMIN_EMAILS || "").split(","),
          ]
            .map((value) => value.trim())
            .filter(Boolean)
            .map(normalizeEmail),
        ),
      );
      const adminName = process.env.ADMIN_NAME?.trim() || "True Gloss Admin";
      const adminPassword = process.env.ADMIN_PASSWORD?.trim() || "";
      const adminPasswordHash = adminPassword ? hashPassword(adminPassword) : null;

      for (const adminEmail of adminEmails) {
        await sql`
          INSERT INTO admin_users (email, display_name, password_hash, updated_at)
          VALUES (
            ${adminEmail},
            ${adminName},
            ${adminPasswordHash},
            NOW()
          )
          ON CONFLICT (email) DO UPDATE
          SET display_name = EXCLUDED.display_name,
              password_hash = COALESCE(EXCLUDED.password_hash, admin_users.password_hash),
              updated_at = NOW();
        `;
      }
    })();
  }

  await setupPromise;
}

export async function createAppointment(appointment) {
  await ensureDatabase();

  const id = randomUUID();

  await sql`
    INSERT INTO appointments (
      id,
      name,
      email,
      phone,
      location,
      vehicle,
      service,
      preferred_date,
      preferred_time,
      notes
    ) VALUES (
      ${id},
      ${appointment.name},
      ${appointment.email},
      ${appointment.phone},
      ${appointment.location},
      ${appointment.vehicle},
      ${appointment.service},
      ${appointment.date},
      ${appointment.time},
      ${appointment.notes || ""}
    );
  `;

  const [saved] = await sql`
    SELECT * FROM appointments WHERE id = ${id} LIMIT 1;
  `;

  return saved;
}

export async function listAppointments() {
  await ensureDatabase();
  return sql`
    SELECT * FROM appointments
    ORDER BY created_at DESC;
  `;
}

export async function getAppointmentById(id) {
  await ensureDatabase();
  const [appointment] = await sql`
    SELECT * FROM appointments WHERE id = ${id} LIMIT 1;
  `;
  return appointment || null;
}

export async function updateAppointmentStatus({
  id,
  status,
  adminMessage = "",
  proposedDate = null,
  proposedTime = null,
}) {
  await ensureDatabase();

  await sql`
    UPDATE appointments
    SET
      status = ${status},
      admin_message = ${adminMessage},
      proposed_date = ${proposedDate},
      proposed_time = ${proposedTime},
      accepted_at = CASE WHEN ${status} = 'confirmed' THEN NOW() ELSE accepted_at END,
      updated_at = NOW()
    WHERE id = ${id};
  `;

  return getAppointmentById(id);
}

export async function createLedgerEntry(entry) {
  await ensureDatabase();
  const id = randomUUID();

  await sql`
    INSERT INTO work_ledger (
      id,
      appointment_id,
      customer_name,
      service,
      work_date,
      amount,
      status,
      notes
    ) VALUES (
      ${id},
      ${entry.appointmentId || null},
      ${entry.customerName},
      ${entry.service},
      ${entry.workDate},
      ${entry.amount ? Number(entry.amount) : null},
      ${entry.status},
      ${entry.notes || ""}
    );
  `;

  const [saved] = await sql`
    SELECT * FROM work_ledger WHERE id = ${id} LIMIT 1;
  `;

  return saved;
}

export async function listLedgerEntries() {
  await ensureDatabase();
  return sql`
    SELECT * FROM work_ledger
    ORDER BY work_date DESC, created_at DESC;
  `;
}

export async function getAdminUserByEmail(email) {
  await ensureDatabase();
  const [adminUser] = await sql`
    SELECT * FROM admin_users WHERE email = ${normalizeEmail(email)} LIMIT 1;
  `;
  return adminUser || null;
}

export async function listAppointmentsForAdmin() {
  await ensureDatabase();
  return listAppointments();
}

export async function listLedgerForAdmin() {
  await ensureDatabase();
  return listLedgerEntries();
}

export { normalizeEmail, sql };
