# Meeting Copilot - Build Plan

## Status
- [x] schema (meetings, actionItems, followUpEmails, chatMessages) + auth-schema merged, db:push done
- [x] auth.ts (email/password + generic OAuth "microsoft" gated on AZURE_CLIENT_ID/SECRET env)
- [x] lib/graph.ts (token refresh + graphFetch helper)
- [x] agent (searchMeetings, draftFollowUpEmail, createActionItem tools) + chat route
- [x] routes: meetings, graph (calendar/sync, transcript sync), follow-ups (draft/send via Graph sendMail)
- [x] index.ts wired, backend builds clean
- [x] design.md + styles.css theme (Poppins, navy/blue/teal) + index.html fonts
- [ ] frontend: ui primitives (card/badge/input/textarea/modal)
- [ ] frontend: auth pages (sign-in/sign-up) + protected-route
- [ ] frontend: app-shell (sidebar nav)
- [ ] frontend: dashboard (meetings list, new meeting, sync calendar button)
- [ ] frontend: meeting detail (transcript, summarize, action items, follow-up draft/send)
- [ ] frontend: chat page (global, useChat)
- [ ] frontend: settings (microsoft connect status, azure setup instructions, teams manifest link, storyline widget link)
- [ ] widget.tsx (chromeless chat, no auth wall needed? -> still needs session; simplest: iframe requires signed-in session cookie, same-origin ok since embedded from same domain)
- [ ] teams manifest json + icons in public/teams-manifest
- [ ] bun run build clean
- [ ] deliver + explain Azure AD setup steps + ask_secrets for AZURE_CLIENT_ID/SECRET/TENANT_ID

## Notes
- Real-time live Teams bot capture NOT implemented (requires MS ISV compliance approval) — implemented: auto-pull transcript via Graph after meeting ends + calendar sync.
- Follow-up emails send via user's own Graph /me/sendMail (requires Microsoft connected).
- Storyline integration = embeddable widget page /widget meant for Storyline's "Web Object" trigger.
