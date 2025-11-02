import { int, mysqlEnum, mysqlTable, text, timestamp, varchar, boolean, decimal } from "drizzle-orm/mysql-core";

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
 * Dramas/Filmes/Livros table
 */
export const dramas = mysqlTable("dramas", {
  id: int("id").autoincrement().primaryKey(),
  title: varchar("title", { length: 255 }).notNull(),
  description: text("description"),
  thumbnail: text("thumbnail"), // URL da imagem ou base64
  // rating removido conforme solicitado
  watchCompleteLink: text("watchCompleteLink"),
  attendantLink: text("attendantLink"),
  showWatchButton: boolean("showWatchButton").default(true),
  showContactButton: boolean("showContactButton").default(true),
  status: mysqlEnum("status", ["completo", "em_andamento"]).default("completo").notNull(),
  contentType: mysqlEnum("contentType", ["serie", "filme", "ebook"]).default("serie").notNull(),
  clicks: int("clicks").default(0).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Drama = typeof dramas.$inferSelect;
export type InsertDrama = typeof dramas.$inferInsert;

/**
 * Categories table
 */
export const categories = mysqlTable("categories", {
  id: int("id").autoincrement().primaryKey(),
  name: varchar("name", { length: 100 }).notNull().unique(),
  slug: varchar("slug", { length: 100 }).notNull().unique(),
  order: int("order").default(0).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type Category = typeof categories.$inferSelect;
export type InsertCategory = typeof categories.$inferInsert;

/**
 * Drama-Category relationship (many-to-many)
 */
export const dramaCategories = mysqlTable("drama_categories", {
  id: int("id").autoincrement().primaryKey(),
  dramaId: int("dramaId").notNull(),
  categoryId: int("categoryId").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type DramaCategory = typeof dramaCategories.$inferSelect;
export type InsertDramaCategory = typeof dramaCategories.$inferInsert;
