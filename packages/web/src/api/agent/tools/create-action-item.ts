import { tool } from "ai";
import z from "zod";
import { db } from "../../database";
import * as schema from "../../database/schema";

export function makeCreateActionItemTool(userId: string) {
  return tool({
    description: "Save an action item / task extracted from a meeting.",
    inputSchema: z.object({
      meetingId: z.number(),
      text: z.string(),
    }),
    async execute({ meetingId, text }) {
      const [item] = await db
        .insert(schema.actionItems)
        .values({ meetingId, userId, text })
        .returning();
      return { id: item.id, text: item.text };
    },
  });
}
