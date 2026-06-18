import { pgTable, text, serial, timestamp, integer, boolean } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const reportsTable = pgTable("reports", {
  id: serial("id").primaryKey(),
  studyId: integer("study_id").notNull(),
  radiologistId: integer("radiologist_id").notNull(),
  status: text("status").notNull().default("draft"),
  findings: text("findings"),
  impression: text("impression"),
  recommendation: text("recommendation"),
  criticalFindings: boolean("critical_findings").default(false),
  criticalFindingsNote: text("critical_findings_note"),
  signedAt: timestamp("signed_at", { withTimezone: true }),
  templateId: integer("template_id"),
  version: integer("version").notNull().default(1),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
});

export const insertReportSchema = createInsertSchema(reportsTable).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertReport = z.infer<typeof insertReportSchema>;
export type Report = typeof reportsTable.$inferSelect;
