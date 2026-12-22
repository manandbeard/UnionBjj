import { boolean, integer, pgTable, serial, text, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const kioskSettingsTable = pgTable("kiosk_settings", {
  id: serial("id").primaryKey(),
  gymName: text("gym_name").notNull().default("Union Jiu Jitsu"),
  tagline: text("tagline").notNull().default("Train together. Belong together."),
  announcementTitle: text("announcement_title").notNull().default("Good rounds. Good people."),
  announcementBody: text("announcement_body")
    .notNull()
    .default("All levels welcome on the mats. Please confirm schedule updates with a coach."),
  footerNotice: text("footer_notice")
    .notNull()
    .default("Sample schedule and event dates are editable from Coach Desk — confirm details with a coach."),
  slideIntervalSeconds: integer("slide_interval_seconds").notNull().default(12),
  autoRotate: boolean("auto_rotate").notNull().default(true),
  timeZone: text("time_zone").notNull().default("America/Los_Angeles"),
  hasUnpublishedChanges: boolean("has_unpublished_changes").notNull().default(false),
  publishedAt: timestamp("published_at", { withTimezone: true }),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .notNull()
    .defaultNow()
    .$onUpdate(() => new Date()),
});

export const insertKioskSettingsSchema = createInsertSchema(kioskSettingsTable).omit({
  id: true,
  updatedAt: true,
});
export type InsertKioskSettings = z.infer<typeof insertKioskSettingsSchema>;
export type KioskSettingsRecord = typeof kioskSettingsTable.$inferSelect;
