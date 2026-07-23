import { useState } from "react";
import { Link } from "react-router-dom";
import { usePolicyStore } from "@/lib/policy-store";
import {
  ShieldCheck,
  Clock,
  MessageSquare,
  Phone,
  Smartphone,
  Bell as BellIcon,
  Mail,
  PhoneCall,
  ArrowUpRight,
  CheckCircle2,
  AlertTriangle,
  GitCommitVertical,
  Shuffle,
  Users2,
  TrendingUp,
} from "lucide-react";
import { PageHeader, Section, Panel, Stat, StatusDot } from "@/components/app/primitives";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  BarChart,
  Bar,
} from "recharts";

const dpdPolicyDistribution = [
  { t: "B-1", activeRules: 8, channelTouches: 2 },
  { t: "B0", activeRules: 12, channelTouches: 4 },
  { t: "B1", activeRules: 15, channelTouches: 5 },
  { t: "B2", activeRules: 18, channelTouches: 6 },
  { t: "B3", activeRules: 16, channelTouches: 5 },
  { t: "B1 (M1)", activeRules: 13, channelTouches: 4 },
  { t: "B2 (M1)", activeRules: 10, channelTouches: 4 },
  { t: "B3 (M1)", activeRules: 9, channelTouches: 3 },
  { t: "M2", activeRules: 8, channelTouches: 3 },
  { t: "M3", activeRules: 7, channelTouches: 3 },
  { t: "M4", activeRules: 6, channelTouches: 2 },
  { t: "M5", activeRules: 5, channelTouches: 2 },
  { t: "M6", activeRules: 4, channelTouches: 2 },
  { t: "FROSIGHT", activeRules: 6, channelTouches: 3 },
  { t: "INFROTECH", activeRules: 5, channelTouches: 2 },
];

const channelDistribution = [
  { name: "Push App", value: 24 },
  { name: "SMS", value: 22 },
  { name: "Email", value: 18 },
  { name: "OBD Call", value: 14 },
  { name: "Manual", value: 10 },
  { name: "WA Msg", value: 8 },
  { name: "WA Call", value: 4 },
];

const getChannelsForBucket = (id: string) => {
  const map: Record<string, string> = {
    bm1: "Push App + WA Msg",
    b0: "Push + SMS",
    b1: "WA Msg + Push + SMS",
    b2: "WA Msg + SMS + OBD",
    b3: "WA Msg + SMS + OBD",
    b1m1: "WA Call + OBD + SMS",
    b2m1: "WA Call + OBD + Manual",
    b3m1: "WA Call + OBD + Manual",
    m2: "Manual Call + OBD",
    m3: "Manual Call + OBD",
    m4: "Manual Call + Legal",
    m5: "Manual Call + Legal",
    m6: "Legal Notice",
    frosight: "Manual Call + Legal",
    infrotech: "Legal + Agency",
  };
  return map[id] || "Digital Channels";
};

