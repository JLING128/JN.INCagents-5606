import { useQuery } from "@tanstack/react-query";
import { CheckCircle2, Copy, Download, ExternalLink, Loader2, ShieldCheck } from "lucide-react";
import { useState } from "react";
import { AppShell } from "../components/layout/app-shell";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../components/ui/card";
import { Badge } from "../components/ui/badge";
import { Button } from "../components/ui/button";
import { signInWithMicrosoft } from "../lib/auth";
import { api } from "../lib/api";

function CopyField({ value }: { value: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <div className="flex items-center gap-2 rounded-lg border border-border bg-muted px-3 py-2">
      <code className="flex-1 truncate text-xs">{value}</code>
      <button
        onClick={() => {
          navigator.clipboard.writeText(value);
          setCopied(true);
          setTimeout(() => setCopied(false), 1500);
        }}
        className="text-muted-foreground hover:text-foreground"
      >
        {copied ? <CheckCircle2 className="size-4 text-secondary" /> : <Copy className="size-4" />}
      </button>
    </div>
  );
}

export default function SettingsPage() {
  const graphStatus = useQuery({
    queryKey: ["graph-status"],
    queryFn: async () => (await api.graph.status.$get()).json(),
  });

  const widgetUrl = `${window.location.origin}/widget`;

  return (
    <AppShell>
      <div className="mb-6">
        <h1 className="text-2xl font-semibold">Settings</h1>
        <p className="text-sm text-muted-foreground">Connections and embeds.</p>
      </div>

      <div className="flex flex-col gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <ShieldCheck className="size-4 text-primary" /> Microsoft 365
            </CardTitle>
            <CardDescription>Connect Teams &amp; Outlook Calendar to auto-sync meetings and transcripts.</CardDescription>
          </CardHeader>
          <CardContent>
            {graphStatus.isLoading ? (
              <Loader2 className="size-4 animate-spin text-muted-foreground" />
            ) : !graphStatus.data?.oauthConfigured ? (
              <div className="rounded-lg border border-[#FFB454]/40 bg-[#FFB454]/10 p-4 text-sm">
                <p className="mb-2 font-medium">Azure AD app not configured yet</p>
                <p className="mb-3 text-muted-foreground">
                  To enable Microsoft sign-in and Graph access (Calendar + Teams transcripts), register a free app
                  in Azure AD and provide its credentials:
                </p>
                <ol className="mb-3 list-decimal space-y-1 pl-4 text-muted-foreground">
                  <li>Go to Azure Portal → Microsoft Entra ID → App registrations → New registration.</li>
                  <li>
                    Add redirect URI (Web):{" "}
                    <code className="rounded bg-muted px-1">{window.location.origin}/api/auth/oauth2/callback/microsoft</code>
                  </li>
                  <li>
                    Under API permissions, add Microsoft Graph delegated scopes: <code>Calendars.Read</code>,{" "}
                    <code>OnlineMeetings.Read</code>, <code>OnlineMeetingTranscript.Read.All</code> — then grant admin
                    consent.
                  </li>
                  <li>Create a client secret under Certificates &amp; secrets.</li>
                  <li>Send the agent your Client ID, Client Secret, and Tenant ID to finish setup.</li>
                </ol>
              </div>
            ) : (
              <div className="flex items-center justify-between">
                <Badge variant={graphStatus.data.connected ? "teal" : "muted"}>
                  {graphStatus.data.connected ? "Connected" : "Not connected"}
                </Badge>
                {!graphStatus.data.connected && (
                  <Button onClick={() => signInWithMicrosoft()}>Connect Microsoft account</Button>
                )}
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Microsoft Teams app</CardTitle>
            <CardDescription>Sideload Meeting Copilot as a tab inside Teams.</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-3">
            <p className="text-sm text-muted-foreground">
              Download the Teams app package, replace the placeholder URLs inside{" "}
              <code className="rounded bg-muted px-1">manifest.json</code> with your deployed app URL, re-zip, then
              upload it via Teams → Apps → Manage your apps → Upload a custom app.
            </p>
            <a href="/teams-manifest/teams-app-package.zip" download>
              <Button variant="outline">
                <Download className="size-4" /> Download Teams app package
              </Button>
            </a>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Articulate Storyline embed</CardTitle>
            <CardDescription>
              Drop this URL into a Storyline "Web Object" trigger to embed the chat assistant inside a course.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-2">
            <CopyField value={widgetUrl} />
            <a
              href="https://articulate.com/support/article/adding-a-web-object-in-storyline-360"
              target="_blank"
              rel="noreferrer"
              className="flex w-fit items-center gap-1 text-xs text-primary hover:underline"
            >
              How to add a Web Object in Storyline <ExternalLink className="size-3" />
            </a>
          </CardContent>
        </Card>
      </div>
    </AppShell>
  );
}
