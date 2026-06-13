import { requireAdmin } from "../_lib/auth.js";
import { listAppointmentsForAdmin, listLedgerForAdmin } from "../_lib/db.js";
import { json, methodNotAllowed } from "../_lib/http.js";

export default async function handler(req, res) {
  if (req.method !== "GET") {
    return methodNotAllowed(req, res, ["GET"]);
  }

  const session = await requireAdmin(req, res);
  if (!session) return;

  try {
    const [appointments, ledger] = await Promise.all([
      listAppointmentsForAdmin(),
      listLedgerForAdmin(),
    ]);

    return json(res, 200, {
      ok: true,
      user: {
        email: session.adminUser.email,
        displayName: session.adminUser.display_name,
      },
      appointments,
      ledger,
    });
  } catch (error) {
    console.error("Dashboard load failed:", error);
    return json(res, 500, { error: "Failed to load dashboard." });
  }
}
