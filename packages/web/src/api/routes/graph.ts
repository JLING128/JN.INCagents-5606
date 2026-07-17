import { Hono } from "hono";
import type { Env } from "../types";
import { eq, and } from "drizzle-orm";
import { db } from "../database";
import * as schema from "../database/schema";
import { authMiddleware, requireAuth } from "../middleware/auth";
import { graphFetch } from "../lib/graph";
import { microsoftOAuthEnabled } from "../auth";

export const graph = new Hono<Env>()
  .use("*", authMiddleware)
  .get("/status", requireAuth, async (c) => {
    const user = c.get("user")!;
    const [acct] = await db
      .select()
      .from(schema.account)
      .where(and(eq(schema.account.userId, user.id), eq(schema.account.providerId, "microsoft")));
    return c.json(
      {
        oauthConfigured: microsoftOAuthEnabled,
        connected: Boolean(acct),
      },
      200
    );
  })
  // Pulls upcoming/recent Teams calendar events and creates/updates local meeting rows.
  .post("/calendar/sync", requireAuth, async (c) => {
    const user = c.get("user")!;
    try {
      const data = await graphFetch(
        user.id,
        `/me/calendarView?startDateTime=${encodeURIComponent(
          new Date(Date.now() - 7 * 86400000).toISOString()
        )}&endDateTime=${encodeURIComponent(
          new Date(Date.now() + 14 * 86400000).toISOString()
        )}&$top=50&$orderby=start/dateTime`,
        { headers: { Prefer: 'outlook.timezone="UTC"' } }
      );

      const events = (data.value || []).filter((e: any) => e.isOnlineMeeting);
      let created = 0;
      for (const e of events) {
        const [existing] = await db
          .select()
          .from(schema.meetings)
          .where(and(eq(schema.meetings.userId, user.id), eq(schema.meetings.graphEventId, e.id)));

        if (existing) continue;

        await db.insert(schema.meetings).values({
          userId: user.id,
          title: e.subject || "Teams meeting",
          source: "teams",
          startTime: new Date(e.start.dateTime + "Z"),
          endTime: new Date(e.end.dateTime + "Z"),
          attendees: JSON.stringify((e.attendees || []).map((a: any) => a.emailAddress?.name || a.emailAddress?.address)),
          graphEventId: e.id,
          graphOnlineMeetingId: e.onlineMeeting?.joinUrl || null,
          status: "pending",
        });
        created++;
      }

      return c.json({ synced: events.length, created }, 200);
    } catch (err: any) {
      if (err.message === "MICROSOFT_NOT_CONNECTED") {
        return c.json({ message: "Microsoft account not connected" }, 400);
      }
      return c.json({ message: err.message }, 500);
    }
  })
  // Pulls the transcript for a meeting that has ended, via Graph's online meeting transcripts API.
  .post("/meetings/:id/sync-transcript", requireAuth, async (c) => {
    const user = c.get("user")!;
    const id = Number(c.req.param("id"));
    const [meeting] = await db
      .select()
      .from(schema.meetings)
      .where(and(eq(schema.meetings.id, id), eq(schema.meetings.userId, user.id)));
    if (!meeting) return c.json({ message: "Not found" }, 404);
    if (!meeting.graphEventId) return c.json({ message: "Not a synced Teams meeting" }, 400);

    try {
      // Resolve the online meeting by the join URL / event to get its Graph online meeting id.
      let onlineMeetingId = meeting.graphOnlineMeetingId;
      if (onlineMeetingId && onlineMeetingId.startsWith("http")) {
        const lookup = await graphFetch(
          user.id,
          `/me/onlineMeetings?$filter=JoinWebUrl eq '${encodeURIComponent(onlineMeetingId)}'`
        );
        onlineMeetingId = lookup?.value?.[0]?.id || null;
      }
      if (!onlineMeetingId) return c.json({ message: "Online meeting not found yet — try again after the meeting ends" }, 400);

      const transcripts = await graphFetch(user.id, `/me/onlineMeetings/${onlineMeetingId}/transcripts`);
      const latest = transcripts?.value?.[0];
      if (!latest) return c.json({ message: "No transcript available yet" }, 404);

      const content = await graphFetch(
        user.id,
        `/me/onlineMeetings/${onlineMeetingId}/transcripts/${latest.id}/content?$format=text/vtt`
      );

      const text = typeof content === "string" ? content : JSON.stringify(content);

      const [updated] = await db
        .update(schema.meetings)
        .set({ transcript: text, status: "processing", graphOnlineMeetingId: onlineMeetingId, updatedAt: new Date() })
        .where(eq(schema.meetings.id, id))
        .returning();

      return c.json({ meeting: updated }, 200);
    } catch (err: any) {
      if (err.message === "MICROSOFT_NOT_CONNECTED") {
        return c.json({ message: "Microsoft account not connected" }, 400);
      }
      return c.json({ message: err.message }, 500);
    }
  });
