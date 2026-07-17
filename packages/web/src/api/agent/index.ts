import { stepCountIs, ToolLoopAgent } from "ai";
import dedent from "dedent";
import { gateway } from "./gateway";
import { makeSearchMeetingsTool } from "./tools/search-meetings";
import { makeDraftFollowUpEmailTool } from "./tools/draft-follow-up-email";
import { makeCreateActionItemTool } from "./tools/create-action-item";

export function createMeetingAgent(userId: string) {
  return new ToolLoopAgent({
    model: gateway("anthropic/claude-sonnet-4.6"),
    instructions: [
      {
        role: "system",
        content: dedent`
          You are Meeting Copilot, an AI assistant that helps a user recall and act on their
          meetings (synced from Microsoft Teams / Outlook, plus manually added notes).

          - Use the searchMeetings tool to find relevant meeting transcripts/summaries before
            answering questions about what was said or decided. Always ground answers in actual
            meeting content — do not make things up. If nothing relevant is found, say so.
          - When asked to draft a follow-up email, use the draftFollowUpEmail tool to save it
            as a draft (the user reviews and sends it themselves).
          - When asked to capture tasks/action items, use the createActionItem tool.
          - Be concise, well-organized (use short bullet points), and reference which meeting
            (title + date) information came from.
        `,
      },
    ],
    tools: {
      searchMeetings: makeSearchMeetingsTool(userId),
      draftFollowUpEmail: makeDraftFollowUpEmailTool(userId),
      createActionItem: makeCreateActionItemTool(userId),
    },
    stopWhen: [stepCountIs(10)],
  });
}
