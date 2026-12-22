import { asc, eq } from "drizzle-orm";
import { Router, type IRouter } from "express";
import { db, gymEventsTable } from "@workspace/db";
import {
  CreateGymEventBody,
  CreateGymEventResponse,
  DeleteGymEventParams,
  ListGymEventsResponse,
  UpdateGymEventBody,
  UpdateGymEventParams,
  UpdateGymEventResponse,
} from "@workspace/api-zod";
import { ensureKioskSeeded, markUnpublishedChanges } from "../lib/kioskSeed";
import { requireAuth } from "../middlewares/requireAuth";

const router: IRouter = Router();

router.get("/events", async (_req, res): Promise<void> => {
  await ensureKioskSeeded();
  const rows = await db
    .select()
    .from(gymEventsTable)
    .orderBy(
      asc(gymEventsTable.sortOrder),
      asc(gymEventsTable.eventDate),
      asc(gymEventsTable.id),
    );
  res.json(ListGymEventsResponse.parse(rows));
});

router.post("/events", requireAuth, async (req, res): Promise<void> => {
  const parsed = CreateGymEventBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  if (parsed.data.isFeatured) {
    await db.update(gymEventsTable).set({ isFeatured: false });
  }

  const [created] = await db
    .insert(gymEventsTable)
    .values({
      ...parsed.data,
      subtitle: parsed.data.subtitle ?? null,
      description: parsed.data.description ?? null,
      isFeatured: parsed.data.isFeatured ?? false,
      isPublished: parsed.data.isPublished ?? true,
      sortOrder: parsed.data.sortOrder ?? 0,
    })
    .returning();

  await markUnpublishedChanges();
  res.status(201).json(CreateGymEventResponse.parse(created));
});

router.patch("/events/:id", requireAuth, async (req, res): Promise<void> => {
  const params = UpdateGymEventParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const parsed = UpdateGymEventBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  if (parsed.data.isFeatured) {
    await db.update(gymEventsTable).set({ isFeatured: false });
  }

  const [updated] = await db
    .update(gymEventsTable)
    .set(parsed.data)
    .where(eq(gymEventsTable.id, params.data.id))
    .returning();

  if (!updated) {
    res.status(404).json({ error: "Event not found" });
    return;
  }

  await markUnpublishedChanges();
  res.json(UpdateGymEventResponse.parse(updated));
});

router.delete("/events/:id", requireAuth, async (req, res): Promise<void> => {
  const params = DeleteGymEventParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [deleted] = await db
    .delete(gymEventsTable)
    .where(eq(gymEventsTable.id, params.data.id))
    .returning();

  if (!deleted) {
    res.status(404).json({ error: "Event not found" });
    return;
  }

  await markUnpublishedChanges();
  res.sendStatus(204);
});

export default router;
