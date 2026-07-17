import { Hono } from "hono";
import type { Env } from "../types";
import { eq, desc } from "drizzle-orm";
import { createAgentUIStreamResponse } from "ai";
import { db } from "../database";
import * as schema from "../database/schema";
import { authMiddleware, requireAuth } from "../middleware/auth";
import { createMeetingAgent } from "../agent";

export const chat = new Hono<Env>()
  .use("*", authMiddleware)
  .get("/history", requireAuth, async (c) => {
    const user = c.get("user")!;
    const rows = await db
      .select()
      .from(schema.chatMessages)
      .where(eq(schema.chatMessages.userId, user.id))
      .orderBy(desc(schema.chatMessages.createdAt))
      .limit(100);
    return c.json({ messages: rows.reverse() }, 200);
  })
  .post("/messages", requireAuth, async (c) => {
    const user = c.get("user")!;
    const { messages } = await c.req.json();

    const last = messages[messages.length - 1];
    if (last?.role === "user") {
      const text = (last.parts || []).map((p: any) => p.text || "").join(" ");
      await db.insert(schema.chatMessages).values({ userId: user.id, role: "user", content: text });
    }

    const agent = createMeetingAgent(user.id);
    return createAgentUIStreamResponse({ agent, uiMessages: messages });
  });
