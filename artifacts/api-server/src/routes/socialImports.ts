import { and, desc, eq } from "drizzle-orm";
import { Router, type IRouter } from "express";
import {
  db,
  gymEventsTable,
  kioskPhotosTable,
  kioskSettingsTable,
  socialImportsTable,
} from "@workspace/db";
import {
  CreateSocialImportBody,
  CreateSocialImportResponse,
  DeleteSocialImportParams,
  ListSocialImportsQueryParams,
  ListSocialImportsResponse,
  ReviewSocialImportBody,
  ReviewSocialImportParams,
  ReviewSocialImportResponse,
} from "@workspace/api-zod";
import { ensureKioskSeeded, markUnpublishedChanges } from "../lib/kioskSeed";
import { requireAuth } from "../middlewares/requireAuth";

const router: IRouter = Router();

router.get("/social-imports", requireAuth, async (req, res): Promise<void> => {
  await ensureKioskSeeded();
  const query = ListSocialImportsQueryParams.safeParse(req.query);
  if (!query.success) {
    res.status(400).json({ error: query.error.message });
    return;
  }

  const conditions = [];
  if (query.data.status) {
    conditions.push(eq(socialImportsTable.status, query.data.status));
  }
  if (query.data.platform) {
    conditions.push(eq(socialImportsTable.platform, query.data.platform));
  }

  const rows =
    conditions.length > 0
      ? await db
          .select()
          .from(socialImportsTable)
          .where(and(...conditions))
          .orderBy(desc(socialImportsTable.createdAt), desc(socialImportsTable.id))
      : await db
          .select()
          .from(socialImportsTable)
          .orderBy(desc(socialImportsTable.createdAt), desc(socialImportsTable.id));

  res.json(ListSocialImportsResponse.parse(rows));
});

router.post("/social-imports", requireAuth, async (req, res): Promise<void> => {
  const parsed = CreateSocialImportBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [created] = await db
    .insert(socialImportsTable)
    .values({
      platform: parsed.data.platform,
      authorHandle: parsed.data.authorHandle ?? null,
      title: parsed.data.title,
      caption: parsed.data.caption,
      imageUrl: parsed.data.imageUrl ?? null,
      objectPath: parsed.data.objectPath ?? null,
      postUrl: parsed.data.postUrl ?? null,
      suggestedEventDate: parsed.data.suggestedEventDate ?? null,
      targetType: parsed.data.targetType ?? "photo",
      status: "pending",
    })
    .returning();

  res.status(201).json(CreateSocialImportResponse.parse(created));
});

router.post(
  "/social-imports/:id/review",
  requireAuth,
  async (req, res): Promise<void> => {
    const params = ReviewSocialImportParams.safeParse(req.params);
    if (!params.success) {
      res.status(400).json({ error: params.error.message });
      return;
    }

    const parsed = ReviewSocialImportBody.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.message });
      return;
    }

    const [existing] = await db
      .select()
      .from(socialImportsTable)
      .where(eq(socialImportsTable.id, params.data.id));

    if (!existing) {
      res.status(404).json({ error: "Social import item not found" });
      return;
    }

    const finalTargetType = parsed.data.targetType ?? existing.targetType;
    const nextStatus =
      parsed.data.decision === "approve" ? "approved" : "rejected";

    const [updated] = await db
      .update(socialImportsTable)
      .set({
        status: nextStatus,
        targetType: finalTargetType,
        reviewNotes:
          parsed.data.reviewNotes !== undefined
            ? parsed.data.reviewNotes
            : existing.reviewNotes,
        reviewedAt: new Date(),
      })
      .where(eq(socialImportsTable.id, existing.id))
      .returning();

    if (nextStatus === "approved") {
      if (finalTargetType === "photo") {
        await db.insert(kioskPhotosTable).values({
          title: existing.title,
          caption: existing.caption || null,
          imageUrl: existing.imageUrl ?? "/images/union-community.jpg",
          objectPath: existing.objectPath ?? null,
          source: existing.platform === "facebook" ? "facebook" : "instagram",
          sourceUrl: existing.postUrl ?? null,
          isActive: true,
          sortOrder: 0,
        });
      } else if (finalTargetType === "event") {
        const fallbackDate = new Date().toISOString().slice(0, 10);
        await db.insert(gymEventsTable).values({
          title: existing.title,
          eventDate: existing.suggestedEventDate ?? fallbackDate,
          timeLabel: "See coach for time",
          subtitle: existing.caption.slice(0, 120) || null,
          description: existing.caption || null,
          category: "community",
          isFeatured: false,
          isPublished: true,
          sortOrder: 10,
        });
      } else if (finalTargetType === "announcement") {
        const [settings] = await db.select().from(kioskSettingsTable).limit(1);
        if (settings) {
          await db
            .update(kioskSettingsTable)
            .set({
              announcementTitle: existing.title,
              announcementBody: existing.caption,
              hasUnpublishedChanges: true,
            })
            .where(eq(kioskSettingsTable.id, settings.id));
        }
      }
      await markUnpublishedChanges();
    }

    res.json(ReviewSocialImportResponse.parse(updated));
  },
);

router.delete(
  "/social-imports/:id",
  requireAuth,
  async (req, res): Promise<void> => {
    const params = DeleteSocialImportParams.safeParse(req.params);
    if (!params.success) {
      res.status(400).json({ error: params.error.message });
      return;
    }

    const [deleted] = await db
      .delete(socialImportsTable)
      .where(eq(socialImportsTable.id, params.data.id))
      .returning();

    if (!deleted) {
      res.status(404).json({ error: "Social import item not found" });
      return;
    }

    res.sendStatus(204);
  },
);

export default router;
