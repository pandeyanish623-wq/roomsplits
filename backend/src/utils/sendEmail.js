const { createMailTransporter } = require("../config/mail");

/**
 * Sends an email via Brevo's HTTP API (port 443, works on Render Free tier).
 */
const sendViaBrevo = async ({ to, subject, html, text }) => {
  const apiKey = process.env.BREVO_API_KEY;
  const senderEmail = process.env.BREVO_SENDER_EMAIL || process.env.SMTP_USER;
  const senderName = process.env.BREVO_SENDER_NAME || "RoomSplits";

  if (!senderEmail) {
    throw new Error("BREVO_SENDER_EMAIL is not configured.");
  }

  const payload = {
    sender: { name: senderName, email: senderEmail },
    to: [{ email: to }],
    subject,
  };
  if (html) payload.htmlContent = html;
  if (text) payload.textContent = text;

  const response = await fetch("https://api.brevo.com/v3/smtp/email", {
    method: "POST",
    headers: {
      accept: "application/json",
      "content-type": "application/json",
      "api-key": apiKey,
    },
    body: JSON.stringify(payload),
    signal: AbortSignal.timeout(10000),
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(
      `Brevo API error (${response.status}): ${data.message || response.statusText}`
    );
  }

  console.log(
    `[Brevo] Email sent to ${to} | Subject: "${subject}" | messageId: ${data.messageId}`
  );
  return { delivered: true, messageId: data.messageId, provider: "brevo" };
};

/**
 * Sends an email via Brevo HTTP API (when BREVO_API_KEY is set),
 * falling back to Nodemailer SMTP or dev console output.
 */
const sendEmail = async ({ to, subject, html, text }) => {
  if (process.env.BREVO_API_KEY) {
    return sendViaBrevo({ to, subject, html, text });
  }

  const transporter = createMailTransporter();

  if (!transporter) {
    console.log("========================================");
    console.log(`[DEV EMAIL FALLBACK] To: ${to}`);
    console.log(`Subject: ${subject}`);
    console.log(`Text: ${text || "(HTML email)"}`);
    console.log("========================================");
    return { delivered: false, mode: "dev-console" };
  }

  const info = await transporter.sendMail({
    from: `"RoomSplits" <${process.env.SMTP_USER}>`,
    to,
    subject,
    text,
    html,
  });

  console.log(
    `[SMTP] Email sent to ${to} | Subject: "${subject}" | messageId: ${info.messageId}`
  );

  return { delivered: true, messageId: info.messageId };
};

const sendOtpEmail = async ({ to, fullName, otp }) => {
  const subject = "Verify your RoomSplits email address";
  const text = `Hi ${fullName},\n\nYour RoomSplits verification OTP is: ${otp}\nThis code expires in 5 minutes.\n\nIf you did not request this, please ignore this email.`;
  const html = `
    <div style="font-family: sans-serif; max-width: 520px; margin: 0 auto; padding: 24px; border: 1px solid #E8D2B5; border-radius: 12px;">
      <h2 style="color: #590907; margin-top: 0;">RoomSplits Email Verification</h2>
      <p>Hi <strong>${fullName}</strong>,</p>
      <p>Use the following one-time password to verify your email address. It is valid for <strong>5 minutes</strong>:</p>
      <div style="font-size: 28px; font-weight: bold; letter-spacing: 6px; color: #590907; background: #FAF6F0; padding: 14px 20px; border-radius: 8px; text-align: center; margin: 20px 0;">
        ${otp}
      </div>
      <p style="font-size: 13px; color: #666;">Do not share this code with anyone.</p>
    </div>
  `;

  return sendEmail({ to, subject, html, text });
};

/**
 * Sends Property Submission & Terms Acceptance Acknowledgement to Owner.
 * Never attaches PAN, Aadhaar, bank details, or confidential ownership documents.
 */
const sendPropertySubmissionAcknowledgement = async ({
  to,
  ownerName,
  ownerPhotoUrl,
  propertyName,
  category,
  city,
  locality,
  termsVersion,
  acceptedAt,
  submissionReference,
}) => {
  const subject = `Property Submission Received — ${propertyName} (${submissionReference})`;
  const formattedDate = new Date(acceptedAt).toLocaleString("en-IN", {
    timeZone: "Asia/Kolkata",
  });

  const text = `Hi ${ownerName},\n\nWe have received your ${category} submission "${propertyName}" in ${locality}, ${city}.\nSubmission Reference: ${submissionReference}\nTerms Version: ${termsVersion} (Accepted at ${formattedDate})\nCurrent Status: Pending Admin Review\n\nNote: This is an Owner Property Submission & Terms Acceptance Acknowledgement, not a Tenant-Owner rental agreement.`;

  const html = `
    <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; padding: 24px; border: 1px solid #E8D2B5; border-radius: 12px;">
      <h2 style="color: #590907; margin-top: 0;">Property Submission Acknowledgement</h2>
      <p>Hi <strong>${ownerName}</strong>,</p>
      <p>Thank you for submitting your property on RoomSplits. Below is your submission summary:</p>
      ${
        ownerPhotoUrl
          ? `<div style="margin: 16px 0;"><img src="${ownerPhotoUrl}" alt="Owner Profile" style="width: 72px; height: 72px; border-radius: 50%; object-fit: cover; border: 2px solid #E8D2B5;" /></div>`
          : ""
      }
      <table style="width: 100%; border-collapse: collapse; font-size: 14px;">
        <tr><td style="padding: 6px 0; color: #666;">Property Name:</td><td style="padding: 6px 0;"><strong>${propertyName}</strong></td></tr>
        <tr><td style="padding: 6px 0; color: #666;">Category:</td><td style="padding: 6px 0;">${category}</td></tr>
        <tr><td style="padding: 6px 0; color: #666;">Location:</td><td style="padding: 6px 0;">${locality}, ${city}</td></tr>
        <tr><td style="padding: 6px 0; color: #666;">Submission Reference:</td><td style="padding: 6px 0;"><code>${submissionReference}</code></td></tr>
        <tr><td style="padding: 6px 0; color: #666;">Terms &amp; Conditions:</td><td style="padding: 6px 0;">Accepted (Version ${termsVersion} on ${formattedDate})</td></tr>
        <tr><td style="padding: 6px 0; color: #666;">Current Status:</td><td style="padding: 6px 0;"><strong>Pending Admin Review</strong></td></tr>
      </table>
      <p style="font-size: 12px; color: #666; margin-top: 20px;">
        This is an Owner Property Submission &amp; Terms Acceptance Acknowledgement. It is not a rental agreement between a Tenant and an Owner. Sensitive KYC and ownership documents are intentionally excluded from this email.
      </p>
    </div>
  `;

  return sendEmail({ to, subject, html, text });
};

module.exports = {
  sendEmail,
  sendOtpEmail,
  sendPropertySubmissionAcknowledgement,
};
