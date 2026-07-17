import { Hono } from "hono";
import type { Env } from "../types";
import { eq, and, desc } from "drizzle-orm";
import { db } from "../database";
import * as schema from "../database/schema";
import { authMiddleware, requireAuth } from "../middleware/auth";
import { graphFetch } from "../lib/graph";

export const followUps = new Hono<Env>()
  .use("*", authMiddleware)
  .get("/", requireAuth, async (c) => {
    const user = c.get("user")!;
    const rows = await db
      .select()
      .from(schema.followUpEmails)
      .where(eq(schema.followUpEmails.userId, user.id))
      .orderBy(desc(schema.followUpEmails.createdAt));
    return c.json({ followUps: rows }, 200);
  })
  .post("/", requireAuth, async (c) => {
    const user = c.get("user")!;
    const body = await c.req.json();
    const [draft] = await db
      .insert(schema.followUpEmails)
      .values({
        meetingId: body.meetingId,
        userId: user.id,
        toRecipients: JSON.stringify(body.toRecipients || []),
        subject: body.subject,
        body: body.body,
        status: "draft",
      })
      .returning();
    return c.json({ followUp: draft }, 201);
  })
  .patch("/:id", requireAuth, async (c) => {
    const user = c.get("user")!;
    const id = Number(c.req.param("id"));
    const body = await c.req.json();
    const [updated] = await db
      .update(schema.followUpEmails)
      .set({
        toRecipients: body.toRecipients ? JSON.stringify(body.toRecipients) : undefined,
        subject: body.subject,
        body: body.body,
      })
      .where(and(eq(schema.followUpEmails.id, id), eq(schema.followUpEmails.userId, user.id)))
      .returning();
    return c.json({ followUp: updated }, 200);
  })
  // Sends the follow-up via the user's own connected Outlook/Microsoft 365 mailbox (Graph sendMail),
  // so recipients see it coming from the real organizer, not a generic no-reply address.
  .post("/:id/send", requireAuth, async (c) => {
    const user = c.get("user")!;
    const id = Number(c.req.param("id"));
    const [draft] = await db
      .select()
      .from(schema.followUpEmails)
      .where(and(eq(schema.followUpEmails.id, id), eq(schema.followUpEmails.userId, user.id)));
    if (!draft) return c.json({ message: "Not found" }, 404);

    const recipients: string[] = JSON.parse(draft.toRecipients || "[]");
    if (recipients.length === 0) return c.json({ message: "Add at least one recipient" }, 400);

    try {
      await graphFetch(user.id, "/me/sendMail", {
        method: "POST",
        body: JSON.stringify({
          message: {
            subject: draft.subject,
            body: { contentType: "HTML", content: draft.body.replace(/\n/g, "<br/>") },
            toRecipients: recipients.map((email) => ({ emailAddress: { address: email } })),
          },
          saveToSentItems: true,
        }),
      });

      const [updated] = await db
        .update(schema.followUpEmails)
        .set({ status: "sent", sentAt: new Date() })
        .where(eq(schema.followUpEmails.id, id))
        .returning();

      return c.json({ followUp: updated }, 200);
    } catch (err: any) {
      if (err.message === "MICROSOFT_NOT_CONNECTED") {
        return c.json({ message: "Connect your Microsoft account in Settings to send email from Outlook." }, 400);
      }
      return c.json({ message: err.message }, 500);
    }
  })
  .delete("/:id", requireAuth, async (c) => {
    const user = c.get("user")!;
    const id = Number(c.req.param("id"));
    await db.delete(schema.followUpEmails).where(and(eq(schema.followUpEmails.id, id), eq(schema.followUpEmails.userId, user.id)));
    return c.json({ success: true }, 200);
  });
