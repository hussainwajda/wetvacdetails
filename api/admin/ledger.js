import { z } from "zod";
import { requireAdmin } from "../_lib/auth.js";
import { createLedgerEntry } from "../_lib/db.js";
import { json, methodNotAllowed } from "../_lib/http.js";

const ledgerSchema = z.object({
  appointmentId: z.string().uuid().optional().nullable(),
  customerName: z.string().trim().min(2).max(100),
  service: z.string().trim().min(2).max(120),
  workDate: z.string().trim().min(1).max(40),
  amount: z.union([z.string(), z.number()]).optional().nullable(),
  status: z.string().trim().min(2).max(40),
  notes: z.string().trim().max(1200).optional().default(""),
});

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return methodNotAllowed(req, res, ["POST"]);
  }

  const session = await requireAdmin(req, res);
  if (!session) return;

  const parsed = ledgerSchema.safeParse(req.body);
  if (!parsed.success) {
    return json(res, 400, {
      error: "Invalid ledger entry.",
      details: parsed.error.flatten(),
    });
  }

  try {
    const entry = await createLedgerEntry(parsed.data);
    return json(res, 200, { ok: true, entry });
  } catch (error) {
    console.error("Ledger create failed:", error);
    return json(res, 500, { error: "Failed to create ledger entry." });
  }
}
