import { randomBytes, scryptSync, timingSafeEqual } from "node:crypto";
import { SignJWT, jwtVerify } from "jose";
import { getAdminUserByEmail, normalizeEmail } from "./db.js";
import { json, readBearerToken } from "./http.js";

const encoder = new TextEncoder();

function jwtSecret() {
  const secret = process.env.ADMIN_JWT_SECRET?.trim();
  if (!secret) {
    throw new Error("Missing ADMIN_JWT_SECRET.");
  }
  return encoder.encode(secret);
}

export function hashPassword(password, salt = randomBytes(16).toString("hex")) {
  const derived = scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${derived}`;
}

export function verifyPassword(password, passwordHash) {
  const [salt, stored] = String(passwordHash || "").split(":");
  if (!salt || !stored) return false;

  const derived = scryptSync(password, salt, 64).toString("hex");
  return timingSafeEqual(Buffer.from(stored, "hex"), Buffer.from(derived, "hex"));
}

export async function signAdminJwt(adminUser) {
  const expiresInHours = Number(process.env.ADMIN_JWT_EXPIRES_HOURS || 12);

  return new SignJWT({
    sub: normalizeEmail(adminUser.email),
    email: normalizeEmail(adminUser.email),
    name: adminUser.display_name,
    role: "admin",
  })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(`${expiresInHours}h`)
    .sign(jwtSecret());
}

export async function verifyAdminJwt(token) {
  const { payload } = await jwtVerify(token, jwtSecret(), {
    algorithms: ["HS256"],
  });

  const email = typeof payload.email === "string" ? normalizeEmail(payload.email) : null;
  if (!email) {
    throw new Error("JWT email claim missing.");
  }

  const adminUser = await getAdminUserByEmail(email);
  if (!adminUser) {
    throw new Error("Admin user not found.");
  }

  return adminUser;
}

export async function requireAdmin(req, res) {
  const token = readBearerToken(req);

  if (!token) {
    json(res, 401, { error: "Missing authorization token." });
    return null;
  }

  try {
    const adminUser = await verifyAdminJwt(token);
    return { token, adminUser };
  } catch (error) {
    console.error("Admin auth failed:", error);
    json(res, 401, { error: "Invalid or expired authorization token." });
    return null;
  }
}
