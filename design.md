# Meeting Copilot — Design System

## Vibe
Professional productivity tool for busy knowledge workers. Calm, focused, trustworthy — think "control room for your meetings," not a flashy consumer app.

## Typography
- Display/headings: **Poppins** (600/700)
- Body/UI: **Poppins** (400/500)
- Monospace (transcript timestamps, code-like data): **JetBrains Mono**

## Color
- Background base: `#0B0F19` (deep navy-black) for app shell / sidebar
- Surface: `#141A2A` (cards, panels)
- Surface elevated: `#1C2338`
- Primary accent: `#5B8CFF` (electric blue) — CTAs, active states, links
- Secondary accent: `#3DD9C1` (teal) — success, "live" badges, transcript highlights
- Warning/action items: `#FFB454`
- Text primary: `#F4F6FB`
- Text secondary: `#8B93A7`
- Borders/dividers: `#242B41`
- Light mode mirror (main app content area on white for readability): background `#F7F8FC`, surface `#FFFFFF`, text `#12162A`, border `#E5E8F0` — accent colors stay the same.

Use light surfaces for meeting/transcript reading areas (long text), dark for shell/nav/sidebar — reduces fatigue while keeping the "command center" feel in navigation.

## Layout
- App shell: fixed left sidebar (dark, 240px) with nav: Dashboard, Meetings, Chat, Settings.
- Main content: light surface, max-width content with generous padding (32-48px).
- Meeting detail page: two-column — transcript/summary on left (60%), AI chat + action items on right (40%, sticky).
- Chat panel: persistent floating tab (bottom-right) available from any page, expandable to full panel; also a dedicated full-page "Chat" view for deep Q&A across all meetings.
- Cards: subtle shadow, 12px radius, 1px border, no heavy rounding.

## Components
- Buttons: solid primary (`#5B8CFF` bg, white text), ghost/secondary (border only), radius 8px.
- Badges: "Live", "Processing", "Synced" pill badges using accent colors at 15% opacity backgrounds.
- Meeting card: title, time, attendee avatars (stacked), source badge (Teams icon), status badge.
- Chat bubbles: user messages right-aligned solid primary bg; AI messages left-aligned surface bg with subtle AI icon.
- Empty states: friendly icon + one-line copy + primary CTA.

## Motion
- Page load: staggered fade+slide-up for cards (Motion library), 60-80ms stagger.
- Chat: streaming text with cursor blink; new message slide-in.
- Sidebar nav: smooth active-indicator slide.

## Icons
Lucide icons throughout for consistency (already available in template).
