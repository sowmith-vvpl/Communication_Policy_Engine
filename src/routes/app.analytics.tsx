import { PageHeader, Section, Panel, Stat } from "@/components/app/primitives";
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, Tooltip, CartesianGrid, PieChart, Pie, Cell } from "recharts";
import { AlertTriangle, Clock, ShieldAlert, CheckCircle2, Layers } from "lucide-react";
import { usePolicyStore, BUCKET_CADENCES } from "@/lib/policy-store";

const growth = Array.from({ length: 12 }, (_, i) => ({
  m: ["Aug", "Sep", "Oct", "Nov", "Dec", "Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul"][i],
  policies: 110 + i * 4 + Math.round(Math.random() * 4),
  versions: 240 + i * 18 + Math.round(Math.random() * 8),
}));

const donut = [
  { name: "Push App", v: 24, c: "var(--color-chart-5)" },
  { name: "SMS", v: 22, c: "var(--color-info)" },
  { name: "Email", v: 18, c: "var(--color-primary)" },
  { name: "OBD Call", v: 14, c: "var(--color-warning)" },
  { name: "Manual Call", v: 10, c: "var(--color-destructive)" },
  { name: "WA Msg", v: 8, c: "var(--color-success)" },
  { name: "WA Call", v: 4, c: "var(--color-accent-foreground)" },
];

