import { asc, eq } from "drizzle-orm";
import { Router, type IRouter } from "express";
import {
  db,
  gymClassesTable,
  gymEventsTable,
  kioskPhotosTable,
  kioskSettingsTable,
  socialImportsTable,
} from "@workspace/db";
import {
  GetCoachSummaryResponse,
  GetPublicKioskFeedResponse,
} from "@workspace/api-zod";
import { ensureKioskSeeded } from "../lib/kioskSeed";
import { requireAuth } from "../middlewares/requireAuth";

const router: IRouter = Router();

router.get("/kiosk/public", async (_req, res): Promise<void> => {
  await ensureKioskSeeded();

  const [settingsRows, classes, events, photos] = await Promise.all([
    db.select().from(kioskSettingsTable).limit(1),
    db
      .select()
      .from(gymClassesTable)
      .where(eq(gymClassesTable.isActive, true))
      .orderBy(
        asc(gymClassesTable.dayOfWeek),
        asc(gymClassesTable.sortOrder),
        asc(gymClassesTable.id),
      ),
    db
      .select()
      .from(gymEventsTable)
      .where(eq(gymEventsTable.isPublished, true))
      .orderBy(
        asc(gymEventsTable.sortOrder),
        asc(gymEventsTable.eventDate),
        asc(gymEventsTable.id),
      ),
    db
      .select()
      .from(kioskPhotosTable)
      .where(eq(kioskPhotosTable.isActive, true))
      .orderBy(asc(kioskPhotosTable.sortOrder), asc(kioskPhotosTable.id)),
  ]);

  const settings = settingsRows[0];

  res.json(
    GetPublicKioskFeedResponse.parse({
      settings,
      classes,
      events,
      photos,
      serverTime: new Date(),
    }),
  );
});

router.get("/kiosk/summary", requireAuth, async (_req, res): Promise<void> => {
  await ensureKioskSeeded();

  const [settingsRows, classes, events, photos, socialItems] = await Promise.all([
    db.select().from(kioskSettingsTable).limit(1),
    db.select().from(gymClassesTable),
    db.select().from(gymEventsTable),
    db.select().from(kioskPhotosTable),
    db.select().from(socialImportsTable),
  ]);

  const settings = settingsRows[0];

  res.json(
    GetCoachSummaryResponse.parse({
      activeClassesCount: classes.filter((c) => c.isActive).length,
      upcomingEventsCount: events.filter((e) => e.isPublished).length,
      activePhotosCount: photos.filter((p) => p.isActive).length,
      pendingSocialCount: socialItems.filter((s) => s.status === "pending").length,
      approvedSocialCount: socialItems.filter((s) => s.status === "approved").length,
      facebookConnected: false,
      instagramConnected: false,
      hasUnpublishedChanges: settings?.hasUnpublishedChanges ?? false,
      publishedAt: settings?.publishedAt ?? null,
    }),
  );
});

export default router;
