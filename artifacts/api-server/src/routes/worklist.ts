import { Router, type IRouter } from "express";
import { eq, and } from "drizzle-orm";
import { db, studiesTable, patientsTable, reportsTable, hospitalsTable } from "@workspace/db";
import { GetWorklistQueryParams } from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/worklist", async (req, res): Promise<void> => {
  const qp = GetWorklistQueryParams.safeParse(req.query);
  if (!qp.success) {
    res.status(400).json({ error: qp.error.message });
    return;
  }
  const { radiologistId, status, priority } = qp.data;

  const conditions = [];
  if (radiologistId) conditions.push(eq(studiesTable.assignedRadiologistId, radiologistId));
  if (status) conditions.push(eq(studiesTable.status, status));
  if (priority) conditions.push(eq(studiesTable.priority, priority));

  // Default to non-completed assigned studies
  if (!status && !radiologistId) {
    conditions.push(eq(studiesTable.status, "in_progress"));
  }

  const studies = conditions.length > 0
    ? await db.select().from(studiesTable).where(and(...conditions))
    : await db.select().from(studiesTable).where(eq(studiesTable.status, "in_progress"));

  const priorityOrder: Record<string, number> = { emergency: 0, stat: 1, urgent: 2, routine: 3 };
  studies.sort((a, b) => (priorityOrder[a.priority] ?? 99) - (priorityOrder[b.priority] ?? 99));

  const items = await Promise.all(studies.map(async (s, idx) => {
    let patientName = "Unknown";
    let patientUhid: string | null = null;
    const [p] = await db.select().from(patientsTable).where(eq(patientsTable.id, s.patientId));
    if (p) {
      patientName = `${p.firstName} ${p.lastName}`;
      patientUhid = p.uhid;
    }

    let hospitalName: string | null = null;
    if (s.hospitalId) {
      const [h] = await db.select().from(hospitalsTable).where(eq(hospitalsTable.id, s.hospitalId));
      hospitalName = h?.name ?? null;
    }

    let reportStatus: string | null = null;
    const [report] = await db.select().from(reportsTable).where(eq(reportsTable.studyId, s.id));
    if (report) reportStatus = report.status;

    const assignedAt = s.updatedAt;
    const turnaroundMinutes = Math.floor((Date.now() - assignedAt.getTime()) / 60000);

    return {
      id: s.id * 1000 + idx,
      studyId: s.id,
      patientName,
      patientUhid,
      modality: s.modality,
      bodyPart: s.bodyPart,
      description: s.description,
      priority: s.priority,
      status: s.status,
      studyDate: s.studyDate,
      hospitalName,
      clinicalHistory: s.clinicalHistory,
      reportStatus,
      turnaroundMinutes,
      assignedAt: assignedAt.toISOString(),
    };
  }));

  res.json(items);
});

export default router;
