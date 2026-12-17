import { createTransport } from "nodemailer";
import { getSmtpConfig } from "@/config";
import { siteData } from "@/lib/siteData";

interface MailOptions {
  from: string;
  to: string;
  replyTo?: string;
  subject: string;
  text: string;
  html: string;
}

export interface EmailTemplateProps {
  name: string;
  email: string;
  subject: string;
  message: string;
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

const generateEmailHTML = (props: EmailTemplateProps): string => {
  const name = escapeHtml(props.name);
  const email = escapeHtml(props.email);
  const subject = escapeHtml(props.subject);
  const message = escapeHtml(props.message);

  return `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto">
      <h2 style="color: #333; border-bottom: 2px solid #eee; padding-bottom: 10px">
        New Contact Form Submission
      </h2>
      <div style="padding: 20px 0">
        <p style="margin: 10px 0">
          <strong>From:</strong> ${name} (${email})
        </p>
        <p style="margin: 10px 0">
          <strong>Subject:</strong> ${subject}
        </p>
        <div style="margin: 20px 0; padding: 15px; background-color: #f5f5f5; border-radius: 5px">
          <strong>Message:</strong>
          <p style="white-space: pre-wrap; margin: 10px 0">${message}</p>
        </div>
      </div>
      <div style="border-top: 2px solid #eee; padding-top: 10px; color: #666; font-size: 12px">
        <p>Sent from the contact form on ${escapeHtml(siteData.name)} Portfolio (${escapeHtml(siteData.url)}).</p>
      </div>
    </div>
  `;
};

export const sendMail = async (
  to: string,
  subject: string,
  text: string,
  templateProps: EmailTemplateProps,
): Promise<boolean> => {
  try {
    const smtp = getSmtpConfig();
    const transporter = createTransport({
      host: smtp.host,
      port: smtp.port,
      secure: smtp.secure,
      auth: {
        user: smtp.user,
        pass: smtp.pass,
      },
    });

    const fromAddress = smtp.fromName
      ? `"${smtp.fromName.replace(/"/g, "")}" <${smtp.from}>`
      : smtp.from;

    const mailOptions: MailOptions = {
      from: fromAddress,
      to,
      replyTo: templateProps.email,
      subject,
      text,
      html: generateEmailHTML(templateProps),
    };

    const info = await transporter.sendMail(mailOptions);
    console.log("Email sent successfully:", info.messageId);
    return true;
  } catch (error) {
    console.error("Error sending email:", error);
    return false;
  }
};