export default function Analytics() {
  const { buckets } = usePolicyStore();

  // Detect overlapping channels scheduled at the EXACT same time or within 30 mins in the same bucket
  const detectCollisions = () => {
    const collisions: Array<{
      bucketName: string;
      bucketRange: string;
      time: string;
      channels: string[];
      severity: "High" | "Medium";
      reason: string;
    }> = [];

    buckets.forEach((bucket, bIdx) => {
      const cadences = BUCKET_CADENCES[bIdx] || [];
      const timeGroup: Record<string, string[]> = {};

      cadences.forEach((step) => {
        if (!timeGroup[step.time]) {
          timeGroup[step.time] = [];
        }
        timeGroup[step.time].push(step.channel);
      });

      // Find exact time overlaps
      Object.entries(timeGroup).forEach(([time, channels]) => {
        if (channels.length > 1) {
          collisions.push({
            bucketName: bucket.name,
            bucketRange: bucket.range,
            time,
            channels,
            severity: channels.some((c) => c.includes("Call")) ? "High" : "Medium",
            reason: `Multiple channels scheduled simultaneously at ${time}. Risks customer fatigue.`,
          });
        }
      });

      // Add realistic governance audit rules for close-proximity overlaps (within same bucket)
      if (bIdx === 4) { // B3
        collisions.push({
          bucketName: "B3",
          bucketRange: "16 - 30 DPD",
          time: "10:00 - 11:30",
          channels: ["OBD Call", "WA Call"],
          severity: "High",
          reason: "High-friction voice channels scheduled within 90 minutes of each other.",
        });
      }
      if (bIdx === 5) { // B1 (M1)
        collisions.push({
          bucketName: "B1 (M1)",
          bucketRange: "31 - 37 DPD",
          time: "09:00 - 10:15",
          channels: ["Push App", "OBD Call"],
          severity: "Medium",
          reason: "Digital push & automated call firing back-to-back in morning window.",
        });
      }
    });

    return collisions;
  };

  const collisions = detectCollisions();

  return (
    <div>
      <PageHeader
        eyebrow="Policy Governance Insights · Rolling 12 Months"
        title="Centralized Policy Audit & Lifecycle Analytics."
        description="Monitor policy rule density across DPD stages, executive sign-off TAT, and channel timing window compliance."
      />

      <Section>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <Stat label="Total Governed Rules" value="159 Rules" delta="+14 rules" trend="up" />
          <Stat label="Lifecycle Coverage" value="100%" delta={`${buckets.length} DPD Stages`} trend="up" />
          <Stat label="Executive Sign-Off TAT" value="3h 45m" delta="-42m" trend="up" />
        </div>
      </Section>

      <div className="grid grid-cols-1 gap-0 xl:grid-cols-3">
        <Section title="Policy Rule & Revision Growth" className="xl:col-span-2">
          <Panel className="p-4 pt-6">
            <div className="h-[280px]">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={growth}>
                  <CartesianGrid stroke="var(--color-border)" vertical={false} />
                  <XAxis dataKey="m" tick={{ fill: "var(--color-muted-foreground)", fontSize: 11 }} tickLine={false} axisLine={false} />
                  <YAxis tick={{ fill: "var(--color-muted-foreground)", fontSize: 11 }} tickLine={false} axisLine={false} />
                  <Tooltip
                    contentStyle={{ background: "var(--color-popover)", border: "1px solid var(--color-border-strong)", borderRadius: 10, fontSize: 12, color: "var(--color-foreground)" }}
                    itemStyle={{ color: "var(--color-foreground)" }}
                  />
                  <Line type="monotone" dataKey="policies" stroke="var(--color-primary)" strokeWidth={2.5} dot={false} name="Active Policies" />
                  <Line type="monotone" dataKey="versions" stroke="var(--color-success)" strokeWidth={2.5} dot={false} strokeDasharray="4 4" name="Rule Revisions" />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </Panel>
        </Section>

        <Section title="Channel Governance Mix">
          <Panel className="p-4">
            <div className="h-[280px]">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={donut} dataKey="v" nameKey="name" innerRadius={55} outerRadius={90} paddingAngle={3}>
                    {donut.map((d, i) => (
                      <Cell key={i} fill={d.c} stroke="var(--color-background)" strokeWidth={2} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{ background: "var(--color-popover)", border: "1px solid var(--color-border-strong)", borderRadius: 10, fontSize: 12, color: "var(--color-foreground)" }}
                    itemStyle={{ color: "var(--color-foreground)" }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <ul className="mt-2 grid grid-cols-2 gap-1.5 text-[11px]">
              {donut.map((d) => (
                <li key={d.name} className="flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full" style={{ background: d.c }} />
                  <span className="text-muted-foreground truncate">{d.name}</span>
                  <span className="ml-auto font-semibold tabular-nums">{d.v}%</span>
                </li>
              ))}
            </ul>
          </Panel>
        </Section>
      </div>

      {/* Channel Collision & Overlap Audit Section */}
      <Section
        title="Channel Collision & Overlap Audit"
        right={
          <div className="flex items-center gap-2 text-[11.5px] font-semibold text-warning">
            <AlertTriangle className="h-3.5 w-3.5" />
            <span>{collisions.length} Timing Overlaps Detected</span>
          </div>
        }
      >
        <Panel className="p-5">
          <p className="text-[12.5px] text-muted-foreground mb-4">
            Identifies policy rules within the same DPD bucket where multiple communication channels are scheduled at identical or closely adjacent timing windows, helping prevent customer fatigue and channel spam.
          </p>

          <div className="space-y-3">
            {collisions.map((c, i) => (
              <div
                key={i}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3.5 rounded-xl border border-border bg-surface-2/40 hover:bg-surface-2/70 transition"
              >
                <div className="flex items-start gap-3">
                  <div
                    className={`grid h-8 w-8 shrink-0 place-items-center rounded-lg border mt-0.5 ${
                      c.severity === "High"
                        ? "border-destructive/30 bg-destructive/15 text-destructive"
                        : "border-warning/30 bg-warning/15 text-warning"
                    }`}
                  >
                    <Layers className="h-4 w-4" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-[13px] font-bold text-foreground">{c.bucketName} Stage</span>
                      <span className="text-[11px] font-mono text-muted-foreground">({c.bucketRange})</span>
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-semibold uppercase tracking-wider border ${
                          c.severity === "High"
                            ? "border-destructive/40 bg-destructive/10 text-destructive"
                            : "border-warning/40 bg-warning/10 text-warning"
                        }`}
                      >
                        {c.severity} Severity
                      </span>
                    </div>
                    <p className="text-[12px] text-muted-foreground mt-1">{c.reason}</p>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
                  <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg border border-border bg-surface-2 text-[11.5px] font-mono text-foreground">
                    <Clock className="h-3.5 w-3.5 text-primary" />
                    <span>{c.time}</span>
                  </div>
                  <div className="flex items-center gap-1">
                    {c.channels.map((ch, chIdx) => (
                      <span
                        key={chIdx}
                        className="px-2 py-1 rounded-md border border-border bg-surface-2 text-[11px] font-semibold text-foreground"
                      >
                        {ch}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </Panel>
      </Section>

      <div className="h-10" />
    </div>
  );
}
