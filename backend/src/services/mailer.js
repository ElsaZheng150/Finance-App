const nodemailer = require("nodemailer");

let transporter;
function getTransporter() {
  if (!process.env.SMTP_HOST) return null;
  if (!transporter) {
    transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT || 587),
      auth: process.env.SMTP_USER
        ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS }
        : undefined,
    });
  }
  return transporter;
}

// "Shame Finance App <me@gmail.com>" -> { name, email }
function parseFrom(value = "") {
  const m = value.match(/^\s*"?(.*?)"?\s*<(.+)>\s*$/);
  return m
    ? { name: m[1] || "Shame Finance App", email: m[2] }
    : { name: "Shame Finance App", email: value.trim() };
}

async function sendViaBrevo({ to, subject, text, replyTo }) {
  const res = await fetch("https://api.brevo.com/v3/smtp/email", {
    method: "POST",
    headers: {
      "api-key": process.env.BREVO_API_KEY.trim(),
      "content-type": "application/json",
      accept: "application/json",
    },
    body: JSON.stringify({
      sender: parseFrom(process.env.MAIL_FROM),
      to: [{ email: to }],
      ...(replyTo ? { replyTo: { email: replyTo } } : {}),
      subject,
      textContent: text,
    }),
  });
  if (!res.ok) throw new Error(`Brevo ${res.status}: ${await res.text()}`);
  console.log(`[mail sent via Brevo] to=${to}`);
  return res.json();
}

async function sendMail({ to, subject, text, replyTo }) {
  if (process.env.BREVO_API_KEY) return sendViaBrevo({ to, subject, text, replyTo });

  const t = getTransporter();
  if (!t) {
    console.log(
      `[mail simulated] to=${to} | BREVO_API_KEY visible to server: ${!!process.env.BREVO_API_KEY} | SMTP_HOST set: ${!!process.env.SMTP_HOST}`
    );
    return { simulated: true };
  }
  return t.sendMail({
    from: process.env.MAIL_FROM || process.env.SMTP_USER,
    to,
    replyTo,
    subject,
    text,
  });
}

module.exports = { sendMail };