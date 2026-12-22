import { asc, eq } from "drizzle-orm";
import { Router, type IRouter } from "express";
import { db, gymClassesTable } from "@workspace/db";
import {
  CreateGymClassBody,
  CreateGymClassResponse,
  DeleteGymClassParams,
  ListGymClassesResponse,
  UpdateGymClassBody,
  UpdateGymClassParams,
  UpdateGymClassResponse,
} from "@workspace/api-zod";
import { ensureKioskSeeded, markUnpublishedChanges } from "../lib/kioskSeed";
import { requireAuth } from "../middlewares/requireAuth";

const router: IRouter = Router();

router.get("/classes", async (_req, res): Promise<void> => {
  await ensureKioskSeeded();
  const rows = await db
    .select()
    .from(gymClassesTable)
    .orderBy(
      asc(gymClassesTable.dayOfWeek),
      asc(gymClassesTable.sortOrder),
      asc(gymClassesTable.id),
    );
  res.json(ListGymClassesResponse.parse(rows));
});

router.post("/classes", requireAuth, async (req, res): Promise<void> => {
  const parsed = CreateGymClassBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [created] = await db
    .insert(gymClassesTable)
    .values({
      ...parsed.data,
      instructor: parsed.data.instructor ?? null,
      notes: parsed.data.notes ?? null,
      isActive: parsed.data.isActive ?? true,
      sortOrder: parsed.data.sortOrder ?? 0,
    })
    .returning();

  await markUnpublishedChanges();
  res.status(201).json(CreateGymClassResponse.parse(created));
});

router.patch("/classes/:id", requireAuth, async (req, res): Promise<void> => {
  const params = UpdateGymClassParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const parsed = UpdateGymClassBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [updated] = await db
    .update(gymClassesTable)
    .set(parsed.data)
    .where(eq(gymClassesTable.id, params.data.id))
    .returning();

  if (!updated) {
    res.status(404).json({ error: "Class not found" });
    return;
  }

  await markUnpublishedChanges();
  res.json(UpdateGymClassResponse.parse(updated));
});

router.delete("/classes/:id", requireAuth, async (req, res): Promise<void> => {
  const params = DeleteGymClassParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [deleted] = await db
    .delete(gymClassesTable)
    .where(eq(gymClassesTable.id, params.data.id))
    .returning();

  if (!deleted) {
    res.status(404).json({ error: "Class not found" });
    return;
  }

  await markUnpublishedChanges();
  res.sendStatus(204);
});

export default router;
