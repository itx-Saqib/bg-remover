import nodemailer from "nodemailer";

/**
 * Send an email using Nodemailer (with console fallback for local testing)
 * @param {Object} options Options containing email, subject, and text/html message
 */
export const sendEmail = async (options) => {
  const smtpUser = process.env.SMTP_USER || process.env.EMAIL_USER;
  const smtpPass = process.env.SMTP_PASS || process.env.EMAIL_PASS;

  const isSmtpConfigured =
    process.env.SMTP_HOST &&
    process.env.SMTP_PORT &&
    smtpUser &&
    smtpPass;

  if (isSmtpConfigured) {
    // Create reusable transporter object using the default SMTP transport
    const transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST || "smtp.gmail.com",
      port: process.env.SMTP_PORT || 587,
      secure: false, // true for 465, false for other ports
      requireTLS: true,
      auth: {
        user: smtpUser,
        pass: smtpPass,
      },
    });

    const mailOptions = {
      from: `"${process.env.FROM_NAME || "SnapCut AI"}" <${process.env.FROM_EMAIL || "noreply@snapcut.ai"}>`,
      to: options.email,
      subject: options.subject,
      text: options.message,
      html: options.html || `<p>${options.message}</p>`,
    };

    const info = await transporter.sendMail(mailOptions);
    console.log(`[Email] Mail sent successfully. Message ID: ${info.messageId}`);
    return info;
  } else {
    // Console fallback for easy development and manual testing
    console.log("\n========================================================");
    console.log(`[Email Simulation] To: ${options.email}`);
    console.log(`[Email Simulation] Subject: ${options.subject}`);
    console.log(`[Email Simulation] Content:`);
    console.log(options.message);
    if (options.html) {
      console.log(`[Email Simulation] HTML format available.`);
    }
    console.log("========================================================\n");
    return { messageId: "simulated-id" };
  }
};
