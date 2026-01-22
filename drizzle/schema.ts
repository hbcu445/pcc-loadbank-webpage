import { int, mysqlEnum, mysqlTable, text, timestamp, varchar, decimal, boolean, datetime } from "drizzle-orm/mysql-core";

/**
 * Core user table backing auth flow.
 */
export const users = mysqlTable("users", {
  id: int("id").autoincrement().primaryKey(),
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

/**
 * Generator units at PCC with technical specifications
 */
export const units = mysqlTable("units", {
  id: int("id").autoincrement().primaryKey(),
  unitNumber: varchar("unitNumber", { length: 100 }).notNull(),
  assetNumber: varchar("assetNumber", { length: 50 }), // Generator Source asset number (e.g., "UNIT-91800")
  location: text("location").notNull(),
  manufacturer: varchar("manufacturer", { length: 100 }),
  model: varchar("model", { length: 100 }),
  serialNumber: varchar("serialNumber", { length: 100 }),
  kw: decimal("kw", { precision: 10, scale: 2 }).notNull(),
  voltage: varchar("voltage", { length: 50 }), // Can be null initially
  distance: decimal("distance", { precision: 10, scale: 2 }), // Distance for lead length, can be null
  loadBank: varchar("loadBank", { length: 100 }).notNull(), // "1250 Avtron Trailer" or "100 Simplex Suitcase"
  colorCode: varchar("colorCode", { length: 20 }).notNull(), // "blue" or "orange"
  notes: text("notes"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Unit = typeof units.$inferSelect;
export type InsertUnit = typeof units.$inferInsert;

/**
 * Load bank testing schedule entries
 */
export const schedules = mysqlTable("schedules", {
  id: int("id").autoincrement().primaryKey(),
  unitId: int("unitId").notNull().references(() => units.id, { onDelete: "cascade" }),
  scheduleDate: datetime("scheduleDate").notNull(), // The date of the scheduled test
  timeSlot: mysqlEnum("timeSlot", ["8am", "1pm"]).notNull(),
  technicianName: varchar("technicianName", { length: 255 }),
  status: mysqlEnum("status", ["scheduled", "confirmed", "finished", "issues"]).default("scheduled").notNull(),
  clientNotes: text("clientNotes"), // Parking, security, ATS location, keys, contacts, foot traffic
  techNotes: text("techNotes"), // Technical notes for issues/problems requiring follow-up
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Schedule = typeof schedules.$inferSelect;
export type InsertSchedule = typeof schedules.$inferInsert;

/**
 * Load bank test reports
 */
export const reports = mysqlTable("reports", {
  id: int("id").autoincrement().primaryKey(),
  scheduleId: int("scheduleId").notNull().references(() => schedules.id, { onDelete: "cascade" }),
  unitId: int("unitId").notNull().references(() => units.id),
  testDate: datetime("testDate").notNull(),
  technicianName: varchar("technicianName", { length: 255 }).notNull(),
  
  // Report form fields based on CrescentEmeraldGardens template
  siteIdentifier: varchar("siteIdentifier", { length: 255 }),
  testDuration: varchar("testDuration", { length: 100 }),
  loadApplied: varchar("loadApplied", { length: 100 }),
  voltageReading: varchar("voltageReading", { length: 100 }),
  frequencyReading: varchar("frequencyReading", { length: 100 }),
  oilPressure: varchar("oilPressure", { length: 100 }),
  coolantTemp: varchar("coolantTemp", { length: 100 }),
  batteryVoltage: varchar("batteryVoltage", { length: 100 }),
  
  // Pass/Fail status
  testResult: mysqlEnum("testResult", ["passed", "failed"]).notNull(),
  
  // Technician notes and observations
  techNotes: text("techNotes"),
  observations: text("observations"),
  
  // PDF and email tracking
  pdfUrl: text("pdfUrl"),
  emailSent: boolean("emailSent").default(false).notNull(),
  emailSentAt: timestamp("emailSentAt"),
  
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Report = typeof reports.$inferSelect;
export type InsertReport = typeof reports.$inferInsert;

/**
 * Uploaded report files (drag-and-drop area)
 */
export const reportUploads = mysqlTable("reportUploads", {
  id: int("id").autoincrement().primaryKey(),
  scheduleId: int("scheduleId").notNull().references(() => schedules.id, { onDelete: "cascade" }),
  fileName: varchar("fileName", { length: 255 }).notNull(),
  fileUrl: text("fileUrl").notNull(),
  fileSize: int("fileSize"),
  mimeType: varchar("mimeType", { length: 100 }),
  uploadedAt: timestamp("uploadedAt").defaultNow().notNull(),
});

export type ReportUpload = typeof reportUploads.$inferSelect;
export type InsertReportUpload = typeof reportUploads.$inferInsert;
