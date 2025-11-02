import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, protectedProcedure, router } from "./_core/trpc";
import { z } from "zod";
import { TRPCError } from "@trpc/server";
import * as db from "./db";

// Admin-only procedure
const adminProcedure = protectedProcedure.use(({ ctx, next }) => {
  if (ctx.user.role !== 'admin') {
    throw new TRPCError({ code: 'FORBIDDEN', message: 'Admin access required' });
  }
  return next({ ctx });
});

export const appRouter = router({
  system: systemRouter,
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
      } as const;
    }),
  }),

  categories: router({
    list: publicProcedure.query(async () => {
      return await db.getAllCategories();
    }),
  }),

  dramas: router({
    list: publicProcedure.query(async () => {
      return await db.getDramasWithCategories();
    }),

    getById: publicProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input }) => {
        const drama = await db.getDramaById(input.id);
        if (!drama) return null;
        
        const categories = await db.getDramaCategoriesByDramaId(input.id);
        return { ...drama, categories };
      }),

    getByCategory: publicProcedure
      .input(z.object({ slug: z.string() }))
      .query(async ({ input }) => {
        const dramasInCategory = await db.getDramasByCategory(input.slug);
        const result = await Promise.all(
          dramasInCategory.map(async (drama) => {
            const categories = await db.getDramaCategoriesByDramaId(drama.id);
            return { ...drama, categories };
          })
        );
        return result;
      }),

    create: adminProcedure
      .input(z.object({
        title: z.string().min(1),
        description: z.string().optional().or(z.literal('')),
        thumbnail: z.string().optional().or(z.literal('')),
        watchCompleteLink: z.string().optional().or(z.literal('')),
        attendantLink: z.string().optional().or(z.literal('')),
        showWatchButton: z.boolean().default(true),
        showContactButton: z.boolean().default(true),
        status: z.enum(["completo", "em_andamento"]).default("completo"),
        contentType: z.enum(["serie", "filme", "ebook"]).default("serie"),
        categoryIds: z.array(z.number()).default([]),
      }))
      .mutation(async ({ input }) => {
        const { categoryIds, ...dramaData } = input;
        
        const result = await db.createDrama(dramaData);
        const dramaId = Number((result as any).insertId);
        
        if (categoryIds && categoryIds.length > 0) {
          await db.setDramaCategories(dramaId, categoryIds);
        }
        
        return { id: dramaId };
      }),

    update: adminProcedure
      .input(z.object({
        id: z.number(),
        title: z.string().min(1).optional(),
        description: z.string().optional().or(z.literal('')),
        thumbnail: z.string().optional().or(z.literal('')),
        watchCompleteLink: z.string().optional().or(z.literal('')),
        attendantLink: z.string().optional().or(z.literal('')),
        showWatchButton: z.boolean().optional(),
        showContactButton: z.boolean().optional(),
        status: z.enum(["completo", "em_andamento"]).optional(),
        contentType: z.enum(["serie", "filme", "ebook"]).optional(),
        categoryIds: z.array(z.number()).optional(),
      }))
      .mutation(async ({ input }) => {
        const { id, categoryIds, ...dramaData } = input;
        
        await db.updateDrama(id, dramaData);
        
        if (categoryIds !== undefined) {
          await db.setDramaCategories(id, categoryIds);
        }
        
        return { success: true };
      }),

    delete: adminProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input }) => {
        await db.deleteDrama(input.id);
        return { success: true };
      }),

    incrementClicks: publicProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input }) => {
        await db.incrementDramaClicks(input.id);
        return { success: true };
      }),
  }),

  upload: router({
    image: adminProcedure
      .input(z.object({
        fileName: z.string(),
        fileData: z.string(), // base64
        contentType: z.string(),
      }))
      .mutation(async ({ input }) => {
        const { storagePut } = await import('./storage');
        
        // Converter base64 para buffer
        const buffer = Buffer.from(input.fileData, 'base64');
        
        // Upload para S3
        const key = `dramas/${Date.now()}-${input.fileName}`;
        const result = await storagePut(key, buffer, input.contentType);
        
        return { url: result.url, key: result.key };
      }),
  }),
});

export type AppRouter = typeof appRouter;
