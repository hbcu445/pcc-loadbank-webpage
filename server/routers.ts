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
import { sendReportEmail } from "./emailService";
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
    
    seedUnits: publicProcedure.mutation(async () => {
      // Check if units already exist
      const existing = await getAllUnits();
      if (existing.length > 0) {
        return { success: true, message: 'Units already seeded', count: existing.length };
      }
      
      // Insert all units from JSON
      for (const unit of unitsData) {
        await createUnit(unit);
      }
      
      return { success: true, message: 'Units seeded successfully', count: unitsData.length };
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
    
    autoSchedule: publicProcedure.mutation(async () => {
      // Get all units
      const units = await getAllUnits();
      if (units.length === 0) {
        throw new Error('No units available. Please seed units first.');
      }
      
      // Clear existing schedules
      const existing = await getAllSchedules();
      for (const schedule of existing) {
        await deleteSchedule(schedule.id);
      }
      
      // Generate weekdays for Feb-March 2026, excluding blocked dates (Feb 2-6)
      const weekdays = [];
      for (let month = 1; month <= 2; month++) { // Feb (1) and March (2)
        const daysInMonth = new Date(2026, month + 1, 0).getDate();
        for (let day = 1; day <= daysInMonth; day++) {
          const date = new Date(2026, month, day);
          const dayOfWeek = date.getDay();
          
          // Only weekdays (Mon-Fri)
          if (dayOfWeek >= 1 && dayOfWeek <= 5) {
            // Skip blocked dates (Feb 2-6)
            if (month === 1 && day >= 2 && day <= 6) {
              continue;
            }
            weekdays.push(date);
          }
        }
      }
      
      // Distribute units across available dates
      let unitIndex = 0;
      const timeSlots: ('8am' | '1pm')[] = ['8am', '1pm'];
      
      for (const date of weekdays) {
        for (const timeSlot of timeSlots) {
          if (unitIndex >= units.length) {
            break; // All units scheduled
          }
          
          const unit = units[unitIndex];
          await createSchedule({
            unitId: unit.id,
            scheduleDate: date,
            timeSlot: timeSlot,
            status: 'scheduled',
            technicianName: null,
            clientNotes: null,
          });
          
          unitIndex++;
        }
        
        if (unitIndex >= units.length) {
          break;
        }
      }
      
      return { success: true, message: `Scheduled ${unitIndex} units`, count: unitIndex };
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
        status: z.enum(['scheduled', 'confirmed', 'finished']).optional(),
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
        scheduleDate: z.string().optional(),
        timeSlot: z.enum(['8am', '1pm']).optional(),
        technicianName: z.string().optional(),
        status: z.enum(['scheduled', 'confirmed', 'finished', 'issues']).optional(),
        clientNotes: z.string().optional(),
        techNotes: z.string().optional(),
      }))
      .mutation(async ({ input }) => {
        const { id, scheduleDate, ...updates } = input;
        const finalUpdates = {
          ...updates,
          ...(scheduleDate ? { scheduleDate: new Date(scheduleDate) } : {}),
        };
        await updateSchedule(id, finalUpdates);
        return { success: true };
      }),
    
    delete: publicProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input }) => {
        await deleteSchedule(input.id);
        return { success: true };
      }),
  }),

  // Setup Forms management
  setupForms: router({ list: publicProcedure.query(async () => {
      // TODO: implement getAllSetupForms
      return [];
    }),
    
    create: publicProcedure
      .input(z.object({
        scheduleId: z.number(),
        unitId: z.number(),
        techName: z.string().optional(),
        serviceDate: z.string().optional(),
        timeIn: z.string().optional(),
        timeOut: z.string().optional(),
        serviceOrder: z.string().optional(),
        customerName: z.string().optional(),
        customerContact: z.string().optional(),
        telephone: z.string().optional(),
        email: z.string().optional(),
        customerStreet: z.string().optional(),
        customerCity: z.string().optional(),
        fuelTankLocation: z.string().optional(),
        fuelGenMake: z.string().optional(),
        fuelGenModel: z.string().optional(),
        fuelGenSerial: z.string().optional(),
        fuelTankMake: z.string().optional(),
        fuelTankUL: z.string().optional(),
        gensetLocation: z.string().optional(),
        genModel: z.string().optional(),
        genSerial: z.string().optional(),
        hours: z.string().optional(),
        engineModel: z.string().optional(),
        engineSerial: z.string().optional(),
        voltage: z.string().optional(),
        kw: z.string().optional(),
        phase: z.string().optional(),
        alternatorMake: z.string().optional(),
        alternatorModel: z.string().optional(),
        alternatorSerial: z.string().optional(),
        alternatorLeads: z.string().optional(),
        ambientTemp: z.string().optional(),
        relativeHumidity: z.string().optional(),
        ats1Make: z.string().optional(),
        ats1Model: z.string().optional(),
        ats1Serial: z.string().optional(),
      }))
      .mutation(async ({ input }) => {
        // TODO: implement createSetupForm in db.ts
        return { success: true, id: 1 };
      }),
    
    update: publicProcedure
      .input(z.object({
        id: z.number(),
        techName: z.string().optional(),
        serviceDate: z.string().optional(),
        timeIn: z.string().optional(),
        timeOut: z.string().optional(),
        serviceOrder: z.string().optional(),
        customerName: z.string().optional(),
        customerContact: z.string().optional(),
        telephone: z.string().optional(),
        email: z.string().optional(),
        customerStreet: z.string().optional(),
        customerCity: z.string().optional(),
        fuelTankLocation: z.string().optional(),
        fuelGenMake: z.string().optional(),
        fuelGenModel: z.string().optional(),
        fuelGenSerial: z.string().optional(),
        fuelTankMake: z.string().optional(),
        fuelTankUL: z.string().optional(),
        gensetLocation: z.string().optional(),
        genModel: z.string().optional(),
        genSerial: z.string().optional(),
        hours: z.string().optional(),
        engineModel: z.string().optional(),
        engineSerial: z.string().optional(),
        voltage: z.string().optional(),
        kw: z.string().optional(),
        phase: z.string().optional(),
        alternatorMake: z.string().optional(),
        alternatorModel: z.string().optional(),
        alternatorSerial: z.string().optional(),
        alternatorLeads: z.string().optional(),
        ambientTemp: z.string().optional(),
        relativeHumidity: z.string().optional(),
        ats1Make: z.string().optional(),
        ats1Model: z.string().optional(),
        ats1Serial: z.string().optional(),
      }))
      .mutation(async ({ input }) => {
        // TODO: implement updateSetupForm in db.ts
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
        const report = await createReport({
          ...input,
          testDate: new Date(input.testDate),
        });
        return { success: true, id: report.id };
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
    
    sendEmail: publicProcedure
      .input(z.object({
        unitNumber: z.string(),
        manufacturer: z.string().optional(),
        model: z.string().optional(),
        kwRating: z.string().optional(),
        technicianName: z.string(),
        testDate: z.string(),
        testResult: z.enum(['passed', 'failed']),
        techNotes: z.string().optional(),
        observations: z.string().optional(),
        noLoadVoltage: z.string().optional(),
        noLoadFrequency: z.string().optional(),
        load25Voltage: z.string().optional(),
        load25Frequency: z.string().optional(),
        load25Amps: z.string().optional(),
        load50Voltage: z.string().optional(),
        load50Frequency: z.string().optional(),
        load50Amps: z.string().optional(),
        load75Voltage: z.string().optional(),
        load75Frequency: z.string().optional(),
        load75Amps: z.string().optional(),
        load100Voltage: z.string().optional(),
        load100Frequency: z.string().optional(),
        load100Amps: z.string().optional(),
        ambientTemperature: z.string().optional(),
        humidity: z.string().optional(),
        weather: z.string().optional(),
      }))
      .mutation(async ({ input }) => {
        try {
          const success = await sendReportEmail(input);
          return { success, message: success ? 'Email sent successfully' : 'Failed to send email' };
        } catch (error) {
          console.error('[Reports Router] Email send error:', error);
          return { success: false, message: 'Error sending email' };
        }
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
