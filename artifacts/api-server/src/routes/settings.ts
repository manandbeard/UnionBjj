import { eq } from "drizzle-orm";
import { Router, type IRouter } from "express";
import { db, kioskSettingsTable } from "@workspace/db";
import {
  GetKioskSettingsResponse,
  PublishKioskBoardResponse,
  UpdateKioskSettingsBody,
  UpdateKioskSettingsResponse,
} from "@workspace/api-zod";
import { ensureKioskSeeded } from "../lib/kioskSeed";
import { requireAuth } from "../middlewares/requireAuth";

const router: IRouter = Router();

router.get("/settings", async (_req, res): Promise<void> => {
  await ensureKioskSeeded();
  const [settings] = await db.select().from(kioskSettingsTable).limit(1);
  res.json(GetKioskSettingsResponse.parse(settings));
});

router.patch("/settings", requireAuth, async (req, res): Promise<void> => {
  await ensureKioskSeeded();
  const parsed = UpdateKioskSettingsBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [existing] = await db.select().from(kioskSettingsTable).limit(1);
  const [updated] = await db
    .update(kioskSettingsTable)
    .set({
      ...parsed.data,
      hasUnpublishedChanges: true,
    })
    .where(eq(kioskSettingsTable.id, existing.id))
    .returning();

  res.json(UpdateKioskSettingsResponse.parse(updated));
});

router.post(
  "/settings/publish",
  requireAuth,
  async (_req, res): Promise<void> => {
    await ensureKioskSeeded();
    const [existing] = await db.select().from(kioskSettingsTable).limit(1);
    const [updated] = await db
      .update(kioskSettingsTable)
      .set({
        hasUnpublishedChanges: false,
        publishedAt: new Date(),
      })
      .where(eq(kioskSettingsTable.id, existing.id))
      .returning();

    res.json(PublishKioskBoardResponse.parse(updated));
  },
);

export default router;
