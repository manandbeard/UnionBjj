import { boolean, integer, pgTable, serial, text, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const kioskPhotosTable = pgTable("kiosk_photos", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  caption: text("caption"),
  imageUrl: text("image_url").notNull(),
  objectPath: text("object_path"),
  source: text("source").notNull().default("upload"),
  sourceUrl: text("source_url"),
  isActive: boolean("is_active").notNull().default(true),
  sortOrder: integer("sort_order").notNull().default(0),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertKioskPhotoSchema = createInsertSchema(kioskPhotosTable).omit({
  id: true,
  createdAt: true,
});
export type InsertKioskPhoto = z.infer<typeof insertKioskPhotoSchema>;
export type KioskPhotoRecord = typeof kioskPhotosTable.$inferSelect;
