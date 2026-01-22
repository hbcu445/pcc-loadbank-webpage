import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, router } from "./_core/trpc";
import { z } from "zod";
import { verifyPassword, setAuthCookie, clearAuthCookie } from "./passwordAuth";
import { 
  getAllUnits, 
  createUnit,
  getAllSchedules,
  getSchedulesByDateRange,
  createSchedule,
  updateSchedule,
  deleteSchedule,
  getAllReports,
  getReportByScheduleId,
  createReport,
  updateReport,
  getReportUploadsByScheduleId,
  createReportUpload,
  deleteReportUpload
} from "./db";
import { readFileSync } from "fs";
import { join, dirname } from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Load Bible verses
const bibleVerses = JSON.parse(
  readFileSync(join(__dirname, 'data/bible_verses.json'), 'utf-8')
);

// Load units data for seeding
const unitsData = JSON.parse(
  readFileSync(join(__dirname, 'data/units.json'), 'utf-8')
);

export const appRouter = router({
  system: systemRouter,
  
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return { success: true } as const;
    }),
    
    // Password authentication
    checkAuth: publicProcedure.query(({ ctx }) => {
      const authCookie = ctx.req.cookies?.['pcc_auth'];
      return { authenticated: authCookie === 'authenticated' };
    }),
    
    login: publicProcedure
      .input(z.object({ password: z.string() }))
      .mutation(({ input, ctx }) => {
        if (verifyPassword(input.password)) {
          setAuthCookie(ctx.res);
          return { success: true };
        }
        return { success: false, error: 'Invalid password' };
      }),
      
    logoutPassword: publicProcedure.mutation(({ ctx }) => {
      clearAuthCookie(ctx.res);
      return { success: true };
    }),
  }),

  // Bible verses
  bibleVerses: router({
    getRandom: publicProcedure.query(() => {
      const randomIndex = Math.floor(Math.random() * bibleVerses.length);
      return bibleVerses[randomIndex];
    }),
  }),

  // Units management
  units: router({
    list: publicProcedure.query(async () => {
      return await getAllUnits();
    }),
    
    seed: publicProcedure.mutation(async () => {
      // Transform and seed units
      const units = unitsData.map((unit: any) => ({
        unitNumber: unit.UNIT,
        location: unit.LOCATION,
        manufacturer: unit.MAKE || null,
        model: unit.MODEL || null,
        serialNumber: unit['S/N'] || null,
        kw: unit.kW.toString(),
        voltage: unit.VOLTAGE || null,
        distance: unit.DISTANCE ? unit.DISTANCE.toString() : null,
        loadBank: unit.LOAD_BANK,
        colorCode: unit.COLOR_CODE,
        notes: null
      }));
      
      // Check if already seeded
      const existing = await getAllUnits();
      if (existing.length > 0) {
        return { success: true, message: 'Units already seeded', count: existing.length };
      }
      
      // Seed units
      for (const unit of units) {
        await createUnit(unit);
      }
      
      return { success: true, message: 'Units seeded successfully', count: units.length };
    }),
  }),

  // Schedules management
  schedules: router({
    list: publicProcedure.query(async () => {
      return await getAllSchedules();
    }),
    
    getByDateRange: publicProcedure
      .input(z.object({
        startDate: z.string(),
        endDate: z.string(),
      }))
      .query(async ({ input }) => {
        const start = new Date(input.startDate);
        const end = new Date(input.endDate);
        return await getSchedulesByDateRange(start, end);
      }),
    
    create: publicProcedure
      .input(z.object({
        unitId: z.number(),
        scheduleDate: z.string(),
        timeSlot: z.enum(['8am', '1pm']),
        technicianName: z.string().optional(),
        clientNotes: z.string().optional(),
      }))
      .mutation(async ({ input }) => {
        await createSchedule({
          ...input,
          scheduleDate: new Date(input.scheduleDate),
        });
        return { success: true };
      }),
    
    update: publicProcedure
      .input(z.object({
        id: z.number(),
        technicianName: z.string().optional(),
        status: z.enum(['scheduled', 'confirmed', 'finished']).optional(),
        clientNotes: z.string().optional(),
      }))
      .mutation(async ({ input }) => {
        const { id, ...updates } = input;
        await updateSchedule(id, updates);
        return { success: true };
      }),
    
    delete: publicProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input }) => {
        await deleteSchedule(input.id);
        return { success: true };
      }),
  }),

  // Reports management
  reports: router({
    list: publicProcedure.query(async () => {
      return await getAllReports();
    }),
    
    getByScheduleId: publicProcedure
      .input(z.object({ scheduleId: z.number() }))
      .query(async ({ input }) => {
        return await getReportByScheduleId(input.scheduleId);
      }),
    
    create: publicProcedure
      .input(z.object({
        scheduleId: z.number(),
        unitId: z.number(),
        testDate: z.string(),
        technicianName: z.string(),
        siteIdentifier: z.string().optional(),
        testDuration: z.string().optional(),
        loadApplied: z.string().optional(),
        voltageReading: z.string().optional(),
        frequencyReading: z.string().optional(),
        oilPressure: z.string().optional(),
        coolantTemp: z.string().optional(),
        batteryVoltage: z.string().optional(),
        testResult: z.enum(['passed', 'failed']),
        techNotes: z.string().optional(),
        observations: z.string().optional(),
      }))
      .mutation(async ({ input }) => {
        await createReport({
          ...input,
          testDate: new Date(input.testDate),
        });
        return { success: true };
      }),
    
    update: publicProcedure
      .input(z.object({
        id: z.number(),
        testDuration: z.string().optional(),
        loadApplied: z.string().optional(),
        voltageReading: z.string().optional(),
        frequencyReading: z.string().optional(),
        oilPressure: z.string().optional(),
        coolantTemp: z.string().optional(),
        batteryVoltage: z.string().optional(),
        testResult: z.enum(['passed', 'failed']).optional(),
        techNotes: z.string().optional(),
        observations: z.string().optional(),
        pdfUrl: z.string().optional(),
        emailSent: z.boolean().optional(),
      }))
      .mutation(async ({ input }) => {
        const { id, ...updates } = input;
        await updateReport(id, updates);
        return { success: true };
      }),
  }),

  // Report uploads
  reportUploads: router({
    getByScheduleId: publicProcedure
      .input(z.object({ scheduleId: z.number() }))
      .query(async ({ input }) => {
        return await getReportUploadsByScheduleId(input.scheduleId);
      }),
    
    create: publicProcedure
      .input(z.object({
        scheduleId: z.number(),
        fileName: z.string(),
        fileUrl: z.string(),
        fileSize: z.number().optional(),
        mimeType: z.string().optional(),
      }))
      .mutation(async ({ input }) => {
        await createReportUpload(input);
        return { success: true };
      }),
    
    delete: publicProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input }) => {
        await deleteReportUpload(input.id);
        return { success: true };
      }),
  }),
});

export type AppRouter = typeof appRouter;
