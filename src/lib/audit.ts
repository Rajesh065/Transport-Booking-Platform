import { prisma } from "./prisma";

export interface AuditLogInput {
  actorId?: string | null;
  action: string;
  entityType: string;
  entityId: string;
  details?: Record<string, unknown> | string;
  ipAddress?: string | null;
}

export async function recordAuditLog(input: AuditLogInput): Promise<void> {
  const serialized =
    typeof input.details === "string"
      ? input.details
      : input.details
        ? JSON.stringify(input.details)
        : null;

  await prisma.auditLog.create({
    data: {
      actorId: input.actorId ?? null,
      action: input.action,
      entityType: input.entityType,
      entityId: input.entityId,
      details: serialized,
      ipAddress: input.ipAddress ?? null,
    },
  });
}
