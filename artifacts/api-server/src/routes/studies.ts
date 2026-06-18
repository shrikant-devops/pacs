import { Router, type IRouter } from "express";
import { eq, and, ilike, or } from "drizzle-orm";
import { db, studiesTable, patientsTable, usersTable, hospitalsTable, reportsTable } from "@workspace/db";
import {
  ListStudiesQueryParams,
  CreateStudyBody,
  GetStudyParams,
  UpdateStudyParams,
  UpdateStudyBody,
  AssignStudyParams,
  AssignStudyBody,
} from "@workspace/api-zod";

const router: IRouter = Router();

function generateStudyUid(): string {
  const ts = Date.now();
  const rnd = Math.floor(Math.random() * 100000);
  return `2.25.${ts}${rnd}`;
}

async function formatStudy(s: typeof studiesTable.$inferSelect) {
  let patientName: string | null = null;
  let patientUhid: string | null = null;
  if (s.patientId) {
    const [p] = await db.select().from(patientsTable).where(eq(patientsTable.id, s.patientId));
    if (p) {
      patientName = `${p.firstName} ${p.lastName}`;
      patientUhid = p.uhid;
    }
  }

  let hospitalName: string | null = null;
  if (s.hospitalId) {
    const [h] = await db.select().from(hospitalsTable).where(eq(hospitalsTable.id, s.hospitalId));
    hospitalName = h?.name ?? null;
  }

  let assignedRadiologistName: string | null = null;
  if (s.assignedRadiologistId) {
    const [u] = await db.select().from(usersTable).where(eq(usersTable.id, s.assignedRadiologistId));
    if (u) assignedRadiologistName = `${u.firstName ?? ""} ${u.lastName ?? ""}`.trim() || u.username;
  }

  let reportId: number | null = null;
  let reportStatus: string | null = null;
  const [report] = await db.select().from(reportsTable).where(eq(reportsTable.studyId, s.id));
  if (report) {
    reportId = report.id;
    reportStatus = report.status;
  }

  return {
    id: s.id,
    studyUid: s.studyUid,
    patientId: s.patientId,
    patientName,
    patientUhid,
    hospitalId: s.hospitalId,
    hospitalName,
    modality: s.modality,
    bodyPart: s.bodyPart,
    description: s.description,
    referringPhysician: s.referringPhysician,
    assignedRadiologistId: s.assignedRadiologistId,
    assignedRadiologistName,
    status: s.status,
    priority: s.priority,
    numberOfImages: s.numberOfImages,
    numberOfSeries: s.numberOfSeries,
    studyDate: s.studyDate,
    reportId,
    reportStatus,
    accessionNumber: s.accessionNumber,
    clinicalHistory: s.clinicalHistory,
    createdAt: s.createdAt.toISOString(),
  };
}

router.get("/studies", async (req, res): Promise<void> => {
  const qp = ListStudiesQueryParams.safeParse(req.query);
  if (!qp.success) {
    res.status(400).json({ error: qp.error.message });
    return;
  }
  const { status, modality, patientId, assignedTo, hospitalId, priority, search } = qp.data;

  const conditions = [];
  if (status) conditions.push(eq(studiesTable.status, status));
  if (modality) conditions.push(eq(studiesTable.modality, modality));
  if (patientId) conditions.push(eq(studiesTable.patientId, patientId));
  if (assignedTo) conditions.push(eq(studiesTable.assignedRadiologistId, assignedTo));
  if (hospitalId) conditions.push(eq(studiesTable.hospitalId, hospitalId));
  if (priority) conditions.push(eq(studiesTable.priority, priority));

  let baseQuery = conditions.length > 0
    ? db.select().from(studiesTable).where(and(...conditions))
    : db.select().from(studiesTable);

  let studies = await baseQuery.orderBy(studiesTable.createdAt);

  // Apply search filter after fetch (for patient name search)
  if (search) {
    const patientIds = await db
      .select({ id: patientsTable.id })
      .from(patientsTable)
      .where(
        or(
          ilike(patientsTable.firstName, `%${search}%`),
          ilike(patientsTable.lastName, `%${search}%`),
          ilike(patientsTable.uhid, `%${search}%`),
        )!
      );
    const pidSet = new Set(patientIds.map((p) => p.id));
    studies = studies.filter((s) =>
      pidSet.has(s.patientId) ||
      (s.accessionNumber ?? "").toLowerCase().includes(search.toLowerCase())
    );
  }

  const result = await Promise.all(studies.map(formatStudy));
  res.json(result);
});

router.post("/studies", async (req, res): Promise<void> => {
  const parsed = CreateStudyBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const studyUid = generateStudyUid();
  const [study] = await db.insert(studiesTable).values({ ...parsed.data, studyUid }).returning();
  res.status(201).json(await formatStudy(study));
});

router.get("/studies/:id", async (req, res): Promise<void> => {
  const params = GetStudyParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const [study] = await db.select().from(studiesTable).where(eq(studiesTable.id, params.data.id));
  if (!study) {
    res.status(404).json({ error: "Study not found" });
    return;
  }
  res.json(await formatStudy(study));
});

router.patch("/studies/:id", async (req, res): Promise<void> => {
  const params = UpdateStudyParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const parsed = UpdateStudyBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const [study] = await db
    .update(studiesTable)
    .set(parsed.data)
    .where(eq(studiesTable.id, params.data.id))
    .returning();
  if (!study) {
    res.status(404).json({ error: "Study not found" });
    return;
  }
  res.json(await formatStudy(study));
});

router.post("/studies/:id/assign", async (req, res): Promise<void> => {
  const params = AssignStudyParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const parsed = AssignStudyBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const [study] = await db
    .update(studiesTable)
    .set({
      assignedRadiologistId: parsed.data.radiologistId,
      status: "in_progress",
    })
    .where(eq(studiesTable.id, params.data.id))
    .returning();
  if (!study) {
    res.status(404).json({ error: "Study not found" });
    return;
  }
  res.json(await formatStudy(study));
});

export default router;
