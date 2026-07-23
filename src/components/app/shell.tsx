import { Link, Outlet, useLocation } from "react-router-dom";
import {
  LayoutDashboard,
  Library,
  Wand2,
  CalendarRange,
  Layers3,
  GitBranch,
  ShieldCheck,
  BarChart3,
  Settings,
  Search,
  Bell,
  CommandIcon,
  Sparkles,
  ChevronRight,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import logoImg from "../../../vaibhav vyapaar.png";
import { usePolicyStore } from "@/lib/policy-store";

type NavItem = {
  to: string;
  label: string;
  icon: typeof LayoutDashboard;
  section: string;
  exact?: boolean;
  badge?: string;
  count?: number;
};

const nav: NavItem[] = [
  { to: "/app", label: "Dashboard", icon: LayoutDashboard, exact: true, section: "Command" },
  { to: "/app/policies", label: "Policy Library", icon: Library, section: "Command" },
  { to: "/app/designer", label: "Policy Designer", icon: Wand2, section: "Design" },
  { to: "/app/timetable", label: "Master Timetable", icon: CalendarRange, section: "Design" },
  { to: "/app/versions", label: "Version History", icon: GitBranch, section: "Governance" },
  { to: "/app/approvals", label: "Approvals", icon: ShieldCheck, section: "Governance" },
  { to: "/app/analytics", label: "Analytics", icon: BarChart3, section: "Insights" },
  { to: "/app/settings", label: "Settings", icon: Settings, section: "Insights" },
];

function Logo() {
  return (
    <Link to="/app" className="flex w-full items-center justify-center">
      <div className="flex h-11 w-full items-center justify-center overflow-hidden rounded-lg bg-white px-0 shadow-sm border border-white/20 transition hover:bg-white/95">
        <img src={logoImg} alt="Vaibhav Vyapaar" className="h-full w-full object-contain scale-[1.35]" />
      </div>
    </Link>
  );
}

export function AppShell() {
  const { pathname } = useLocation();
  const { pendingRequests } = usePolicyStore();
  const pendingCount = pendingRequests.filter((r) => r.status === "Pending COO Review").length;

  const sections = Array.from(new Set(nav.map((n) => n.section)));

  const currentCrumb =
    nav.find((n) => (n.exact ? pathname === n.to : pathname.startsWith(n.to)))?.label ?? "Overview";

  return (
    <div className="flex min-h-screen w-full text-foreground">
      {/* Sidebar */}
      <aside className="hidden w-[260px] shrink-0 flex-col border-r border-border bg-sidebar/60 backdrop-blur-xl lg:flex">
        <div className="flex h-16 items-center justify-center border-b border-border px-4">
          <Logo />
        </div>

        <nav className="flex-1 space-y-6 overflow-y-auto px-3 py-5">
          {sections.map((section) => (
            <div key={section}>
              <div className="mb-2 px-3 text-[10px] font-semibold uppercase tracking-[0.18em] text-muted-foreground/70">
                {section}
              </div>
              <ul className="space-y-0.5">
                {nav
                  .filter((n) => n.section === section)
                  .map((item) => {
                    const active = item.exact ? pathname === item.to : pathname.startsWith(item.to);
                    const Icon = item.icon;
                    const displayCount = item.to === "/app/approvals" ? pendingCount : item.count;

                    return (
                      <li key={item.to}>
                        <Link
                          to={item.to}
                          className={cn(
                            "group relative flex items-center gap-3 rounded-lg px-3 py-2 text-[13px] font-medium transition-all",
                            active
                              ? "bg-accent/60 text-foreground shadow-[inset_0_1px_0_0_rgba(255,255,255,0.04)]"
                              : "text-muted-foreground hover:bg-accent/30 hover:text-foreground"
                          )}
                        >
                          {active && (
                            <span className="absolute left-0 top-1/2 h-5 w-[2px] -translate-y-1/2 rounded-full bg-primary shadow-[0_0_10px_var(--color-primary)]" />
                          )}
                          <Icon className={cn("h-4 w-4", active ? "text-primary" : "")} />
                          <span className="flex-1">{item.label}</span>
                          {"badge" in item && item.badge && (
                            <Badge
                              variant="outline"
                              className="h-4 border-primary/40 bg-primary/10 px-1.5 text-[9px] font-semibold uppercase tracking-wider text-primary"
                            >
                              {item.badge}
                            </Badge>
                          )}
                          {displayCount !== undefined && displayCount > 0 && (
                            <span className="grid h-4 min-w-4 place-items-center rounded-full bg-primary px-1 text-[10px] font-semibold text-primary-foreground">
                              {displayCount}
                            </span>
                          )}
                        </Link>
                      </li>
                    );
                  })}
              </ul>
            </div>
          ))}
        </nav>

        <div className="border-t border-border p-3">
          <div className="flex items-center gap-3 rounded-lg p-2">
            <Avatar className="h-9 w-9 border border-border">
              <AvatarFallback className="bg-gradient-to-br from-primary/30 to-info/20 text-[11px] font-semibold">
                AK
              </AvatarFallback>
            </Avatar>
            <div className="min-w-0 flex-1">
              <div className="truncate text-[13px] font-semibold">Satya Reddy</div>
              <div className="truncate text-[11px] text-muted-foreground">Chief Collection Officer</div>
            </div>
            <ChevronRight className="h-4 w-4 text-muted-foreground" />
          </div>
        </div>
      </aside>

      {/* Main */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Topbar */}
        <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b border-border bg-background/70 px-4 backdrop-blur-xl md:px-8">
          <div className="hidden items-center gap-2 text-[12px] text-muted-foreground lg:flex">
            <span>Workspace</span>
            <ChevronRight className="h-3 w-3" />
            <span className="text-foreground">{currentCrumb}</span>
          </div>

          <div className="flex flex-1 items-center justify-end gap-2">
            <div className="hidden max-w-md flex-1 items-center gap-2 rounded-lg border border-border bg-surface-2/60 px-3 py-1.5 text-[12px] text-muted-foreground md:flex">
              <Search className="h-3.5 w-3.5" />
              <span className="flex-1">Search policies, rules, strategies…</span>
              <kbd className="flex items-center gap-1 rounded border border-border bg-background/60 px-1.5 py-0.5 font-mono text-[10px]">
                <CommandIcon className="h-2.5 w-2.5" /> K
              </kbd>
            </div>

            <button className="grid h-9 w-9 place-items-center rounded-lg border border-border bg-surface-2/60 text-muted-foreground transition hover:text-foreground">
              <Bell className="h-4 w-4" />
            </button>
          </div>
        </header>

        <main className="min-w-0 flex-1">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
