import nodemailer from "nodemailer";

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

export function getMailConfig() {
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_APP_PASSWORD;
  const fromEmail = process.env.MAIL_FROM_EMAIL || user;

  if (!user || !pass || !fromEmail) {
    throw new Error(
      "Missing SMTP configuration. Set SMTP_USER, SMTP_APP_PASSWORD, and MAIL_FROM_EMAIL.",
    );
  }

  return {
    host: process.env.SMTP_HOST || "smtp.gmail.com",
    port: Number(process.env.SMTP_PORT || 465),
    secure: (process.env.SMTP_SECURE || "true") === "true",
    user,
    pass,
    fromName: process.env.MAIL_FROM_NAME || "True Gloss Detailing",
    fromEmail,
    companyEmail: process.env.BOOKING_NOTIFICATION_EMAIL || fromEmail,
    companyPhone: process.env.COMPANY_PHONE || "+1 (000) 000-0000",
    companyInstagram:
      process.env.COMPANY_INSTAGRAM_URL || "https://www.instagram.com/truegloss._net",
  };
}

function createTransporter(config) {
  return nodemailer.createTransport({
    host: config.host,
    port: config.port,
    secure: config.secure,
    auth: {
      user: config.user,
      pass: config.pass,
    },
  });
}

function renderSummaryRows(appointment) {
  return [
    ["Service", appointment.service],
    ["Vehicle", appointment.vehicle],
    ["Preferred date", appointment.preferred_date ?? appointment.date],
    ["Preferred time", appointment.preferred_time ?? appointment.time],
    ["Location", appointment.location],
    ["Phone", appointment.phone],
  ]
    .map(
      ([label, value]) => `
        <tr>
          <td style="padding: 0 0 10px; color: #8c8c8c; font-size: 12px; letter-spacing: 0.12em; text-transform: uppercase;">${escapeHtml(label)}</td>
          <td style="padding: 0 0 10px; color: #f3efe3; font-size: 15px; text-align: right;">${escapeHtml(value)}</td>
        </tr>`,
    )
    .join("");
}

function renderWrapper(title, body, footer) {
  return `
    <div style="margin:0; padding:32px 16px; background:#080808; color:#f3efe3; font-family:Arial,sans-serif;">
      <div style="max-width:680px; margin:0 auto; border:1px solid #272727; background:linear-gradient(180deg,#121212,#0a0a0a);">
        <div style="padding:40px 34px 28px; border-bottom:1px solid #1f1f1f;">
          <div style="margin-bottom:12px; color:#c9a84c; font-size:11px; letter-spacing:0.28em; text-transform:uppercase;">True Gloss Detailing</div>
          <h1 style="margin:0; font-size:40px; line-height:0.95; font-weight:700; letter-spacing:0.04em;">${title}</h1>
        </div>
        <div style="padding:32px 34px;">${body}</div>
        <div style="padding:22px 34px; border-top:1px solid #1f1f1f; background:#0d0d0d; color:#737373; font-size:12px; line-height:1.7;">
          ${footer}
        </div>
      </div>
    </div>`;
}

function customerRequestTemplate(appointment, config) {
  const notesBlock = appointment.notes
    ? `
      <div style="margin-top: 28px; padding: 18px 20px; border: 1px solid #2a2a2a; background: rgba(255,255,255,0.03);">
        <div style="margin-bottom: 8px; color: #c9a84c; font-size: 11px; letter-spacing: 0.16em; text-transform: uppercase;">Notes</div>
        <div style="color: #d6d6d6; font-size: 14px; line-height: 1.7;">${escapeHtml(appointment.notes)}</div>
      </div>`
    : "";

  return renderWrapper(
    "YOUR APPOINTMENT REQUEST IS IN",
    `
      <p style="margin:0 0 24px; color:#b1b1b1; font-size:15px; line-height:1.7;">
        Hi ${escapeHtml(appointment.name)}, we received your booking request and the team will confirm availability within 24 hours.
      </p>
      <table style="width:100%; border-collapse:collapse;">${renderSummaryRows(appointment)}</table>
      ${notesBlock}
      <div style="margin-top:32px; padding-top:24px; border-top:1px solid #1f1f1f; color:#9b9b9b; font-size:13px; line-height:1.8;">
        If you need to update your request, reply to this email or contact us at ${escapeHtml(config.companyPhone)}.
      </div>
    `,
    `${escapeHtml(config.fromName)}<br />Precision. Protection. Perfection.<br /><a href="${escapeHtml(config.companyInstagram)}" style="color:#c9a84c; text-decoration:none;">Instagram</a>`,
  );
}

