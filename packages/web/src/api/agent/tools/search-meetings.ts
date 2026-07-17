import { tool } from "ai";
import z from "zod";
import { eq, and, like, desc } from "drizzle-orm";
import { db } from "../../database";
import * as schema from "../../database/schema";

export function makeSearchMeetingsTool(userId: string) {
  return tool({
    description:
      "Search the user's meetings by keyword (matches title or transcript text) and return matching meetings with their transcript/summary. Use this to answer questions about what was said or decided in meetings.",
    inputSchema: z.object({
      query: z.string().describe("Keyword or phrase to search for. Leave empty to get the most recent meetings."),
      limit: z.number().optional().describe("Max number of meetings to return, default 5"),
    }),
    async execute({ query, limit }) {
      const max = limit ?? 5;

      let rows = query
        ? await db
            .select()
            .from(schema.meetings)
            .where(and(eq(schema.meetings.userId, userId), like(schema.meetings.transcript, `%${query}%`)))
            .orderBy(desc(schema.meetings.startTime))
            .limit(max)
        : [];

      // Keyword substring search is brittle (exact phrasing rarely matches). If nothing hit,
      // try each individual word, then fall back to the most recent meetings so the model can
      // reason over full transcripts itself instead of coming back empty-handed.
      if (query && rows.length === 0) {
        const words = query.split(/\s+/).filter((w) => w.length > 3);
        for (const word of words) {
          const wordRows = await db
            .select()
            .from(schema.meetings)
            .where(and(eq(schema.meetings.userId, userId), like(schema.meetings.transcript, `%${word}%`)))
            .orderBy(desc(schema.meetings.startTime))
            .limit(max);
          if (wordRows.length > 0) {
            rows = wordRows;
            break;
          }
        }
      }

      if (rows.length === 0) {
        rows = await db
          .select()
          .from(schema.meetings)
          .where(eq(schema.meetings.userId, userId))
          .orderBy(desc(schema.meetings.startTime))
          .limit(max);
      }

      return rows.map((m) => ({
        id: m.id,
        title: m.title,
        startTime: m.startTime,
        attendees: m.attendees,
        summary: m.summary,
        transcript: m.transcript?.slice(0, 6000),
      }));
    },
  });
}
