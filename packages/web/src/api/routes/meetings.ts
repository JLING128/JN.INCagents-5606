import { Hono } from "hono";
import type { Env } from "../types";
import { eq, and, desc } from "drizzle-orm";
import { db } from "../database";
import * as schema from "../database/schema";
import { authMiddleware, requireAuth } from "../middleware/auth";
import { generateText } from "ai";
import { gateway } from "../agent/gateway";
import dedent from "dedent";

export const meetings = new Hono<Env>()
  .use("*", authMiddleware)
  .get("/", requireAuth, async (c) => {
    const user = c.get("user")!;
    const rows = await db
      .select()
      .from(schema.meetings)
      .where(eq(schema.meetings.userId, user.id))
      .orderBy(desc(schema.meetings.startTime));
    return c.json({ meetings: rows }, 200);
  })
  .get("/:id", requireAuth, async (c) => {
    const user = c.get("user")!;
    const id = Number(c.req.param("id"));
    const [meeting] = await db
      .select()
      .from(schema.meetings)
      .where(and(eq(schema.meetings.id, id), eq(schema.meetings.userId, user.id)));
    if (!meeting) return c.json({ message: "Not found" }, 404);

    const items = await db.select().from(schema.actionItems).where(eq(schema.actionItems.meetingId, id));
    const followUps = await db.select().from(schema.followUpEmails).where(eq(schema.followUpEmails.meetingId, id));

    return c.json({ meeting, actionItems: items, followUpEmails: followUps }, 200);
  })
  .post("/", requireAuth, async (c) => {
    const user = c.get("user")!;
    const body = await c.req.json();
    const [meeting] = await db
      .insert(schema.meetings)
      .values({
        userId: user.id,
        title: body.title || "Untitled meeting",
        source: body.source || "manual",
        startTime: body.startTime ? new Date(body.startTime) : new Date(),
        attendees: body.attendees ? JSON.stringify(body.attendees) : null,
        transcript: body.transcript || "",
        status: body.transcript ? "ready" : "pending",
      })
      .returning();
    return c.json({ meeting }, 201);
  })
  .patch("/:id", requireAuth, async (c) => {
    const user = c.get("user")!;
    const id = Number(c.req.param("id"));
    const body = await c.req.json();
    const [existing] = await db
      .select()
      .from(schema.meetings)
      .where(and(eq(schema.meetings.id, id), eq(schema.meetings.userId, user.id)));
    if (!existing) return c.json({ message: "Not found" }, 404);

    const [updated] = await db
      .update(schema.meetings)
      .set({
        title: body.title ?? existing.title,
        transcript: body.transcript ?? existing.transcript,
        status: body.status ?? existing.status,
        updatedAt: new Date(),
      })
      .where(eq(schema.meetings.id, id))
      .returning();
    return c.json({ meeting: updated }, 200);
  })
  .delete("/:id", requireAuth, async (c) => {
    const user = c.get("user")!;
    const id = Number(c.req.param("id"));
    await db.delete(schema.meetings).where(and(eq(schema.meetings.id, id), eq(schema.meetings.userId, user.id)));
    return c.json({ success: true }, 200);
  })
  .post("/:id/summarize", requireAuth, async (c) => {
    const user = c.get("user")!;
    const id = Number(c.req.param("id"));
    const [meeting] = await db
      .select()
      .from(schema.meetings)
      .where(and(eq(schema.meetings.id, id), eq(schema.meetings.userId, user.id)));
    if (!meeting) return c.json({ message: "Not found" }, 404);
    if (!meeting.transcript) return c.json({ message: "No transcript to summarize" }, 400);

    const { text } = await generateText({
      model: gateway("anthropic/claude-sonnet-4.6"),
      prompt: dedent`
        Summarize this meeting transcript into: 1) a short 2-3 sentence overview, 2) key decisions,
        3) action items (as a bullet list, each starting with a verb). Keep it tight and skimmable.

        Transcript:
        ${meeting.transcript}
      `,
    });

    const [updated] = await db
      .update(schema.meetings)
      .set({ summary: text, status: "ready", updatedAt: new Date() })
      .where(eq(schema.meetings.id, id))
      .returning();

    return c.json({ meeting: updated }, 200);
  })
  .patch("/:id/action-items/:itemId", requireAuth, async (c) => {
    const user = c.get("user")!;
    const itemId = Number(c.req.param("itemId"));
    const body = await c.req.json();
    const [updated] = await db
      .update(schema.actionItems)
      .set({ done: body.done })
      .where(and(eq(schema.actionItems.id, itemId), eq(schema.actionItems.userId, user.id)))
      .returning();
    return c.json({ actionItem: updated }, 200);
  });
