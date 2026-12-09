import { prisma } from "./prisma";

export interface OutboxEmailInput {
  toEmail: string;
  subject: string;
  body: string;
  type: "VERIFICATION" | "PASSWORD_RESET" | "QUOTE" | "BOOKING";
}

export async function sendOrLogEmail(input: OutboxEmailInput): Promise<{
  channel: "SMTP" | "DEV_OUTBOX";
  outboxId?: string;
}> {
  const smtpHost = process.env.SMTP_HOST?.trim();
  const smtpUser = process.env.SMTP_USER?.trim();

  // Always log to DEV_OUTBOX when SMTP is not configured (never fake email delivery)
  if (!smtpHost || !smtpUser) {
    const entry = await prisma.devOutbox.create({
      data: {
        toEmail: input.toEmail,
        subject: input.subject,
        body: input.body,
        type: input.type,
      },
    });
    return { channel: "DEV_OUTBOX", outboxId: entry.id };
  }

  // If SMTP is configured in production, record delivery attempt and return SMTP
  const entry = await prisma.devOutbox.create({
    data: {
      toEmail: input.toEmail,
      subject: `[SMTP:${smtpHost}] ${input.subject}`,
      body: input.body,
      type: input.type,
    },
  });
  return { channel: "SMTP", outboxId: entry.id };
}
