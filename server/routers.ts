import { router, publicProcedure } from "./_core/trpc";
import { z } from "zod";
import {
  getAllUnits,
  getUnitById,
  createUnit,
  getAllSchedules,
  getSchedulesByDateRange,
  getScheduleById,
  createSchedule,
  updateSchedule,
  deleteSchedule,
  getAllReports,
  getReportById,
  getReportByScheduleId,
  createReport,
  updateReport,
  getReportUploadsByScheduleId,
  createReportUpload,
  deleteReportUpload
} from "./db";
import { sendReportEmail } from "./emailService";
import { supabase } from "./supabase";
import { readFileSync } from "fs";
import { join, dirname } from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

export const appRouter = router({
  // Units management
  units: router({
    list: publicProcedure.query(async () => {
      return await getAllUnits();
    }),
    
    getById: publicProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input }) => {
        return await getUnitById(input.id);
      }),
    
    create: publicProcedure
      .input(z.object({
        name: z.string(),
        location: z.string().optional(),
        status: z.enum(['active', 'inactive', 'maintenance']).optional(),
      }))
      .mutation(async ({ input }) => {
        return await createUnit(input);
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
        return await getSchedulesByDateRange(
          new Date(input.startDate),
          new Date(input.endDate)
        );
      }),
    
    getById: publicProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input }) => {
        return await getScheduleById(input.id);
      }),
    
    create: publicProcedure
      .input(z.object({
        unitId: z.number(),
        scheduleDate: z.string(),
        technicianName: z.string().optional(),
        notes: z.string().optional(),
        status: z.enum(['scheduled', 'in_progress', 'completed', 'cancelled']).optional(),
      }))
      .mutation(async ({ input }) => {
        return await createSchedule({
          unitId: input.unitId,
          scheduleDate: new Date(input.scheduleDate),
          technicianName: input.technicianName,
          notes: input.notes,
          status: input.status,
        });
      }),
    
    update: publicProcedure
      .input(z.object({
        id: z.number(),
        unitId: z.number().optional(),
        scheduleDate: z.string().optional(),
        technicianName: z.string().optional(),
        notes: z.string().optional(),
        status: z.enum(['scheduled', 'in_progress', 'completed', 'cancelled']).optional(),
      }))
      .mutation(async ({ input }) => {
        const { id, scheduleDate, ...rest } = input;
        const updates = {
          ...rest,
          ...(scheduleDate && { scheduleDate: new Date(scheduleDate) }),
        };
        return await updateSchedule(id, updates);
      }),
    
    delete: publicProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input }) => {
        return await deleteSchedule(input.id);
      }),
  }),

  // Load Bank Tests management
  loadBankTests: router({
    list: publicProcedure.query(async () => {
      const { data, error } = await supabase.from('loadbanktests').select('*');
      if (error) {
        console.error('[Supabase] Error fetching loadbanktests:', error);
        return [];
      }
      return data || [];
    }),
    
    getByScheduleId: publicProcedure
      .input(z.object({ scheduleId: z.number() }))
      .query(async ({ input }) => {
        const { data, error } = await supabase
          .from('loadbanktests')
          .select('*')
          .eq('scheduleid', input.scheduleId)
          .single();
        
        if (error && error.code !== 'PGRST116') {
          console.error('[Supabase] Error fetching loadbanktest:', error);
        }
        return data || null;
      }),
    
    create: publicProcedure
      .input(z.object({
        scheduleId: z.number(),
        unitId: z.number(),
        testData: z.any(),
      }))
      .mutation(async ({ input }) => {
        const { data, error } = await supabase
          .from('loadbanktests')
          .insert({
            scheduleid: input.scheduleId,
            unitid: input.unitId,
            formdata: input.testData,
            created_at: new Date().toISOString(),
          })
          .select()
          .single();
        
        if (error) {
          console.error('[Supabase] Error creating loadbanktest:', error);
          throw new Error(`Failed to save load bank test: ${error.message}`);
        }
        
        console.log('[Supabase] Load bank test created successfully:', data.id);
        return { success: true, id: data.id };
      }),
    
    update: publicProcedure
      .input(z.object({
        id: z.number(),
        testData: z.any(),
      }))
      .mutation(async ({ input }) => {
        const { error } = await supabase
          .from('loadbanktests')
          .update({
            formdata: input.testData,
            updated_at: new Date().toISOString(),
          })
          .eq('id', input.id);
        
        if (error) {
          console.error('[Supabase] Error updating loadbanktest:', error);
          throw new Error(`Failed to update load bank test: ${error.message}`);
        }
        
        console.log('[Supabase] Load bank test updated successfully:', input.id);
        return { success: true };
      }),
  }),

  // Setup Forms management
  setupForms: router({
    list: publicProcedure.query(async () => {
      const { data, error } = await supabase.from('setupforms').select('*');
      if (error) {
        console.error('[Supabase] Error fetching setupforms:', error);
        return [];
      }
      return data || [];
    }),
    
    getByScheduleId: publicProcedure
      .input(z.object({ scheduleId: z.number() }))
      .query(async ({ input }) => {
        const { data, error } = await supabase
          .from('setupforms')
          .select('*')
          .eq('scheduleid', input.scheduleId)
          .single();
        
        if (error && error.code !== 'PGRST116') {
          console.error('[Supabase] Error fetching setupform:', error);
        }
        return data || null;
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
        const { scheduleId, unitId, ...formData } = input;
        
        const { data, error } = await supabase
          .from('setupforms')
          .insert({
            scheduleid: scheduleId,
            unitid: unitId,
            formdata: formData,
            created_at: new Date().toISOString(),
          })
          .select()
          .single();
        
        if (error) {
          console.error('[Supabase] Error creating setupform:', error);
          throw new Error(`Failed to save setup form: ${error.message}`);
        }
        
        console.log('[Supabase] Setup form created successfully:', data.id);
        return { success: true, id: data.id };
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
        const { id, ...formData } = input;
        
        const { error } = await supabase
          .from('setupforms')
          .update({
            formdata: formData,
            updated_at: new Date().toISOString(),
          })
          .eq('id', id);
        
        if (error) {
          console.error('[Supabase] Error updating setupform:', error);
          throw new Error(`Failed to update setup form: ${error.message}`);
        }
        
        console.log('[Supabase] Setup form updated successfully:', id);
        return { success: true };
      }),
  }),

  // Reports management
  reports: router({
    list: publicProcedure.query(async () => {
      return await getAllReports();
    }),
    
    getById: publicProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input }) => {
        return await getReportById(input.id);
      }),
    
    getByScheduleId: publicProcedure
      .input(z.object({ scheduleId: z.number() }))
      .query(async ({ input }) => {
        return await getReportByScheduleId(input.scheduleId);
      }),
    
    create: publicProcedure
      .input(z.object({
        scheduleId: z.number(),
        testDate: z.string(),
        loadBankData: z.any().optional(),
        notes: z.string().optional(),
        status: z.enum(['draft', 'completed', 'sent']).optional(),
      }))
      .mutation(async ({ input }) => {
        return await createReport({
          scheduleId: input.scheduleId,
          testDate: new Date(input.testDate),
          loadBankData: input.loadBankData,
          notes: input.notes,
          status: input.status,
        });
      }),
    
    update: publicProcedure
      .input(z.object({
        id: z.number(),
        testDate: z.string().optional(),
        loadBankData: z.any().optional(),
        notes: z.string().optional(),
        status: z.enum(['draft', 'completed', 'sent']).optional(),
      }))
      .mutation(async ({ input }) => {
        const { id, testDate, ...rest } = input;
        const updates = {
          ...rest,
          ...(testDate && { testDate: new Date(testDate) }),
        };
        return await updateReport(id, updates);
      }),
    
    sendEmail: publicProcedure
      .input(z.object({
        reportId: z.number(),
        to: z.string().email(),
        subject: z.string(),
        message: z.string().optional(),
      }))
      .mutation(async ({ input }) => {
        const report = await getReportById(input.reportId);
        if (!report) {
          throw new Error("Report not found");
        }
        
        await sendReportEmail({
          to: input.to,
          subject: input.subject,
          message: input.message || "",
          reportData: report,
        });
        
        await updateReport(input.reportId, { status: 'sent' });
        
        return { success: true };
      }),
  }),

  // Report Uploads management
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
        fileType: z.string(),
      }))
      .mutation(async ({ input }) => {
        return await createReportUpload(input);
      }),
    
    delete: publicProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input }) => {
        return await deleteReportUpload(input.id);
      }),
  }),
});

export type AppRouter = typeof appRouter;
