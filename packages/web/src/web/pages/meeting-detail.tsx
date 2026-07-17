import { useState } from "react";
import { useParams, Link } from "wouter";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  ArrowLeft,
  Sparkles,
  Loader2,
  CheckCircle2,
  Circle,
  Mail,
  Send,
  RefreshCw,
  Plus,
} from "lucide-react";
import Markdown from "react-markdown";
import { AppShell } from "../components/layout/app-shell";
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/card";
import { Badge } from "../components/ui/badge";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Textarea } from "../components/ui/textarea";
import { api } from "../lib/api";

export default function MeetingDetailPage() {
  const { id } = useParams<{ id: string }>();
  const queryClient = useQueryClient();
  const [emailOpen, setEmailOpen] = useState(false);
  const [to, setTo] = useState("");
  const [subject, setSubject] = useState("");
  const [body, setBody] = useState("");

  const detail = useQuery({
    queryKey: ["meeting", id],
    queryFn: async () => (await api.meetings[":id"].$get({ param: { id } })).json(),
  });

  const summarize = useMutation({
    mutationFn: async () => (await api.meetings[":id"].summarize.$post({ param: { id } })).json(),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["meeting", id] }),
  });

  const syncTranscript = useMutation({
    mutationFn: async () => (await api.graph.meetings[":id"]["sync-transcript"].$post({ param: { id } })).json(),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["meeting", id] }),
  });

  const toggleItem = useMutation({
    mutationFn: async ({ itemId, done }: { itemId: number; done: boolean }) =>
      (await api.meetings[":id"]["action-items"][":itemId"].$patch({ param: { id, itemId: String(itemId) }, json: { done } })).json(),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["meeting", id] }),
  });

  const createDraft = useMutation({
    mutationFn: async () =>
      (
        await api["follow-ups"].$post({
          json: { meetingId: Number(id), toRecipients: to.split(",").map((s) => s.trim()).filter(Boolean), subject, body },
        })
      ).json(),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["meeting", id] });
      setEmailOpen(false);
      setTo("");
      setSubject("");
      setBody("");
    },
  });

  const sendDraft = useMutation({
    mutationFn: async (draftId: number) =>
      (await api["follow-ups"][":id"].send.$post({ param: { id: String(draftId) } })).json(),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["meeting", id] }),
  });

  if (detail.isLoading) {
    return (
      <AppShell>
        <div className="flex h-40 items-center justify-center text-muted-foreground">
          <Loader2 className="size-5 animate-spin" />
        </div>
      </AppShell>
    );
  }

  const meeting = detail.data?.meeting;
  const actionItems = detail.data?.actionItems ?? [];
  const followUpEmails = detail.data?.followUpEmails ?? [];

  if (!meeting) {
    return (
      <AppShell>
        <p>Meeting not found.</p>
      </AppShell>
    );
  }

  return (
    <AppShell>
      <Link to="/dashboard" className="mb-4 inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
        <ArrowLeft className="size-4" /> Back to dashboard
      </Link>

      <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold">{meeting.title}</h1>
          <p className="text-sm text-muted-foreground">
            {meeting.startTime ? new Date(meeting.startTime).toLocaleString() : "No date"}
          </p>
        </div>
        <div className="flex gap-2">
          {meeting.source === "teams" && (
            <Button variant="outline" onClick={() => syncTranscript.mutate()} disabled={syncTranscript.isPending}>
              {syncTranscript.isPending ? <Loader2 className="size-4 animate-spin" /> : <RefreshCw className="size-4" />}
              Pull transcript
            </Button>
          )}
          <Button onClick={() => summarize.mutate()} disabled={!meeting.transcript || summarize.isPending}>
            {summarize.isPending ? <Loader2 className="size-4 animate-spin" /> : <Sparkles className="size-4" />}
            Summarize
          </Button>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        <div className="flex flex-col gap-4">
          {meeting.summary && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Sparkles className="size-4 text-primary" /> AI Summary
                </CardTitle>
              </CardHeader>
              <CardContent className="prose prose-sm dark:prose-invert max-w-none text-sm">
                <Markdown>{meeting.summary}</Markdown>
              </CardContent>
            </Card>
          )}

          <Card>
            <CardHeader>
              <CardTitle>Transcript / Notes</CardTitle>
            </CardHeader>
            <CardContent>
              {meeting.transcript ? (
                <p className="whitespace-pre-wrap font-mono text-xs leading-relaxed text-muted-foreground max-h-[500px] overflow-y-auto">
                  {meeting.transcript}
                </p>
              ) : (
                <p className="text-sm text-muted-foreground">
                  No transcript yet. {meeting.source === "teams" ? "Try 'Pull transcript' once the meeting has ended." : ""}
                </p>
              )}
            </CardContent>
          </Card>
        </div>

        <div className="flex flex-col gap-4">
          <Card>
            <CardHeader>
              <CardTitle>Action items</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-2">
              {actionItems.length === 0 && <p className="text-sm text-muted-foreground">None yet — ask the chat to extract action items.</p>}
              {actionItems.map((item: any) => (
                <button
                  key={item.id}
                  onClick={() => toggleItem.mutate({ itemId: item.id, done: !item.done })}
                  className="flex items-start gap-2 text-left text-sm"
                >
                  {item.done ? (
                    <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-secondary" />
                  ) : (
                    <Circle className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
                  )}
                  <span className={item.done ? "text-muted-foreground line-through" : ""}>{item.text}</span>
                </button>
              ))}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex-row items-center justify-between">
              <CardTitle>Follow-up emails</CardTitle>
              <Button size="sm" variant="outline" onClick={() => setEmailOpen((v) => !v)}>
                <Plus className="size-3.5" /> Draft
              </Button>
            </CardHeader>
            <CardContent className="flex flex-col gap-3">
              {emailOpen && (
                <div className="flex flex-col gap-2 rounded-lg border border-border p-3">
                  <Input placeholder="To (comma separated emails)" value={to} onChange={(e) => setTo(e.target.value)} />
                  <Input placeholder="Subject" value={subject} onChange={(e) => setSubject(e.target.value)} />
                  <Textarea placeholder="Body" value={body} onChange={(e) => setBody(e.target.value)} />
                  <Button size="sm" onClick={() => createDraft.mutate()} disabled={createDraft.isPending || !subject || !body}>
                    {createDraft.isPending && <Loader2 className="size-3.5 animate-spin" />}
                    Save draft
                  </Button>
                </div>
              )}
              {followUpEmails.length === 0 && !emailOpen && (
                <p className="text-sm text-muted-foreground">No drafts yet. Ask the chat or click "Draft".</p>
              )}
              {followUpEmails.map((f: any) => (
                <div key={f.id} className="rounded-lg border border-border p-3">
                  <div className="mb-1 flex items-center justify-between">
                    <span className="flex items-center gap-1 text-sm font-medium">
                      <Mail className="size-3.5" /> {f.subject}
                    </span>
                    <Badge variant={f.status === "sent" ? "teal" : "muted"}>{f.status}</Badge>
                  </div>
                  <p className="mb-2 line-clamp-2 text-xs text-muted-foreground">{f.body}</p>
                  {f.status === "draft" && (
                    <Button size="sm" variant="outline" onClick={() => sendDraft.mutate(f.id)} disabled={sendDraft.isPending}>
                      {sendDraft.isPending ? <Loader2 className="size-3.5 animate-spin" /> : <Send className="size-3.5" />}
                      Send via Outlook
                    </Button>
                  )}
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      </div>
    </AppShell>
  );
}
