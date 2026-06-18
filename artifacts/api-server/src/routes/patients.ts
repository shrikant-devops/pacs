import { Router, type IRouter } from "express";
import { eq, ilike, or } from "drizzle-orm";
import { db, patientsTable, studiesTable } from "@workspace/db";
import {
  ListPatientsQueryParams,
  CreatePatientBody,
  GetPatientParams,
  UpdatePatientParams,
  UpdatePatientBody,
  GetPatientStudiesParams,
} from "@workspace/api-zod";

const router: IRouter = Router();

function generateUhid(): string {
  const ts = Date.now().toString(36).toUpperCase();
  const rnd = Math.random().toString(36).slice(2, 6).toUpperCase();
  return `UH${ts}${rnd}`;
}

async function formatPatient(p: typeof patientsTable.$inferSelect) {
  const studies = await db
    .select()
    .from(studiesTable)
    .where(eq(studiesTable.patientId, p.id));
  const lastStudy = studies.sort((a, b) => {
    const da = a.studyDate ?? "";
    const db2 = b.studyDate ?? "";
    return db2.localeCompare(da);
  })[0];

  return {
    id: p.id,
    uhid: p.uhid,
    firstName: p.firstName,
    lastName: p.lastName,
    dateOfBirth: p.dateOfBirth,
    gender: p.gender,
    phone: p.phone,
    email: p.email,
    address: p.address,
    bloodGroup: p.bloodGroup,
    insuranceProvider: p.insuranceProvider,
    insurancePolicyNumber: p.insurancePolicyNumber,
    hospitalId: p.hospitalId,
    emergencyContactName: p.emergencyContactName,
    emergencyContactPhone: p.emergencyContactPhone,
    status: p.status,
    totalStudies: studies.length,
    lastStudyDate: lastStudy?.studyDate ?? null,
    createdAt: p.createdAt.toISOString(),
  };
}

router.get("/patients", async (req, res): Promise<void> => {
  const params = ListPatientsQueryParams.safeParse(req.query);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const { search, hospitalId } = params.data;

  let query = db.select().from(patientsTable);
  const conditions = [];
  if (hospitalId) conditions.push(eq(patientsTable.hospitalId, hospitalId));
  if (search) {
    conditions.push(
      or(
        ilike(patientsTable.firstName, `%${search}%`),
        ilike(patientsTable.lastName, `%${search}%`),
        ilike(patientsTable.uhid, `%${search}%`),
        ilike(patientsTable.phone ?? "", `%${search}%`),
      )!
    );
  }

  let baseQuery = conditions.length > 0
    ? query.where(conditions.length === 1 ? conditions[0] : conditions.reduce((a, b) => or(a, b)!))
    : query;

  const patients = await baseQuery.orderBy(patientsTable.createdAt);
  const result = await Promise.all(patients.map(formatPatient));
  res.json(result);
});

router.post("/patients", async (req, res): Promise<void> => {
  const parsed = CreatePatientBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const uhid = generateUhid();
  const [patient] = await db.insert(patientsTable).values({ ...parsed.data, uhid }).returning();
  res.status(201).json(await formatPatient(patient));
});

router.get("/patients/:id", async (req, res): Promise<void> => {
  const params = GetPatientParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const [patient] = await db.select().from(patientsTable).where(eq(patientsTable.id, params.data.id));
  if (!patient) {
    res.status(404).json({ error: "Patient not found" });
    return;
  }
  res.json(await formatPatient(patient));
});

router.patch("/patients/:id", async (req, res): Promise<void> => {
  const params = UpdatePatientParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const parsed = UpdatePatientBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const [patient] = await db
    .update(patientsTable)
    .set(parsed.data)
    .where(eq(patientsTable.id, params.data.id))
    .returning();
  if (!patient) {
    res.status(404).json({ error: "Patient not found" });
    return;
  }
  res.json(await formatPatient(patient));
});

router.get("/patients/:id/studies", async (req, res): Promise<void> => {
  const params = GetPatientStudiesParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const studies = await db
    .select()
    .from(studiesTable)
    .where(eq(studiesTable.patientId, params.data.id));
  res.json(studies.map((s) => ({
    id: s.id,
    studyUid: s.studyUid,
    patientId: s.patientId,
    patientName: null,
    patientUhid: null,
    hospitalId: s.hospitalId,
    hospitalName: null,
    modality: s.modality,
    bodyPart: s.bodyPart,
    description: s.description,
    referringPhysician: s.referringPhysician,
    assignedRadiologistId: s.assignedRadiologistId,
    assignedRadiologistName: null,
    status: s.status,
    priority: s.priority,
    numberOfImages: s.numberOfImages,
    numberOfSeries: s.numberOfSeries,
    studyDate: s.studyDate,
    reportId: null,
    reportStatus: null,
    accessionNumber: s.accessionNumber,
    clinicalHistory: s.clinicalHistory,
    createdAt: s.createdAt.toISOString(),
  })));
});

export default router;