function companyTemplate(appointment) {
  const fields = [
    ["Name", appointment.name],
    ["Email", appointment.email],
    ["Phone", appointment.phone],
    ["Location", appointment.location],
    ["Vehicle", appointment.vehicle],
    ["Service", appointment.service],
    ["Preferred date", appointment.preferred_date ?? appointment.date],
    ["Preferred time", appointment.preferred_time ?? appointment.time],
    ["Notes", appointment.notes || "None"],
  ]
    .map(
      ([label, value]) => `
        <tr>
          <td style="padding:10px 14px; border:1px solid #242424; color:#c9a84c; background:#101010; width:160px;">${escapeHtml(label)}</td>
          <td style="padding:10px 14px; border:1px solid #242424; color:#f0f0f0;">${escapeHtml(value)}</td>
        </tr>`,
    )
    .join("");

  return `
    <div style="margin:0; padding:24px; background:#0a0a0a; color:#f0f0f0; font-family:Arial,sans-serif;">
      <h2 style="margin:0 0 16px; color:#c9a84c;">New Appointment Request</h2>
      <table style="width:100%; border-collapse:collapse;">${fields}</table>
    </div>`;
}

function customerStatusTemplate(appointment, config, mode) {
  const intro =
    mode === "confirmed"
      ? `Hi ${escapeHtml(appointment.name)}, your appointment has been confirmed.`
      : `Hi ${escapeHtml(appointment.name)}, your requested slot is unavailable. Here is another time we can offer.`;

  const slotRow =
    mode === "confirmed"
      ? `
        <tr>
          <td style="padding: 0 0 10px; color: #8c8c8c; font-size: 12px; letter-spacing: 0.12em; text-transform: uppercase;">Confirmed slot</td>
          <td style="padding: 0 0 10px; color: #f3efe3; font-size: 15px; text-align: right;">${escapeHtml(appointment.preferred_date)} at ${escapeHtml(appointment.preferred_time)}</td>
        </tr>`
      : `
        <tr>
          <td style="padding: 0 0 10px; color: #8c8c8c; font-size: 12px; letter-spacing: 0.12em; text-transform: uppercase;">New slot</td>
          <td style="padding: 0 0 10px; color: #f3efe3; font-size: 15px; text-align: right;">${escapeHtml(appointment.proposed_date || "TBD")} at ${escapeHtml(appointment.proposed_time || "TBD")}</td>
        </tr>`;

  const messageBlock = appointment.admin_message
    ? `
      <div style="margin-top: 28px; padding: 18px 20px; border: 1px solid #2a2a2a; background: rgba(255,255,255,0.03);">
        <div style="margin-bottom: 8px; color: #c9a84c; font-size: 11px; letter-spacing: 0.16em; text-transform: uppercase;">Message from the team</div>
        <div style="color: #d6d6d6; font-size: 14px; line-height: 1.7;">${escapeHtml(appointment.admin_message)}</div>
      </div>`
    : "";

  return renderWrapper(
    mode === "confirmed" ? "YOUR APPOINTMENT IS CONFIRMED" : "WE HAVE ANOTHER SLOT FOR YOU",
    `
      <p style="margin:0 0 24px; color:#b1b1b1; font-size:15px; line-height:1.7;">${intro}</p>
      <table style="width:100%; border-collapse:collapse;">
        ${slotRow}
        ${renderSummaryRows(appointment)}
      </table>
      ${messageBlock}
      <div style="margin-top:32px; padding-top:24px; border-top:1px solid #1f1f1f; color:#9b9b9b; font-size:13px; line-height:1.8;">
        Reply to this email or contact us at ${escapeHtml(config.companyPhone)} if you need to adjust anything.
      </div>
    `,
    `${escapeHtml(config.fromName)}<br />Precision. Protection. Perfection.<br /><a href="${escapeHtml(config.companyInstagram)}" style="color:#c9a84c; text-decoration:none;">Instagram</a>`,
  );
}

export async function sendBookingRequestEmails(appointment) {
  const config = getMailConfig();
  const transporter = createTransporter(config);

  await Promise.all([
    transporter.sendMail({
      from: `"${config.fromName}" <${config.fromEmail}>`,
      to: appointment.email,
      replyTo: config.companyEmail,
      subject: `Appointment Request Received | ${config.fromName}`,
      html: customerRequestTemplate(appointment, config),
    }),
    transporter.sendMail({
      from: `"${config.fromName}" <${config.fromEmail}>`,
      to: config.companyEmail,
      replyTo: appointment.email,
      subject: `New Booking Request: ${appointment.name} | ${appointment.service}`,
      html: companyTemplate(appointment),
    }),
  ]);
}

export async function sendAppointmentStatusEmail(appointment, mode) {
  const config = getMailConfig();
  const transporter = createTransporter(config);

  const subject =
    mode === "confirmed"
      ? `Appointment Confirmed | ${config.fromName}`
      : `Updated Appointment Availability | ${config.fromName}`;

  await transporter.sendMail({
    from: `"${config.fromName}" <${config.fromEmail}>`,
    to: appointment.email,
    replyTo: config.companyEmail,
    subject,
    html: customerStatusTemplate(appointment, config, mode),
  });
}
