import { z } from "zod";
import { getAdminUserByEmail } from "../_lib/db.js";
import { json, methodNotAllowed } from "../_lib/http.js";
import { signAdminJwt, verifyPassword } from "../_lib/auth.js";

const loginSchema = z.object({
  email: z.string().trim().email(),
  password: z.string().min(6).max(200),
});

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return methodNotAllowed(req, res, ["POST"]);
  }

  const parsed = loginSchema.safeParse(req.body);
  if (!parsed.success) {
    return json(res, 400, { error: "Invalid login request." });
  }

  try {
    const adminUser = await getAdminUserByEmail(parsed.data.email);

    if (!adminUser?.password_hash) {
      return json(res, 401, { error: "Invalid email or password." });
    }

    if (!verifyPassword(parsed.data.password, adminUser.password_hash)) {
      return json(res, 401, { error: "Invalid email or password." });
    }

    const token = await signAdminJwt(adminUser);

    return json(res, 200, {
      ok: true,
      token,
      user: {
        email: adminUser.email,
        displayName: adminUser.display_name,
      },
    });
  } catch (error) {
    console.error("Admin login failed:", error);
    return json(res, 500, { error: "Failed to log in." });
  }
}
