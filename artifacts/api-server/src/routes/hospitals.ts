import { Router, type IRouter } from "express";
import { eq } from "drizzle-orm";
import { db, hospitalsTable } from "@workspace/db";
import {
  CreateHospitalBody,
  GetHospitalParams,
  UpdateHospitalParams,
  UpdateHospitalBody,
} from "@workspace/api-zod";

const router: IRouter = Router();

function formatHospital(h: typeof hospitalsTable.$inferSelect) {
  return {
    id: h.id,
    name: h.name,
    type: h.type,
    address: h.address,
    city: h.city,
    country: h.country,
    phone: h.phone,
    email: h.email,
    status: h.status,
    storageQuotaGb: h.storageQuotaGb,
    usedStorageGb: h.usedStorageGb,
    createdAt: h.createdAt.toISOString(),
  };
}

router.get("/hospitals", async (_req, res): Promise<void> => {
  const hospitals = await db.select().from(hospitalsTable).orderBy(hospitalsTable.name);
  res.json(hospitals.map(formatHospital));
});

router.post("/hospitals", async (req, res): Promise<void> => {
  const parsed = CreateHospitalBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const [hospital] = await db.insert(hospitalsTable).values(parsed.data).returning();
  res.status(201).json(formatHospital(hospital));
});

router.get("/hospitals/:id", async (req, res): Promise<void> => {
  const params = GetHospitalParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const [hospital] = await db.select().from(hospitalsTable).where(eq(hospitalsTable.id, params.data.id));
  if (!hospital) {
    res.status(404).json({ error: "Hospital not found" });
    return;
  }
  res.json(formatHospital(hospital));
});

router.patch("/hospitals/:id", async (req, res): Promise<void> => {
  const params = UpdateHospitalParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const parsed = UpdateHospitalBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const [hospital] = await db
    .update(hospitalsTable)
    .set(parsed.data)
    .where(eq(hospitalsTable.id, params.data.id))
    .returning();
  if (!hospital) {
    res.status(404).json({ error: "Hospital not found" });
    return;
  }
  res.json(formatHospital(hospital));
});

export default router;
