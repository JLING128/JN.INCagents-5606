import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Link } from "wouter";
import { motion } from "motion/react";
import { Plus, RefreshCw, Video, FileText, Users, Loader2, CalendarClock } from "lucide-react";
import { AppShell } from "../components/layout/app-shell";
import { Card, CardHeader, CardTitle, CardDescription } from "../components/ui/card";
import { Badge } from "../components/ui/badge";
import { Button } from "../components/ui/button";
import { NewMeetingModal } from "../components/new-meeting-modal";
import { api } from "../lib/api";

function statusBadge(status: string) {
  if (status === "ready") return <Badge variant="teal">Ready</Badge>;
  if (status === "processing") return <Badge variant="warning">Processing</Badge>;
  return <Badge variant="muted">Pending</Badge>;
}

export default function DashboardPage() {
  const [modalOpen, setModalOpen] = useState(false);
  const queryClient = useQueryClient();

  const meetings = useQuery({
    queryKey: ["meetings"],
    queryFn: async () => (await api.meetings.$get()).json(),
  });

  const graphStatus = useQuery({
    queryKey: ["graph-status"],
    queryFn: async () => (await api.graph.status.$get()).json(),
  });

  const syncCalendar = useMutation({
    mutationFn: async () => (await api.graph.calendar.sync.$post()).json(),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["meetings"] }),
  });

  const rows = meetings.data?.meetings ?? [];

  return (
    <AppShell>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold">Your meetings</h1>
          <p className="text-sm text-muted-foreground">Everything synced from Teams, plus notes you've added.</p>
        </div>
        <div className="flex gap-2">
          {graphStatus.data?.connected && (
            <Button variant="outline" onClick={() => syncCalendar.mutate()} disabled={syncCalendar.isPending}>
              {syncCalendar.isPending ? <Loader2 className="size-4 animate-spin" /> : <RefreshCw className="size-4" />}
              Sync Teams calendar
            </Button>
          )}
          <Button onClick={() => setModalOpen(true)}>
            <Plus className="size-4" /> Add meeting
          </Button>
        </div>
      </div>

      {!graphStatus.isLoading && !graphStatus.data?.connected && (
        <Card className="mb-6 border-primary/30 bg-primary/5">
          <CardHeader className="flex-row items-center justify-between">
            <div>
              <CardTitle>Connect Microsoft 365</CardTitle>
              <CardDescription>
                Link your Teams &amp; Outlook account to auto-pull calendar events and meeting transcripts.
              </CardDescription>
            </div>
            <Link to="/settings">
              <Button variant="outline">Connect</Button>
            </Link>
          </CardHeader>
        </Card>
      )}

      {meetings.isLoading ? (
        <div className="flex h-40 items-center justify-center text-muted-foreground">
          <Loader2 className="size-5 animate-spin" />
        </div>
      ) : rows.length === 0 ? (
        <Card className="flex flex-col items-center justify-center gap-3 p-12 text-center">
          <CalendarClock className="size-8 text-muted-foreground" />
          <p className="font-medium">No meetings yet</p>
          <p className="max-w-sm text-sm text-muted-foreground">
            Add meeting notes manually or connect Microsoft 365 to sync your Teams calendar automatically.
          </p>
          <Button onClick={() => setModalOpen(true)}>
            <Plus className="size-4" /> Add your first meeting
          </Button>
        </Card>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {rows.map((m: any, i: number) => {
            const attendees: string[] = m.attendees ? JSON.parse(m.attendees) : [];
            return (
              <motion.div
                key={m.id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
              >
                <Link to={`/meetings/${m.id}`}>
                  <Card className="h-full cursor-pointer transition-shadow hover:shadow-md">
                    <CardHeader>
                      <div className="flex items-center justify-between">
                        <Badge variant={m.source === "teams" ? "default" : "muted"}>
                          {m.source === "teams" ? (
                            <>
                              <Video className="size-3" /> Teams
                            </>
                          ) : (
                            <>
                              <FileText className="size-3" /> Manual
                            </>
                          )}
                        </Badge>
                        {statusBadge(m.status)}
                      </div>
                      <CardTitle className="mt-2">{m.title}</CardTitle>
                      <CardDescription>
                        {m.startTime ? new Date(m.startTime).toLocaleString() : "No date"}
                      </CardDescription>
                      {attendees.length > 0 && (
                        <div className="mt-2 flex items-center gap-1 text-xs text-muted-foreground">
                          <Users className="size-3" /> {attendees.slice(0, 3).join(", ")}
                          {attendees.length > 3 ? ` +${attendees.length - 3}` : ""}
                        </div>
                      )}
                    </CardHeader>
                  </Card>
                </Link>
              </motion.div>
            );
          })}
        </div>
      )}

      <NewMeetingModal open={modalOpen} onClose={() => setModalOpen(false)} />
    </AppShell>
  );
}