export default function Dashboard() {
  const { buckets, pendingRequests } = usePolicyStore();
  const pendingCount = pendingRequests.filter((r) => r.status === "Pending COO Review").length;

  return (
    <div>
      <PageHeader
        eyebrow="Executive Governance · Collection Policy Engine (CPE)"
        title="Single Source of Truth for Organization Collection Policy."
        description={`Governing official communication strategies, channel priorities, and timing rules across all ${buckets.length} active collection lifecycle stages.`}
      />

      <Section>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <Stat label="Active Policy Rules" value="159" delta="+14 rules" trend="up" hint="Across 14 DPD Buckets" />
          <Stat label="Lifecycle Coverage" value="100%" delta="14/14 DPDs" trend="up" hint="From B0 to Frosight/Infrotech" />
          <Stat label="Governance Channels" value="7 Channels" delta="Active" trend="up" hint="Push, SMS, Email, OBD, Manual, WA" />
          <Stat label="Pending Approvals" value={`${pendingCount} Requests`} delta="COO Review" trend="down" hint="Awaiting executive publish" />
        </div>
      </Section>

      <Section
        title="Policy Rule Density Across Collection Lifecycle (DPD Stages)"
        right={
          <div className="flex items-center gap-2 text-[11px] text-muted-foreground">
            <StatusDot tone="info" /> Defined Policy Rules
            <StatusDot tone="destructive" /> Max Channel Touches
          </div>
        }
      >
        <Panel className="p-2 pr-4 pt-5">
          {/* Horizontal scroll — ResponsiveContainer is NOT used here intentionally.
              It reads clientWidth (visible area) so the chart never overflows.
              Instead we pass explicit px dimensions directly to AreaChart so the SVG
              genuinely overflows the scroll wrapper. */}
          <div className="chart-scroll">
            <AreaChart
              width={Math.max(1200, dpdPolicyDistribution.length * 110)}
              height={280}
              data={dpdPolicyDistribution}
              margin={{ top: 10, right: 30, left: 0, bottom: 0 }}
            >
              <defs>
                <linearGradient id="g1" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="var(--color-primary)" stopOpacity={0.5} />
                  <stop offset="100%" stopColor="var(--color-primary)" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="g2" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="var(--color-destructive)" stopOpacity={0.35} />
                  <stop offset="100%" stopColor="var(--color-destructive)" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid stroke="var(--color-border)" vertical={false} />
              <XAxis dataKey="t" interval={0} tick={{ fill: "var(--color-muted-foreground)", fontSize: 11 }} tickLine={false} axisLine={false} />
              <YAxis tick={{ fill: "var(--color-muted-foreground)", fontSize: 11 }} tickLine={false} axisLine={false} width={40} />
              <Tooltip
                contentStyle={{
                  background: "var(--color-popover)",
                  border: "1px solid var(--color-border)",
                  borderRadius: 10,
                  fontSize: 12,
                }}
              />
              <Area type="monotone" dataKey="activeRules" stroke="var(--color-primary)" strokeWidth={2} fill="url(#g1)" name="Active Policy Rules" />
              <Area type="monotone" dataKey="channelTouches" stroke="var(--color-destructive)" strokeWidth={2} fill="url(#g2)" name="Max Channel Touches" />
            </AreaChart>
          </div>
        </Panel>
      </Section>

      <div className="grid grid-cols-1 gap-0 xl:grid-cols-3 xl:items-stretch">
        <Section title="Channel Policy Weight" className="xl:col-span-1 flex flex-col h-full">
          <Panel className="p-5 flex-1 flex flex-col justify-between">
            <div className="h-[220px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={channelDistribution} layout="vertical" margin={{ left: 20, right: 20 }}>
                  <XAxis type="number" hide />
                  <YAxis dataKey="name" type="category" tick={{ fill: "var(--color-muted-foreground)", fontSize: 11 }} axisLine={false} tickLine={false} width={80} />
                  <Bar dataKey="value" radius={[0, 6, 6, 0]} fill="var(--color-primary)" />
                </BarChart>
              </ResponsiveContainer>
            </div>
            <div className="mt-4 grid grid-cols-7 gap-1 border-t border-border pt-4 text-center text-[10px] text-muted-foreground">
              {[BellIcon, MessageSquare, Mail, Phone, PhoneCall, Smartphone, PhoneCall].map((Icon, i) => (
                <div key={i} className="flex flex-col items-center gap-1">
                  <Icon className="h-3 w-3" />
                  <span className="truncate w-full">{channelDistribution[i].name}</span>
                  <span className="font-semibold text-foreground">{channelDistribution[i].value}%</span>
                </div>
              ))}
            </div>
          </Panel>
        </Section>

        <Section title="Executive Policy Approval Queue" className="xl:col-span-2 flex flex-col h-full">
          <Panel className="flex-1 flex flex-col justify-between overflow-hidden">
            {(() => {
              const pendingQueue = pendingRequests.filter((r) => r.status === "Pending COO Review");
              const resolvedQueue = pendingRequests.filter((r) => r.status !== "Pending COO Review");
              const queueToDisplay = [...pendingQueue, ...resolvedQueue].slice(0, 4);

              if (queueToDisplay.length === 0) {
                return (
                  <div className="flex h-full items-center justify-center p-8 text-center text-[13px] text-muted-foreground flex-1">
                    No requests in the queue.
                  </div>
                );
              }

              return (
                <ul className="divide-y divide-border flex-1">
                  {queueToDisplay.map((r) => {
                    const isPending = r.status === "Pending COO Review";
                    let tone: "success" | "warning" | "destructive" | "info" = "info";
                    if (r.status === "Approved & Published") {
                      tone = "success";
                    } else if (r.status === "Rejected") {
                      tone = "destructive";
                    } else if (r.type === "DELETE_BUCKET") {
                      tone = "warning";
                    }

                    const title = `${r.bucketName} · ${r.type === "DELETE_BUCKET" ? "Delete Bucket Proposal" : "Add Bucket Proposal"}`;

                    return (
                      <li key={r.id} className="flex items-center gap-4 px-5 py-4 transition hover:bg-accent/20">
                        <StatusDot tone={tone} />
                        <div className="min-w-0 flex-1">
                          <div className="truncate text-[13.5px] font-medium">{title}</div>
                          <div className="mt-0.5 text-[11.5px] text-muted-foreground">{r.proposedBy} · {r.reason}</div>
                        </div>
                        <span className="hidden rounded-full border border-border bg-surface-2/50 px-2 py-0.5 text-[10.5px] font-medium text-muted-foreground md:inline-flex">
                          {r.status === "Pending COO Review" ? "COO Review" : r.status}
                        </span>
                        <span className="w-16 text-right text-[11.5px] tabular-nums text-muted-foreground">{r.timestamp}</span>
                        <Link to="/app/approvals" className="rounded-md border border-border bg-surface-2/60 px-2.5 py-1 text-[11.5px] font-medium transition hover:bg-surface-2">
                          {isPending ? "Review" : "View"}
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              );
            })()}
          </Panel>
        </Section>
      </div>

      <div className="grid grid-cols-1 gap-0 xl:grid-cols-3 xl:items-stretch">
        <Section title="Governance Audit Trail" className="xl:col-span-1 flex flex-col h-full">
          <Panel className="p-5 flex-1 flex flex-col justify-between">
            <ol className="relative space-y-5 border-l border-border pl-5">
              {[
                { icon: CheckCircle2, tone: "success", who: "Agent 2 (CEO Office)", txt: "CEO signed off B1 (M1) WhatsApp Call & OBD primary priority rule (v4.2)", when: "2h ago" },
                { icon: AlertTriangle, tone: "warning", who: "Satya Reddy (COO)", txt: "Updated B0 pre-due push notification schedule & timing window (v4.1)", when: "3d ago" },
                { icon: GitCommitVertical, tone: "info", who: "Agent 1 (Policy Head)", txt: "Revised M2 to M6 legal notice protocol & manual call assignment (v4.0)", when: "12d ago" },
                { icon: ShieldCheck, tone: "success", who: "V. Kapoor (Risk Lead)", txt: "Centralized collection policy rulebook baseline publish (v3.9)", when: "45d ago" },
              ].map((row, i) => (
                <li key={i} className="relative">
                  <span className="absolute -left-[26px] top-0 grid h-5 w-5 place-items-center rounded-full border border-border bg-background">
                    <row.icon className={`h-3 w-3 style-color-${row.tone}`} style={{ color: `var(--color-${row.tone})` }} />
                  </span>
                  <div className="text-[13px] font-medium">{row.txt}</div>
                  <div className="mt-0.5 text-[11px] text-muted-foreground">
                    {row.who} · {row.when}
                  </div>
                </li>
              ))}
            </ol>
            <Link to="/app/versions" className="mt-5 inline-flex w-full items-center justify-center gap-1 rounded-lg border border-border bg-surface-2/50 py-2 text-[12px] font-medium text-muted-foreground transition hover:text-foreground hover:bg-surface-2">
              Full Governance Log <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </Panel>
        </Section>

        <Section title="Official DPD Lifecycle Policies" className="xl:col-span-2 flex flex-col h-full">
          <Panel className="flex-1 flex flex-col overflow-hidden">
            <style>{`
              .hide-scrollbar::-webkit-scrollbar {
                display: none;
              }
            `}</style>
            <div 
              className="overflow-y-auto flex-1 hide-scrollbar" 
              style={{ 
                scrollbarWidth: 'none', 
                msOverflowStyle: 'none',
                maxHeight: '340px' 
              }}
            >
              <ul className="divide-y divide-border">
                {[
                  { id: "pre_b1", name: "-B1", range: "1 day in prior", policyCount: 8, ch: "Push + SMS", status: "Active" },
                  { id: "b0", name: "B0", range: "Due date", policyCount: 12, ch: "Push + SMS", status: "Active" },
                  { id: "b1", name: "B1", range: "01 - 07 DPD", policyCount: 15, ch: "WA Msg + Push + SMS", status: "Active" },
                  { id: "b2", name: "B2", range: "08 - 15 DPD", policyCount: 18, ch: "WA Msg + SMS + OBD", status: "Active" },
                  { id: "b3", name: "B3", range: "16 - 30 DPD", policyCount: 16, ch: "WA Msg + SMS + OBD", status: "Active" },
                  { id: "b1m1", name: "B1 (M1)", range: "31 - 37 DPD", policyCount: 13, ch: "WA Call + OBD + SMS", status: "Active" },
                  { id: "b2m1", name: "B2 (M1)", range: "38 - 45 DPD", policyCount: 10, ch: "WA Call + OBD + Manual", status: "Active" },
                  { id: "b3m1", name: "B3 (M1)", range: "46 - 60 DPD", policyCount: 9, ch: "WA Call + OBD + Manual", status: "Active" },
                  { id: "m2", name: "M2", range: "61 - 90 DPD", policyCount: 8, ch: "Manual Call + OBD", status: "Active" },
                  { id: "m3", name: "M3", range: "91 - 120 DPD", policyCount: 7, ch: "Manual Call + OBD", status: "Active" },
                  { id: "m4", name: "M4", range: "121 - 150 DPD", policyCount: 6, ch: "Manual Call + Legal", status: "Active" },
                  { id: "m5", name: "M5", range: "151 - 180 DPD", policyCount: 5, ch: "Manual Call + Legal", status: "Active" },
                  { id: "m6", name: "M6 (INFROTECH)", range: "181 - 210 DPD", policyCount: 4, ch: "Legal Notice", status: "Active" },
                  { id: "frosight", name: "FROSIGHT", range: "210 DPD to until payment", policyCount: 6, ch: "Manual Call + Legal", status: "Active" },
                  { id: "infrotech", name: "INFROTECH", range: "210 DPD to until payment", policyCount: 5, ch: "Legal + Agency", status: "Active" },
                ].map((b) => (
                  <li key={b.id} className="grid grid-cols-[110px_1fr_160px_85px_90px] items-center gap-4 px-5 py-3 transition hover:bg-accent/20">
                    <code className="rounded bg-surface-2/70 px-1.5 py-0.5 font-mono text-[11px] text-muted-foreground w-fit">
                      {`POL-${b.id.toUpperCase()}`}
                    </code>
                    <div className="min-w-0 truncate text-[13px] font-medium">
                      {`${b.name} · ${b.range}`}
                    </div>
                    <span className="hidden text-[11.5px] text-muted-foreground md:inline">
                      {b.ch}
                    </span>
                    <span className="tabular-nums text-[12px] text-muted-foreground">
                      {`${b.policyCount} Rules`}
                    </span>
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-surface-2/50 px-2 py-0.5 text-[10.5px] font-medium w-fit">
                      <StatusDot tone="success" />
                      {b.status}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </Panel>
        </Section>
      </div>
      <div className="h-10" />
    </div>
  );
}
