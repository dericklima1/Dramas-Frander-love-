import { eq, inArray, sql } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import { InsertUser, users, dramas, categories, dramaCategories, InsertDrama, InsertCategory, InsertDramaCategory } from "../drizzle/schema";
import { ENV } from './_core/env';

let _db: ReturnType<typeof drizzle> | null = null;

export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) {
    throw new Error("User openId is required for upsert");
  }

  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot upsert user: database not available");
    return;
  }

  try {
    const values: InsertUser = {
      openId: user.openId,
    };
    const updateSet: Record<string, unknown> = {};

    const textFields = ["name", "email", "loginMethod"] as const;
    type TextField = (typeof textFields)[number];

    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };

    textFields.forEach(assignNullable);

    if (user.lastSignedIn !== undefined) {
      values.lastSignedIn = user.lastSignedIn;
      updateSet.lastSignedIn = user.lastSignedIn;
    }
    if (user.role !== undefined) {
      values.role = user.role;
      updateSet.role = user.role;
    } else if (user.openId === ENV.ownerOpenId) {
      values.role = 'admin';
      updateSet.role = 'admin';
    }

    if (!values.lastSignedIn) {
      values.lastSignedIn = new Date();
    }

    if (Object.keys(updateSet).length === 0) {
      updateSet.lastSignedIn = new Date();
    }

    await db.insert(users).values(values).onDuplicateKeyUpdate({
      set: updateSet,
    });
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user: database not available");
    return undefined;
  }

  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);

  return result.length > 0 ? result[0] : undefined;
}

// Drama functions
export async function getAllDramas() {
  const db = await getDb();
  if (!db) return [];
  
  const result = await db.select().from(dramas);
  return result;
}

export async function getDramaById(id: number) {
  const db = await getDb();
  if (!db) return null;
  
  const result = await db.select().from(dramas).where(eq(dramas.id, id)).limit(1);
  return result.length > 0 ? result[0] : null;
}

export async function createDrama(drama: Omit<InsertDrama, 'id' | 'createdAt' | 'updatedAt'>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const [result] = await db.insert(dramas).values(drama);
  return Number(result.insertId);
}

export async function updateDrama(id: number, drama: Partial<Omit<InsertDrama, 'id' | 'createdAt' | 'updatedAt'>>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  await db.update(dramas).set(drama).where(eq(dramas.id, id));
}

export async function deleteDrama(id: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  // Delete categories first
  await db.delete(dramaCategories).where(eq(dramaCategories.dramaId, id));
  // Then delete drama
  await db.delete(dramas).where(eq(dramas.id, id));
}

export async function incrementDramaClicks(id: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  await db.update(dramas).set({ clicks: sql`${dramas.clicks} + 1` }).where(eq(dramas.id, id));
}

// Category functions
export async function getAllCategories() {
  const db = await getDb();
  if (!db) return [];
  
  const result = await db.select().from(categories);
  return result.sort((a, b) => a.order - b.order);
}

export async function createCategory(category: Omit<InsertCategory, 'id' | 'createdAt'>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const result = await db.insert(categories).values(category);
  return result;
}

// Drama-Category relationship functions
export async function getDramaCategoriesByDramaId(dramaId: number) {
  const db = await getDb();
  if (!db) return [];
  
  const result = await db
    .select({ category: categories })
    .from(dramaCategories)
    .innerJoin(categories, eq(dramaCategories.categoryId, categories.id))
    .where(eq(dramaCategories.dramaId, dramaId));
  
  return result.map(r => r.category);
}

export async function getDramasByCategory(categorySlug: string) {
  const db = await getDb();
  if (!db) return [];
  
  const result = await db
    .select({ drama: dramas })
    .from(dramaCategories)
    .innerJoin(categories, eq(dramaCategories.categoryId, categories.id))
    .innerJoin(dramas, eq(dramaCategories.dramaId, dramas.id))
    .where(eq(categories.slug, categorySlug));
  
  return result.map(r => r.drama);
}

export async function setDramaCategories(dramaId: number, categoryIds: number[]) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  // Remove existing categories
  await db.delete(dramaCategories).where(eq(dramaCategories.dramaId, dramaId));
  
  // Add new categories
  if (categoryIds.length > 0) {
    await db.insert(dramaCategories).values(
      categoryIds.map(categoryId => ({ dramaId, categoryId }))
    );
  }
}

export async function getDramasWithCategories() {
  const db = await getDb();
  if (!db) return [];
  
  const allDramas = await getAllDramas();
  const result = await Promise.all(
    allDramas.map(async (drama) => {
      const cats = await getDramaCategoriesByDramaId(drama.id);
      return {
        ...drama,
        categories: cats,
      };
    })
  );
  
  return result;
}
