import { Router, type IRouter } from "express";
import { eq, and } from "drizzle-orm";
import { db, auditLogsTable, usersTable } from "@workspace/db";
import { ListAuditLogsQueryParams } from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/audit-logs", async (req, res): Promise<void> => {
  const qp = ListAuditLogsQueryParams.safeParse(req.query);
  if (!qp.success) {
    res.status(400).json({ error: qp.error.message });
    return;
  }
  const { userId, action, resourceType, limit } = qp.data;

  const conditions = [];
  if (userId) conditions.push(eq(auditLogsTable.userId, userId));
  if (action) conditions.push(eq(auditLogsTable.action, action));
  if (resourceType) conditions.push(eq(auditLogsTable.resourceType, resourceType));

  let query = conditions.length > 0
    ? db.select().from(auditLogsTable).where(and(...conditions))
    : db.select().from(auditLogsTable);

  const logs = await query.orderBy(auditLogsTable.createdAt).limit(limit ?? 100);

  const result = await Promise.all(logs.map(async (log) => {
    let username: string | null = null;
    if (log.userId) {
      const [u] = await db.select().from(usersTable).where(eq(usersTable.id, log.userId));
      username = u?.username ?? null;
    }
    return {
      id: log.id,
      userId: log.userId,
      username,
      action: log.action,
      resourceType: log.resourceType,
      resourceId: log.resourceId,
      details: log.details,
      ipAddress: log.ipAddress,
      createdAt: log.createdAt.toISOString(),
    };
  }));

  res.json(result);
});

export default router;
