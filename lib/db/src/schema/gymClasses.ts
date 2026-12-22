import { boolean, integer, pgTable, serial, text, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const gymClassesTable = pgTable("gym_classes", {
  id: serial("id").primaryKey(),
  dayOfWeek: integer("day_of_week").notNull(),
  startTime: text("start_time").notNull(),
  endTime: text("end_time").notNull(),
  name: text("name").notNull(),
  level: text("level").notNull(),
  program: text("program").notNull().default("gi"),
  instructor: text("instructor"),
  notes: text("notes"),
  isActive: boolean("is_active").notNull().default(true),
  sortOrder: integer("sort_order").notNull().default(0),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .notNull()
    .defaultNow()
    .$onUpdate(() => new Date()),
});

export const insertGymClassSchema = createInsertSchema(gymClassesTable).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export type InsertGymClass = z.infer<typeof insertGymClassSchema>;
export type GymClassRecord = typeof gymClassesTable.$inferSelect;
