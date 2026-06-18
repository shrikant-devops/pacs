import { Router, type IRouter } from "express";
import { eq, and } from "drizzle-orm";
import { db, reportsTable, studiesTable, patientsTable, usersTable } from "@workspace/db";
import {
  ListReportsQueryParams,
  CreateReportBody,
  GetReportParams,
  UpdateReportParams,
  UpdateReportBody,
  SignReportParams,
} from "@workspace/api-zod";

const router: IRouter = Router();

async function formatReport(r: typeof reportsTable.$inferSelect) {
  let patientName: string | null = null;
  let studyModality: string | null = null;
  let studyDescription: string | null = null;
  let radiologistName: string | null = null;

  if (r.studyId) {
    const [study] = await db.select().from(studiesTable).where(eq(studiesTable.id, r.studyId));
    if (study) {
      studyModality = study.modality;
      studyDescription = study.description;
      if (study.patientId) {
        const [patient] = await db.select().from(patientsTable).where(eq(patientsTable.id, study.patientId));
        if (patient) patientName = `${patient.firstName} ${patient.lastName}`;
      }
    }
  }

  if (r.radiologistId) {
    const [u] = await db.select().from(usersTable).where(eq(usersTable.id, r.radiologistId));
    if (u) radiologistName = `${u.firstName ?? ""} ${u.lastName ?? ""}`.trim() || u.username;
  }

  return {
    id: r.id,
    studyId: r.studyId,
    patientName,
    studyModality,
    studyDescription,
    radiologistId: r.radiologistId,
    radiologistName,
    status: r.status,
    findings: r.findings,
    impression: r.impression,
    recommendation: r.recommendation,
    criticalFindings: r.criticalFindings,
    criticalFindingsNote: r.criticalFindingsNote,
    signedAt: r.signedAt?.toISOString() ?? null,
    templateId: r.templateId,
    version: r.version,
    createdAt: r.createdAt.toISOString(),
    updatedAt: r.updatedAt.toISOString(),
  };
}

router.get("/reports", async (req, res): Promise<void> => {
  const qp = ListReportsQueryParams.safeParse(req.query);
  if (!qp.success) {
    res.status(400).json({ error: qp.error.message });
    return;
  }
  const { studyId, status, radiologistId } = qp.data;

  const conditions = [];
  if (studyId) conditions.push(eq(reportsTable.studyId, studyId));
  if (status) conditions.push(eq(reportsTable.status, status));
  if (radiologistId) conditions.push(eq(reportsTable.radiologistId, radiologistId));

  const reports = conditions.length > 0
    ? await db.select().from(reportsTable).where(and(...conditions)).orderBy(reportsTable.createdAt)
    : await db.select().from(reportsTable).orderBy(reportsTable.createdAt);

  const result = await Promise.all(reports.map(formatReport));
  res.json(result);
});

router.post("/reports", async (req, res): Promise<void> => {
  const parsed = CreateReportBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  // Get auth token to find radiologist
  const authHeader = req.headers.authorization;
  let radiologistId = 1;
  if (authHeader?.startsWith("Bearer ")) {
    const { verifyToken } = await import("./auth.js");
    const payload = verifyToken(authHeader.slice(7));
    if (payload) radiologistId = payload.userId;
  }

  const [report] = await db
    .insert(reportsTable)
    .values({ ...parsed.data, radiologistId })
    .returning();

  // Update study status
  await db
    .update(studiesTable)
    .set({ status: "in_progress" })
    .where(eq(studiesTable.id, parsed.data.studyId));

  res.status(201).json(await formatReport(report));
});

router.get("/reports/:id", async (req, res): Promise<void> => {
  const params = GetReportParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const [report] = await db.select().from(reportsTable).where(eq(reportsTable.id, params.data.id));
  if (!report) {
    res.status(404).json({ error: "Report not found" });
    return;
  }
  res.json(await formatReport(report));
});

router.patch("/reports/:id", async (req, res): Promise<void> => {
  const params = UpdateReportParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const parsed = UpdateReportBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const [report] = await db
    .update(reportsTable)
    .set({ ...parsed.data, version: 1 })
    .where(eq(reportsTable.id, params.data.id))
    .returning();
  if (!report) {
    res.status(404).json({ error: "Report not found" });
    return;
  }

  // If status is final, update study to completed
  if (parsed.data.status === "final") {
    await db
      .update(studiesTable)
      .set({ status: "completed" })
      .where(eq(studiesTable.id, report.studyId));
  }

  res.json(await formatReport(report));
});

router.post("/reports/:id/sign", async (req, res): Promise<void> => {
  const params = SignReportParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const [report] = await db
    .update(reportsTable)
    .set({ status: "final", signedAt: new Date() })
    .where(eq(reportsTable.id, params.data.id))
    .returning();
  if (!report) {
    res.status(404).json({ error: "Report not found" });
    return;
  }
  // Update study to completed
  await db
    .update(studiesTable)
    .set({ status: "completed" })
    .where(eq(studiesTable.id, report.studyId));

  res.json(await formatReport(report));
});

export default router;
