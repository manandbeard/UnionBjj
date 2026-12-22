import { date, pgTable, serial, text, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const socialImportsTable = pgTable("social_imports", {
  id: serial("id").primaryKey(),
  platform: text("platform").notNull(),
  authorHandle: text("author_handle"),
  title: text("title").notNull(),
  caption: text("caption").notNull(),
  imageUrl: text("image_url"),
  objectPath: text("object_path"),
  postUrl: text("post_url"),
  suggestedEventDate: date("suggested_event_date", { mode: "string" }),
  status: text("status").notNull().default("pending"),
  targetType: text("target_type").notNull().default("photo"),
  reviewNotes: text("review_notes"),
  reviewedAt: timestamp("reviewed_at", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertSocialImportSchema = createInsertSchema(socialImportsTable).omit({
  id: true,
  createdAt: true,
});
export type InsertSocialImport = z.infer<typeof insertSocialImportSchema>;
export type SocialImportRecord = typeof socialImportsTable.$inferSelect;
