import { requireAdmin } from "../_lib/auth.js";
import { json, methodNotAllowed } from "../_lib/http.js";

export default async function handler(req, res) {
  if (req.method !== "GET") {
    return methodNotAllowed(req, res, ["GET"]);
  }

  const session = await requireAdmin(req, res);
  if (!session) return;

  return json(res, 200, {
    ok: true,
    user: {
      email: session.adminUser.email,
      displayName: session.adminUser.display_name,
    },
  });
}
