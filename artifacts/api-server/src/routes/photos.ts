import { asc, eq } from "drizzle-orm";
import { Router, type IRouter } from "express";
import { db, kioskPhotosTable } from "@workspace/db";
import {
  CreateKioskPhotoBody,
  CreateKioskPhotoResponse,
  DeleteKioskPhotoParams,
  ListKioskPhotosResponse,
  UpdateKioskPhotoBody,
  UpdateKioskPhotoParams,
  UpdateKioskPhotoResponse,
} from "@workspace/api-zod";
import { ensureKioskSeeded, markUnpublishedChanges } from "../lib/kioskSeed";
import { requireAuth } from "../middlewares/requireAuth";

const router: IRouter = Router();

router.get("/photos", async (_req, res): Promise<void> => {
  await ensureKioskSeeded();
  const rows = await db
    .select()
    .from(kioskPhotosTable)
    .orderBy(asc(kioskPhotosTable.sortOrder), asc(kioskPhotosTable.id));
  res.json(ListKioskPhotosResponse.parse(rows));
});

router.post("/photos", requireAuth, async (req, res): Promise<void> => {
  const parsed = CreateKioskPhotoBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [created] = await db
    .insert(kioskPhotosTable)
    .values({
      ...parsed.data,
      caption: parsed.data.caption ?? null,
      objectPath: parsed.data.objectPath ?? null,
      sourceUrl: parsed.data.sourceUrl ?? null,
      isActive: parsed.data.isActive ?? true,
      sortOrder: parsed.data.sortOrder ?? 0,
    })
    .returning();

  await markUnpublishedChanges();
  res.status(201).json(CreateKioskPhotoResponse.parse(created));
});

router.patch("/photos/:id", requireAuth, async (req, res): Promise<void> => {
  const params = UpdateKioskPhotoParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const parsed = UpdateKioskPhotoBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [updated] = await db
    .update(kioskPhotosTable)
    .set(parsed.data)
    .where(eq(kioskPhotosTable.id, params.data.id))
    .returning();

  if (!updated) {
    res.status(404).json({ error: "Photo not found" });
    return;
  }

  await markUnpublishedChanges();
  res.json(UpdateKioskPhotoResponse.parse(updated));
});

router.delete("/photos/:id", requireAuth, async (req, res): Promise<void> => {
  const params = DeleteKioskPhotoParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [deleted] = await db
    .delete(kioskPhotosTable)
    .where(eq(kioskPhotosTable.id, params.data.id))
    .returning();

  if (!deleted) {
    res.status(404).json({ error: "Photo not found" });
    return;
  }

  await markUnpublishedChanges();
  res.sendStatus(204);
});

export default router;
