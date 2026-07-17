import { ChatWindow } from "../components/chat-window";
import { authClient } from "../lib/auth";
import { Video } from "lucide-react";

/**
 * Chromeless chat widget meant to be embedded via an iframe — e.g. dropped into an
 * Articulate Storyline course using a "Web Object" trigger pointed at this URL.
 * Requires the learner to be signed in (same-origin session cookie).
 */
export default function WidgetPage() {
  const { data: session, isPending } = authClient.useSession();

  if (isPending) return null;

  if (!session) {
    return (
      <div className="flex h-screen flex-col items-center justify-center gap-3 bg-background p-6 text-center">
        <Video className="size-6 text-primary" />
        <p className="text-sm text-muted-foreground">
          Sign in to Meeting Copilot in the main app first, then reload this widget.
        </p>
        <a href="/sign-in" target="_blank" rel="noreferrer" className="text-sm font-medium text-primary underline">
          Open sign-in
        </a>
      </div>
    );
  }

  return (
    <div className="flex h-screen flex-col bg-background">
      <ChatWindow className="h-full" />
    </div>
  );
}
