import { AppShell } from "../components/layout/app-shell";
import { ChatWindow } from "../components/chat-window";

export default function ChatPage() {
  return (
    <AppShell>
      <div className="mb-4">
        <h1 className="text-2xl font-semibold">Chat</h1>
        <p className="text-sm text-muted-foreground">Ask questions across all your meetings, or draft follow-ups.</p>
      </div>
      <div className="h-[calc(100vh-180px)] overflow-hidden rounded-xl border border-border bg-card">
        <ChatWindow className="h-full" />
      </div>
    </AppShell>
  );
}
