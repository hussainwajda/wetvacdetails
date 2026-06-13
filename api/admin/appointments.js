import { z } from "zod";
import { requireAdmin } from "../_lib/auth.js";
import { getAppointmentById, updateAppointmentStatus } from "../_lib/db.js";
import { sendAppointmentStatusEmail } from "../_lib/email.js";
import { json, methodNotAllowed } from "../_lib/http.js";

const actionSchema = z
  .object({
    appointmentId: z.string().uuid(),
    action: z.enum(["confirmed", "proposed"]),
    adminMessage: z.string().trim().max(1200).optional().default(""),
    proposedDate: z.string().trim().max(40).optional().nullable(),
    proposedTime: z.string().trim().max(40).optional().nullable(),
  })
  .superRefine((value, ctx) => {
    if (value.action === "proposed" && (!value.proposedDate || !value.proposedTime)) {
      ctx.addIssue({
        code: "custom",
        path: ["proposedDate"],
        message: "A proposed date and time are required.",
      });
    }
  });

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return methodNotAllowed(req, res, ["POST"]);
  }

  const session = await requireAdmin(req, res);
  if (!session) return;

  const parsed = actionSchema.safeParse(req.body);
  if (!parsed.success) {
    return json(res, 400, {
      error: "Invalid appointment action.",
      details: parsed.error.flatten(),
    });
  }

  try {
    const current = await getAppointmentById(parsed.data.appointmentId);
    if (!current) {
      return json(res, 404, { error: "Appointment not found." });
    }

    const updated = await updateAppointmentStatus({
      id: current.id,
      status: parsed.data.action,
      adminMessage: parsed.data.adminMessage,
      proposedDate: parsed.data.proposedDate || null,
      proposedTime: parsed.data.proposedTime || null,
    });

    let emailSent = true;
    try {
      await sendAppointmentStatusEmail(
        updated,
        parsed.data.action === "confirmed" ? "confirmed" : "proposed",
      );
    } catch (error) {
      emailSent = false;
      console.error("Appointment status email failed after update:", error);
    }

    return json(res, 200, {
      ok: true,
      appointment: updated,
      emailSent,
      warning: emailSent ? null : "Appointment updated, but email delivery failed.",
    });
  } catch (error) {
    console.error("Appointment update failed:", error);
    return json(res, 500, { error: "Failed to update appointment." });
  }
}
