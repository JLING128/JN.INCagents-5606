import { tool } from "ai";
import z from "zod";
import { eq } from "drizzle-orm";
import { db } from "../../database";
import * as schema from "../../database/schema";

export function makeDraftFollowUpEmailTool(userId: string) {
  return tool({
    description:
      "Create a draft follow-up email for a meeting (saved to the Follow-up Emails list for the user to review and send). Use meeting content to write a concise, professional recap with action items.",
    inputSchema: z.object({
      meetingId: z.number().describe("The id of the meeting this follow-up is for"),
      toRecipients: z.array(z.string()).describe("Recipient email addresses"),
      subject: z.string(),
      body: z.string().describe("Plain text or simple HTML email body"),
    }),
    async execute({ meetingId, toRecipients, subject, body }) {
      const [meeting] = await db.select().from(schema.meetings).where(eq(schema.meetings.id, meetingId));
      if (!meeting || meeting.userId !== userId) throw new Error("Meeting not found");

      const [draft] = await db
        .insert(schema.followUpEmails)
        .values({
          meetingId,
          userId,
          toRecipients: JSON.stringify(toRecipients),
          subject,
          body,
          status: "draft",
        })
        .returning();

      return { draftId: draft.id, status: "draft", message: "Draft saved. The user can review and send it from the Follow-ups panel." };
    },
  });
}
