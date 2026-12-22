import { eq } from "drizzle-orm";
import {
  db,
  gymClassesTable,
  gymEventsTable,
  kioskPhotosTable,
  kioskSettingsTable,
  socialImportsTable,
} from "@workspace/db";
import { logger } from "./logger";

const GYM_TIME_ZONE = "America/Los_Angeles";

function getIsoDateOffset(daysFromNow: number): string {
  const now = new Date();
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: GYM_TIME_ZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(now);
  const get = (type: string) =>
    Number(parts.find((p) => p.type === type)?.value ?? "1");
  const base = new Date(Date.UTC(get("year"), get("month") - 1, get("day")));
  base.setUTCDate(base.getUTCDate() + daysFromNow);
  const y = base.getUTCFullYear();
  const m = String(base.getUTCMonth() + 1).padStart(2, "0");
  const d = String(base.getUTCDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

let seedPromise: Promise<void> | null = null;

export async function ensureKioskSeeded(): Promise<void> {
  if (!seedPromise) {
    seedPromise = runSeed().catch((err) => {
      seedPromise = null;
      throw err;
    });
  }
  return seedPromise;
}

async function runSeed(): Promise<void> {
  const existingSettings = await db.select().from(kioskSettingsTable).limit(1);
  if (existingSettings.length > 0) {
    return;
  }

  logger.info("Seeding initial Union Jiu Jitsu kiosk data");

  await db.insert(kioskSettingsTable).values({
    gymName: "Union Jiu Jitsu",
    tagline: "Train together. Belong together.",
    announcementTitle: "Good rounds. Good people.",
    announcementBody:
      "All levels welcome on the mats in North Bend. Confirm special event times with a coach.",
    footerNotice:
      "Sample schedule and upcoming dates are editable from Coach Desk — confirm details with a coach.",
    slideIntervalSeconds: 12,
    autoRotate: true,
    timeZone: GYM_TIME_ZONE,
    hasUnpublishedChanges: false,
    publishedAt: new Date(),
  });

  const existingClasses = await db.select().from(gymClassesTable).limit(1);
  if (existingClasses.length === 0) {
    await db.insert(gymClassesTable).values([
      {
        dayOfWeek: 1,
        startTime: "6:00 AM",
        endTime: "7:00 AM",
        name: "Early Birds",
        level: "All levels",
        program: "gi",
        instructor: "Coach Staff",
        notes: "Illustrative schedule — update in Coach Desk",
        isActive: true,
        sortOrder: 1,
      },
      {
        dayOfWeek: 1,
        startTime: "12:00 PM",
        endTime: "1:00 PM",
        name: "Lunch Jiu Jitsu",
        level: "No gi",
        program: "nogi",
        instructor: "Coach Staff",
        notes: "Fast-paced noon rounds",
        isActive: true,
        sortOrder: 2,
      },
      {
        dayOfWeek: 1,
        startTime: "5:30 PM",
        endTime: "6:20 PM",
        name: "Kids & Families",
        level: "Ages 5–12",
        program: "kids",
        instructor: "Coach Staff",
        notes: "Gi required",
        isActive: true,
        sortOrder: 3,
      },
      {
        dayOfWeek: 1,
        startTime: "6:30 PM",
        endTime: "7:45 PM",
        name: "Fundamentals",
        level: "All levels",
        program: "fundamentals",
        instructor: "Coach Staff",
        notes: "Core positions & live drilling",
        isActive: true,
        sortOrder: 4,
      },
      {
        dayOfWeek: 2,
        startTime: "6:00 AM",
        endTime: "7:00 AM",
        name: "Early Birds No-Gi",
        level: "All levels",
        program: "nogi",
        instructor: "Coach Staff",
        notes: null,
        isActive: true,
        sortOrder: 1,
      },
      {
        dayOfWeek: 2,
        startTime: "5:30 PM",
        endTime: "6:20 PM",
        name: "Kids Jiu Jitsu",
        level: "Ages 5–12",
        program: "kids",
        instructor: "Coach Staff",
        notes: null,
        isActive: true,
        sortOrder: 2,
      },
      {
        dayOfWeek: 2,
        startTime: "6:30 PM",
        endTime: "7:45 PM",
        name: "All-Levels Gi",
        level: "Gi · All levels",
        program: "gi",
        instructor: "Coach Staff",
        notes: null,
        isActive: true,
        sortOrder: 3,
      },
      {
        dayOfWeek: 3,
        startTime: "6:00 AM",
        endTime: "7:00 AM",
        name: "Early Birds",
        level: "All levels",
        program: "gi",
        instructor: "Coach Staff",
        notes: null,
        isActive: true,
        sortOrder: 1,
      },
      {
        dayOfWeek: 3,
        startTime: "12:00 PM",
        endTime: "1:00 PM",
        name: "Lunch Jiu Jitsu",
        level: "No gi",
        program: "nogi",
        instructor: "Coach Staff",
        notes: null,
        isActive: true,
        sortOrder: 2,
      },
      {
        dayOfWeek: 3,
        startTime: "6:30 PM",
        endTime: "7:45 PM",
        name: "Fundamentals",
        level: "All levels",
        program: "fundamentals",
        instructor: "Coach Staff",
        notes: null,
        isActive: true,
        sortOrder: 3,
      },
      {
        dayOfWeek: 4,
        startTime: "5:30 PM",
        endTime: "6:20 PM",
        name: "Kids & Families",
        level: "Ages 5–12",
        program: "kids",
        instructor: "Coach Staff",
        notes: null,
        isActive: true,
        sortOrder: 1,
      },
      {
        dayOfWeek: 4,
        startTime: "6:30 PM",
        endTime: "7:45 PM",
        name: "No-Gi Takedowns & Sparring",
        level: "All levels",
        program: "nogi",
        instructor: "Coach Staff",
        notes: null,
        isActive: true,
        sortOrder: 2,
      },
      {
        dayOfWeek: 5,
        startTime: "12:00 PM",
        endTime: "1:00 PM",
        name: "Friday Noon Roll",
        level: "All levels",
        program: "open-mat",
        instructor: "Coach Staff",
        notes: null,
        isActive: true,
        sortOrder: 1,
      },
      {
        dayOfWeek: 6,
        startTime: "10:00 AM",
        endTime: "11:30 AM",
        name: "Saturday Open Mat",
        level: "All levels · Visitors welcome",
        program: "open-mat",
        instructor: "Coach Staff",
        notes: "Bring a friend and stay for coffee",
        isActive: true,
        sortOrder: 1,
      },
    ]);
  }

  const existingEvents = await db.select().from(gymEventsTable).limit(1);
  if (existingEvents.length === 0) {
    await db.insert(gymEventsTable).values([
      {
        title: "Open Mat + Coffee",
        eventDate: getIsoDateOffset(4),
        timeLabel: "Saturday · 10:00 AM",
        subtitle: "Bring a friend. Stay for a round.",
        description: "Illustrative community event — update details from Coach Desk.",
        category: "open-mat",
        isFeatured: true,
        isPublished: true,
        sortOrder: 1,
      },
      {
        title: "Bring-a-Friend Night",
        eventDate: getIsoDateOffset(8),
        timeLabel: "6:30 PM · Intro class",
        subtitle: "First class free for local guests",
        description: "Illustrative date — confirm details with a coach.",
        category: "community",
        isFeatured: false,
        isPublished: true,
        sortOrder: 2,
      },
      {
        title: "Belt & Stripe Promotion",
        eventDate: getIsoDateOffset(14),
        timeLabel: "12:00 PM · After open mat",
        subtitle: "Academy celebration & group photo",
        description: "Illustrative date — confirm details with a coach.",
        category: "belt-promotion",
        isFeatured: false,
        isPublished: true,
        sortOrder: 3,
      },
    ]);
  }

  const existingPhotos = await db.select().from(kioskPhotosTable).limit(1);
  if (existingPhotos.length === 0) {
    await db.insert(kioskPhotosTable).values([
      {
        title: "Good rounds. Good people.",
        caption: "Union Jiu Jitsu members training together on the mats in North Bend.",
        imageUrl: "/images/union-community.jpg",
        objectPath: null,
        source: "gym-archive",
        sourceUrl: "https://unionjiujitsu.com/",
        isActive: true,
        sortOrder: 1,
      },
    ]);
  }

  const existingSocial = await db.select().from(socialImportsTable).limit(1);
  if (existingSocial.length === 0) {
    await db.insert(socialImportsTable).values([
      {
        platform: "instagram",
        authorHandle: "@unionjiujitsu",
        title: "Saturday Open Mat Recap",
        caption: "Great energy on the mats this morning — thank you to everyone who rolled and stayed for coffee.",
        imageUrl: "/images/union-community.jpg",
        objectPath: null,
        postUrl: "https://unionjiujitsu.com/",
        suggestedEventDate: null,
        status: "pending",
        targetType: "photo",
        reviewNotes: "Sample queued post — approve to add to the photo carousel.",
      },
      {
        platform: "facebook",
        authorHandle: "Union Jiu Jitsu North Bend",
        title: "Holiday Schedule Reminder",
        caption: "Check the lobby board for updated open mat times next week. All levels welcome!",
        imageUrl: null,
        objectPath: null,
        postUrl: "https://unionjiujitsu.com/",
        suggestedEventDate: getIsoDateOffset(10),
        status: "pending",
        targetType: "announcement",
        reviewNotes: "Sample queued post — approve to update the marquee announcement.",
      },
    ]);
  }
}

export async function markUnpublishedChanges(): Promise<void> {
  await ensureKioskSeeded();
  const [settings] = await db.select().from(kioskSettingsTable).limit(1);
  if (settings && !settings.hasUnpublishedChanges) {
    await db
      .update(kioskSettingsTable)
      .set({ hasUnpublishedChanges: true })
      .where(eq(kioskSettingsTable.id, settings.id));
  }
}
