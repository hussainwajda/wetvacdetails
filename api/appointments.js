import { z } from "zod";
import { createAppointment } from "./_lib/db.js";
import { sendBookingRequestEmails } from "./_lib/email.js";
import { json, methodNotAllowed } from "./_lib/http.js";

const appointmentSchema = z.object({
  name: z.string().trim().min(2).max(100),
  email: z.string().trim().email(),
  phone: z.string().trim().min(6).max(30),
  location: z.string().trim().min(2).max(120),
  vehicle: z.string().trim().min(2).max(120),
  service: z.string().trim().min(2).max(120),
  date: z.string().trim().min(1).max(40),
  time: z.string().trim().min(1).max(40),
  notes: z.string().trim().max(1200).optional().default(""),
});

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return methodNotAllowed(req, res, ["POST"]);
  }

  const parsed = appointmentSchema.safeParse(req.body);

  if (!parsed.success) {
    return json(res, 400, {
      error: "Invalid appointment data.",
      details: parsed.error.flatten(),
    });
  }

  try {
    const appointment = await createAppointment(parsed.data);
    let emailSent = true;

    try {
      await sendBookingRequestEmails(appointment);
    } catch (error) {
      emailSent = false;
      console.error("Appointment email failed after save:", error);
    }

    return json(res, 200, {
      ok: true,
      appointment,
      emailSent,
      warning: emailSent ? null : "Appointment saved, but email delivery failed.",
    });
  } catch (error) {
    console.error("Appointment creation failed:", error);
    return json(res, 500, {
      error: "Failed to save appointment request.",
    });
  }
}
