import { pgTable, text, serial, timestamp, integer, date } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const studiesTable = pgTable("studies", {
  id: serial("id").primaryKey(),
  studyUid: text("study_uid").notNull().unique(),
  patientId: integer("patient_id").notNull(),
  hospitalId: integer("hospital_id"),
  modality: text("modality").notNull(),
  bodyPart: text("body_part"),
  description: text("description"),
  referringPhysician: text("referring_physician"),
  assignedRadiologistId: integer("assigned_radiologist_id"),
  status: text("status").notNull().default("pending"),
  priority: text("priority").notNull().default("routine"),
  numberOfImages: integer("number_of_images"),
  numberOfSeries: integer("number_of_series"),
  studyDate: date("study_date", { mode: "string" }),
  accessionNumber: text("accession_number"),
  clinicalHistory: text("clinical_history"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
});

export const insertStudySchema = createInsertSchema(studiesTable).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertStudy = z.infer<typeof insertStudySchema>;
export type Study = typeof studiesTable.$inferSelect;
