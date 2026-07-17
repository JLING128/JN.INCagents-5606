import { Link, useLocation } from "wouter";
import {
  LayoutDashboard,
  MessageSquare,
  Settings,
  Video,
  LogOut,
  CalendarClock,
} from "lucide-react";
import { authClient } from "../../lib/auth";
import { ChatFab } from "../chat-fab";

const NAV = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/chat", label: "Chat", icon: MessageSquare },
  { href: "/settings", label: "Settings", icon: Settings },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();
  const { data: session } = authClient.useSession();

  return (
    <div className="flex min-h-screen bg-background">
      <aside className="fixed inset-y-0 left-0 hidden w-60 flex-col justify-between bg-[#0B0F19] px-4 py-6 md:flex">
        <div>
          <div className="mb-8 flex items-center gap-2 px-2">
            <div className="flex size-8 items-center justify-center rounded-lg bg-[#5B8CFF]">
              <Video className="size-4 text-white" />
            </div>
            <span className="font-semibold text-white">Meeting Copilot</span>
          </div>
          <nav className="flex flex-col gap-1">
            {NAV.map((item) => {
              const active = location === item.href;
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  to={item.href}
                  className={`flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                    active ? "bg-[#5B8CFF] text-white" : "text-[#8B93A7] hover:bg-[#1C2338] hover:text-white"
                  }`}
                >
                  <Icon className="size-4" />
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </div>
        <div className="flex flex-col gap-2 px-2">
          <div className="flex items-center gap-2 rounded-lg bg-[#1C2338] px-3 py-2">
            <div className="flex size-7 items-center justify-center rounded-full bg-[#5B8CFF]/30 text-xs font-semibold text-white">
              {session?.user?.name?.[0]?.toUpperCase() ?? "U"}
            </div>
            <div className="min-w-0">
              <p className="truncate text-xs font-medium text-white">{session?.user?.name}</p>
              <p className="truncate text-[11px] text-[#8B93A7]">{session?.user?.email}</p>
            </div>
          </div>
          <button
            onClick={() => authClient.signOut().then(() => (window.location.href = "/sign-in"))}
            className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-[#8B93A7] hover:bg-[#1C2338] hover:text-white"
          >
            <LogOut className="size-4" />
            Sign out
          </button>
        </div>
      </aside>

      <div className="flex flex-1 flex-col md:ml-60">
        <header className="flex items-center justify-between border-b border-border bg-card px-4 py-3 md:hidden">
          <div className="flex items-center gap-2">
            <CalendarClock className="size-5 text-primary" />
            <span className="font-semibold">Meeting Copilot</span>
          </div>
        </header>
        <main className="flex-1 p-4 md:p-8">{children}</main>
      </div>

      <ChatFab />
    </div>
  );
}
