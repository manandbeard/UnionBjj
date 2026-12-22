import { boolean, date, integer, pgTable, serial, text, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const gymEventsTable = pgTable("gym_events", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  eventDate: date("event_date", { mode: "string" }).notNull(),
  timeLabel: text("time_label").notNull(),
  subtitle: text("subtitle"),
  description: text("description"),
  category: text("category").notNull().default("community"),
  isFeatured: boolean("is_featured").notNull().default(false),
  isPublished: boolean("is_published").notNull().default(true),
  sortOrder: integer("sort_order").notNull().default(0),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .notNull()
    .defaultNow()
    .$onUpdate(() => new Date()),
});

export const insertGymEventSchema = createInsertSchema(gymEventsTable).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export type InsertGymEvent = z.infer<typeof insertGymEventSchema>;
export type GymEventRecord = typeof gymEventsTable.$inferSelect;
