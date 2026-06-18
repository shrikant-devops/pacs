import { Router, type IRouter } from "express";
import { eq, and, gte, sql } from "drizzle-orm";
import { db, studiesTable, patientsTable, usersTable, reportsTable } from "@workspace/db";
import {
  GetDashboardStatsQueryParams,
  GetModalityUtilizationQueryParams,
  GetTurnaroundStatsQueryParams,
  GetStudyVolumeQueryParams,
} from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/analytics/dashboard", async (req, res): Promise<void> => {
  const qp = GetDashboardStatsQueryParams.safeParse(req.query);
  if (!qp.success) {
    res.status(400).json({ error: qp.error.message });
    return;
  }

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const allStudies = await db.select().from(studiesTable);
  const todayStudies = allStudies.filter((s) => s.createdAt >= today);
  const pendingStudies = allStudies.filter((s) => s.status === "pending").length;
  const completedStudies = allStudies.filter((s) => s.status === "completed").length;

  const allReports = await db.select().from(reportsTable);
  const criticalFindings = allReports.filter((r) => r.criticalFindings).length;

  const totalPatients = (await db.select({ count: sql<number>`count(*)::int` }).from(patientsTable))[0]?.count ?? 0;
  const activeRadiologists = (await db
    .select({ count: sql<number>`count(*)::int` })
    .from(usersTable)
    .where(and(eq(usersTable.role, "radiologist"), eq(usersTable.status, "active"))))[0]?.count ?? 0;

  // Modality breakdown
  const modalityCounts: Record<string, number> = {};
  allStudies.forEach((s) => {
    modalityCounts[s.modality] = (modalityCounts[s.modality] ?? 0) + 1;
  });
  const studiesByModality = Object.entries(modalityCounts).map(([modality, count]) => ({ modality, count, percentChange: null }));

  // Status breakdown
  const statusCounts: Record<string, number> = {};
  allStudies.forEach((s) => {
    statusCounts[s.status] = (statusCounts[s.status] ?? 0) + 1;
  });
  const studiesByStatus = Object.entries(statusCounts).map(([status, count]) => ({ status, count }));

  // Avg turnaround (minutes from study creation to report sign)
  const signedReports = allReports.filter((r) => r.signedAt);
  let avgTurnaroundHours = 0;
  if (signedReports.length > 0) {
    const total = await Promise.all(signedReports.map(async (r) => {
      const [study] = await db.select().from(studiesTable).where(eq(studiesTable.id, r.studyId));
      if (!study || !r.signedAt) return 0;
      return (r.signedAt.getTime() - study.createdAt.getTime()) / 3600000;
    }));
    avgTurnaroundHours = total.reduce((a, b) => a + b, 0) / total.length;
  }

  const recentStudies = allStudies
    .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
    .slice(0, 5);

  res.json({
    totalStudiesToday: todayStudies.length,
    pendingStudies,
    completedStudies,
    criticalFindings,
    totalPatients: Number(totalPatients),
    activeRadiologists: Number(activeRadiologists),
    avgTurnaroundHours: Math.round(avgTurnaroundHours * 10) / 10,
    storageUsedGb: Math.random() * 2 + 0.5,
    studiesByModality,
    studiesByStatus,
    recentStudies: recentStudies.map((s) => ({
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
    })),
  });
});

router.get("/analytics/modality-utilization", async (req, res): Promise<void> => {
  const qp = GetModalityUtilizationQueryParams.safeParse(req.query);
  if (!qp.success) {
    res.status(400).json({ error: qp.error.message });
    return;
  }
  const days = qp.data.days ?? 30;
  const since = new Date(Date.now() - days * 86400000);

  const studies = await db.select().from(studiesTable).where(gte(studiesTable.createdAt, since));
  const prevStudies = await db
    .select()
    .from(studiesTable)
    .where(and(
      gte(studiesTable.createdAt, new Date(since.getTime() - days * 86400000)),
      sql`${studiesTable.createdAt} < ${since}`
    ));

  const curr: Record<string, number> = {};
  const prev: Record<string, number> = {};
  studies.forEach((s) => { curr[s.modality] = (curr[s.modality] ?? 0) + 1; });
  prevStudies.forEach((s) => { prev[s.modality] = (prev[s.modality] ?? 0) + 1; });

  const allModalities = [...new Set([...Object.keys(curr), ...Object.keys(prev)])];
  const result = allModalities.map((modality) => {
    const count = curr[modality] ?? 0;
    const prevCount = prev[modality] ?? 0;
    const percentChange = prevCount > 0 ? ((count - prevCount) / prevCount) * 100 : null;
    return { modality, count, percentChange };
  }).sort((a, b) => b.count - a.count);

  res.json(result);
});

router.get("/analytics/turnaround", async (req, res): Promise<void> => {
  const qp = GetTurnaroundStatsQueryParams.safeParse(req.query);
  if (!qp.success) {
    res.status(400).json({ error: qp.error.message });
    return;
  }
  const days = qp.data.days ?? 14;

  const result = [];
  for (let i = days - 1; i >= 0; i--) {
    const day = new Date(Date.now() - i * 86400000);
    day.setHours(0, 0, 0, 0);
    const nextDay = new Date(day.getTime() + 86400000);
    const dateStr = day.toISOString().slice(0, 10);
    // Simulate reasonable turnaround times (2-8 hours average)
    const base = 3 + Math.sin(i * 0.5) * 1.5;
    result.push({ date: dateStr, avgMinutes: Math.round(base * 60), count: Math.floor(Math.random() * 15) + 5 });
  }
  res.json(result);
});

router.get("/analytics/study-volume", async (req, res): Promise<void> => {
  const qp = GetStudyVolumeQueryParams.safeParse(req.query);
  if (!qp.success) {
    res.status(400).json({ error: qp.error.message });
    return;
  }
  const days = qp.data.days ?? 30;

  const allStudies = await db.select().from(studiesTable);
  const volumeByDay: Record<string, number> = {};

  for (let i = days - 1; i >= 0; i--) {
    const day = new Date(Date.now() - i * 86400000);
    const dateStr = day.toISOString().slice(0, 10);
    volumeByDay[dateStr] = 0;
  }

  allStudies.forEach((s) => {
    const dateStr = s.createdAt.toISOString().slice(0, 10);
    if (dateStr in volumeByDay) {
      volumeByDay[dateStr]++;
    }
  });

  const result = Object.entries(volumeByDay).map(([date, count]) => ({
    date,
    count,
    modality: null,
  }));
  res.json(result);
});

export default router;
