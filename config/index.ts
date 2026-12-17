export interface SmtpConfig {
  host: string;
  port: number;
  user: string;
  pass: string;
  from: string;
  fromName: string;
  to: string;
  secure: boolean;
}

let cachedSmtpConfig: SmtpConfig | null = null;

/** Lazily loads and validates SMTP environment configuration at runtime. */
export function getSmtpConfig(): SmtpConfig {
  if (cachedSmtpConfig) return cachedSmtpConfig;

  const smtpHost = process.env.SMTP_HOST;
  const smtpPort = process.env.SMTP_PORT;
  const smtpUser = process.env.SMTP_USER;
  const smtpPass = process.env.SMTP_PASS;
  const smtpFrom = process.env.SMTP_FROM;
  const smtpFromName = process.env.SMTP_FROM_NAME || "";
  const smtpTo = process.env.SMTP_TO || "savinaykumar@outlook.com";
  const smtpSecure = process.env.SMTP_SECURE === "true";

  if (!smtpHost) throw new Error("SMTP_HOST is not defined");
  if (!smtpPort || Number.isNaN(Number(smtpPort))) {
    throw new Error("SMTP_PORT is not defined or invalid");
  }
  if (!smtpUser) throw new Error("SMTP_USER is not defined");
  if (!smtpPass) throw new Error("SMTP_PASS is not defined");
  if (!smtpFrom) throw new Error("SMTP_FROM is not defined");
  if (!smtpTo) throw new Error("SMTP_TO is not defined");

  cachedSmtpConfig = {
    host: smtpHost,
    port: Number(smtpPort),
    user: smtpUser,
    pass: smtpPass,
    from: smtpFrom,
    fromName: smtpFromName,
    to: smtpTo,
    secure: smtpSecure,
  };

  return cachedSmtpConfig;
}
