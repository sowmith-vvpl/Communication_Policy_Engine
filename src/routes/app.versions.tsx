import { useState } from "react";
import { PageHeader, Section, Panel, StatusDot } from "@/components/app/primitives";
import {
  GitCommitVertical,
  GitBranch,
  RotateCcw,
  ChevronDown,
  ChevronRight,
  Bell,
  MessageSquare,
  Mail,
  Phone,
  PhoneCall,
  Smartphone,
  Plus,
  Minus,
  AlertTriangle,
  CheckCircle2,
  GitCompareArrows,
  Info,
  X,
  ArrowLeftRight,
  Equal,
} from "lucide-react";
import { usePolicyStore } from "@/lib/policy-store";
import type { PolicyVersion } from "@/lib/policy-store";

// ── Channel registry ──────────────────────────────────────────────────────────
const CHANNELS = [
  { label: "Push App",    icon: Bell,          tone: "info" },
  { label: "SMS",         icon: MessageSquare, tone: "info" },
  { label: "Email",       icon: Mail,          tone: "info" },
  { label: "OBD Call",    icon: Phone,         tone: "warning" },
  { label: "Manual Call", icon: Smartphone,    tone: "destructive" },
  { label: "WA Msg",      icon: MessageSquare, tone: "success" },
  { label: "WA Call",     icon: PhoneCall,     tone: "success" },
];

function toneClasses(tone: string) {
  if (tone === "warning")     return "bg-warning/15 border-warning/35 text-warning";
  if (tone === "destructive") return "bg-destructive/15 border-destructive/35 text-destructive";
  if (tone === "success")     return "bg-success/15 border-success/35 text-success";
  return "bg-info/15 border-info/35 text-info";
}

function getChannel(label: string) {
  return CHANNELS.find((c) => c.label === label) ?? { label, icon: Bell, tone: "info" };
}

// Parse "01 - 07 DPD" → { from: 1, to: 7 }, "-1 to -7 DPD" → { from: -7, to: -1 }, etc.
function parseDpdRange(range: string): { from: number; to: number } | null {
  // Try "N - M DPD" or "N to M DPD" formats (with optional negative numbers)
  // Use named capture groups approach: m[1] and m[2] are the two numbers (m[0] is full match)
  const captureMatch = range.match(/(-?\d+)\s*[-–to]+\s*(-?\d+)/);
  if (captureMatch) {
    const a = parseInt(captureMatch[1]);
    const b = parseInt(captureMatch[2]);
    if (isNaN(a) || isNaN(b)) return null;
    return { from: Math.min(a, b), to: Math.max(a, b) };
  }
  // Fallback: extract all numbers
  const allNums = range.match(/(-?\d+)/g)?.slice(0, 2).map(Number);
  if (!allNums || allNums.length < 2) return null;
  const [a, b] = allNums;
  if (isNaN(a) || isNaN(b)) return null;
  return { from: Math.min(a, b), to: Math.max(a, b) };
}

// ── Integrated flow preview — day-wise with per-day version history ───────────
function FlowPreview({
  cadence,
  expanded,
  onToggle,
  bucketRange,
  allVersions,   // all versions of this bucket sorted newest→oldest
}: {
  cadence: Array<{ channel: string; time: string; priority: string }>;
  expanded: boolean;
  onToggle: () => void;
  bucketRange: string;
  allVersions: Array<{ version: string; publishedBy: string; publishedAt: string; cadence: Array<{ channel: string; time: string; priority: string }> }>;
}) {
  // Track which days have their prev-version panel open
  const [prevOpenDays, setPrevOpenDays] = useState<Record<number, boolean>>({});
  const togglePrev = (day: number) =>
    setPrevOpenDays((p) => ({ ...p, [day]: !p[day] }));

  const parsed = parseDpdRange(bucketRange);
  const days: number[] = [];
  if (parsed) {
    for (let d = parsed.from; d <= parsed.to; d++) days.push(d);
  }

  // Older versions = everything except the active (first in list)
  const olderVersions = allVersions.slice(1);

  function CadencePills({ items }: { items: Array<{ channel: string; time: string; priority: string }> }) {
    if (items.length === 0) return <span className="text-[11px] text-muted-foreground italic">No channels configured</span>;
    return (
      <div className="flex flex-wrap items-center gap-1.5">
        {items.map((rem, i) => {
          const ch = getChannel(rem.channel);
          const Icon = ch.icon;
          return (
            <div key={i} className="flex items-center gap-1">
              <span className={`inline-flex items-center gap-1.5 px-2 py-1 rounded-md text-[10.5px] font-semibold border ${toneClasses(ch.tone)}`}>
                <span className="font-mono opacity-75">{rem.time}</span>
                <Icon className="h-3 w-3" />
                {rem.channel}
              </span>
              {i < items.length - 1 && (
                <span className="text-muted-foreground/35 text-[10px] font-bold">➔</span>
              )}
            </div>
          );
        })}
      </div>
    );
  }

  // When expanded: hide the FlowPreview card entirely, render only the day-wise list
  if (expanded) {
    return (
      <div className="mb-4">
        {/* Expanded header bar — just a slim toggle strip, no card */}
        <div
          onClick={onToggle}
          className="flex items-center justify-between mb-2 px-1 cursor-pointer select-none group"
        >
          <span className="text-[11px] font-bold uppercase tracking-wider text-primary flex items-center gap-2">
            Day-wise Flow List
            {days.length > 0 && (
              <span className="rounded-full bg-primary/15 border border-primary/25 px-2 py-0.5 text-[10px] font-semibold normal-case tracking-normal">
                {days.length} days
              </span>
            )}
          </span>
          <span className="text-[11px] text-muted-foreground font-medium flex items-center gap-1 group-hover:text-primary transition">
            Click to collapse ▲
          </span>
        </div>

        {/* Day-wise list */}
        {days.length === 0 ? (
          <div className="text-[12px] text-muted-foreground italic px-1">
            Cannot determine day range for this bucket.
          </div>
        ) : (
          <ul
            className="space-y-2 overflow-y-auto"
            style={{ maxHeight: "520px", scrollbarWidth: "thin" }}
          >
            {days.map((dayNum) => {
              const isPrevOpen = !!prevOpenDays[dayNum];
              return (
                <li key={dayNum} className="rounded-lg border border-border bg-surface-2/40 overflow-hidden transition hover:border-primary/25">
                  {/* Day row header */}
                  <div className="flex items-center gap-3 px-3 py-2.5">
                    {/* Day label */}
                    <span className="text-[11px] font-bold uppercase tracking-wide text-muted-foreground shrink-0 w-[54px] tabular-nums">
                      {dayNum < 0 ? `DPD ${dayNum}` : `Day ${dayNum}`}
                    </span>
                    <span className="w-px h-4 bg-border shrink-0" />

                    {/* Active version channels */}
                    <div className="flex-1 min-w-0">
                      <CadencePills items={cadence} />
                    </div>

                    {/* "Check previous versions" toggle */}
                    {olderVersions.length > 0 && (
                      <button
                        onClick={(e) => { e.stopPropagation(); togglePrev(dayNum); }}
                        className={`shrink-0 inline-flex items-center gap-1 rounded-md border px-2 py-1 text-[10.5px] font-semibold transition ${
                          isPrevOpen
                            ? "border-warning/40 bg-warning/10 text-warning"
                            : "border-border bg-surface-2 text-muted-foreground hover:border-primary/30 hover:text-primary"
                        }`}
                      >
                        <RotateCcw className="h-2.5 w-2.5" />
                        {isPrevOpen ? "Hide history" : "Check prev versions"}
                        <span className="text-[9px]">{isPrevOpen ? "▲" : "▼"}</span>
                      </button>
                    )}
                  </div>

                  {/* Previous versions for this day */}
                  {isPrevOpen && olderVersions.length > 0 && (
                    <div className="border-t border-border/50 bg-surface/60 px-3 py-2 space-y-2">
                      <div className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground mb-2">
                        Version history for {dayNum < 0 ? `DPD ${dayNum}` : `Day ${dayNum}`}
                      </div>
                      {olderVersions.map((ver) => (
                        <div key={ver.version} className="flex flex-col gap-1.5 rounded-lg border border-border/60 bg-surface-2/50 px-3 py-2">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="rounded bg-surface-2 px-1.5 py-0.5 font-mono text-[10px] font-bold text-primary/80 border border-border/60">
                              {ver.version}
                            </span>
                            <span className="text-[10.5px] text-muted-foreground">
                              {ver.publishedBy} · {ver.publishedAt}
                            </span>
                          </div>
                          <CadencePills items={ver.cadence} />
                        </div>
                      ))}
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </div>
    );
  }

  // Collapsed state — show the FlowPreview card with summary pills
  return (
    <div className="mb-4 rounded-xl border border-border bg-surface-2/30 hover:border-primary/30 hover:bg-surface-2/60 transition">
      {/* Header — toggle expand */}
      <div onClick={onToggle} className="flex items-center justify-between p-4 cursor-pointer select-none">
        <span className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
          Integrated Flow Preview
        </span>
        <span className="text-[11px] text-primary font-semibold flex items-center gap-1">
          Click to expand day-wise list
          <span className="text-xs">▼</span>
        </span>
      </div>

      {/* Collapsed — summary pills */}
      <div className="px-4 pb-4">
        <CadencePills items={cadence} />
      </div>
    </div>
  );
}


// ── Inline diff between two cadences ─────────────────────────────────────────
function CadenceDiff({
  current,
  previous,
}: {
  current: Array<{ channel: string; time: string; priority: string }>;
  previous: Array<{ channel: string; time: string; priority: string }>;
}) {
  // Build diff: removed = in previous but not current, added = in current but not previous
  const fmt = (c: { channel: string; time: string; priority: string }) =>
    `${c.time} · ${c.channel} (${c.priority})`;

  const removedItems = previous.filter(
    (p) => !current.some((c) => c.channel === p.channel && c.time === p.time)
  );
  const addedItems = current.filter(
    (c) => !previous.some((p) => p.channel === c.channel && p.time === c.time)
  );
  const unchangedItems = current.filter((c) =>
    previous.some((p) => p.channel === c.channel && p.time === c.time)
  );

  if (removedItems.length === 0 && addedItems.length === 0) {
    return (
      <div className="text-[11.5px] text-muted-foreground italic px-3 py-2">
        No channel/timing changes — metadata-only update.
      </div>
    );
  }

  return (
    <div className="font-mono text-[11.5px] space-y-1">
      {removedItems.map((item, i) => (
        <div key={`r-${i}`} className="flex items-center gap-2 px-3 py-1.5 rounded-md bg-destructive/10 text-destructive border border-destructive/20">
          <Minus className="h-3 w-3 shrink-0" />
          <span>{fmt(item)}</span>
        </div>
      ))}
      {addedItems.map((item, i) => (
        <div key={`a-${i}`} className="flex items-center gap-2 px-3 py-1.5 rounded-md bg-success/10 text-success border border-success/20">
          <Plus className="h-3 w-3 shrink-0" />
          <span>{fmt(item)}</span>
        </div>
      ))}
      {unchangedItems.map((item, i) => (
        <div key={`u-${i}`} className="flex items-center gap-2 px-3 py-1.5 rounded-md bg-surface-2/40 text-muted-foreground border border-border/50">
          <span className="w-3 text-center opacity-0">·</span>
          <span>{fmt(item)}</span>
        </div>
      ))}
    </div>
  );
}

// ── Side-by-side Compare Modal ────────────────────────────────────────────────
function CompareModal({
  allVersions,
  buckets,
  onClose,
}: {
  allVersions: PolicyVersion[];
  buckets: Array<{ id: string; name: string; range: string }>;
  onClose: () => void;
}) {
  const firstBucket = buckets[0]?.id ?? "";
  const firstVerA = allVersions.find((v) => v.bucketId === firstBucket)?.id ?? "";

  const [bucketA, setBucketA] = useState(firstBucket);
  const [bucketB, setBucketB] = useState(firstBucket);

  const versionsForA = allVersions
    .filter((v) => v.bucketId === bucketA)
    .sort((a, b) => versionNum(b.version) - versionNum(a.version));
  const versionsForB = allVersions
    .filter((v) => v.bucketId === bucketB)
    .sort((a, b) => versionNum(b.version) - versionNum(a.version));

  const [verIdA, setVerIdA] = useState<string>(() => versionsForA[0]?.id ?? "");
  const [verIdB, setVerIdB] = useState<string>(() => {
    // Default B to second version of same bucket if exists, else same
    return versionsForA[1]?.id ?? versionsForA[0]?.id ?? "";
  });

  const verA = allVersions.find((v) => v.id === verIdA);
  const verB = allVersions.find((v) => v.id === verIdB);

  // Diff computation
  type DiffRow = { channel: string; time: string; priority: string; inA: boolean; inB: boolean };
  const buildDiff = (): DiffRow[] => {
    if (!verA || !verB) return [];
    const rows: DiffRow[] = [];
    // Items only in A
    verA.cadence.forEach((a) => {
      const inB = verB.cadence.some((b) => b.channel === a.channel && b.time === a.time);
      rows.push({ ...a, inA: true, inB });
    });
    // Items only in B (not in A)
    verB.cadence.forEach((b) => {
      const inA = verA.cadence.some((a) => a.channel === b.channel && a.time === b.time);
      if (!inA) rows.push({ ...b, inA: false, inB: true });
    });
    // Sort by time
    return rows.sort((a, b) => a.time.localeCompare(b.time));
  };

  const diff = buildDiff();
  const onlyInA = diff.filter((d) => d.inA && !d.inB).length;
  const onlyInB = diff.filter((d) => !d.inA && d.inB).length;
  const common  = diff.filter((d) => d.inA && d.inB).length;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/85 backdrop-blur-sm p-4">
      <div className="w-full max-w-4xl rounded-xl border border-border bg-surface-2 shadow-2xl animate-in fade-in zoom-in-95 duration-200 flex flex-col" style={{ maxHeight: "90vh" }}>
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-border shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="grid h-8 w-8 place-items-center rounded-lg bg-primary/15 border border-primary/25">
              <ArrowLeftRight className="h-4 w-4 text-primary" />
            </div>
            <div>
              <div className="text-[14px] font-bold">Compare Policy Versions</div>
              <div className="text-[11.5px] text-muted-foreground">Select any two versions across any buckets to compare side-by-side</div>
            </div>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-md hover:bg-surface-2 text-muted-foreground transition">
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Selector row */}
        <div className="grid grid-cols-2 gap-0 border-b border-border shrink-0">
          {/* Side A */}
          <div className="px-5 py-4 border-r border-border">
            <div className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground mb-2.5 flex items-center gap-1.5">
              <span className="inline-flex h-4 w-4 items-center justify-center rounded-full bg-primary/20 text-primary text-[9px] font-black">A</span>
              Version A
            </div>
            <div className="flex gap-2">
              <select
                value={bucketA}
                onChange={(e) => {
                  setBucketA(e.target.value);
                  const first = allVersions.find((v) => v.bucketId === e.target.value);
                  setVerIdA(first?.id ?? "");
                }}
                className="flex-1 rounded-lg border border-border bg-surface-2/60 px-2.5 py-1.5 text-[12px] outline-none focus:border-primary transition cursor-pointer"
              >
                {buckets.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
              </select>
              <select
                value={verIdA}
                onChange={(e) => setVerIdA(e.target.value)}
                className="w-24 rounded-lg border border-border bg-surface-2/60 px-2.5 py-1.5 text-[12px] font-mono outline-none focus:border-primary transition cursor-pointer"
              >
                {versionsForA.map((v) => (
                  <option key={v.id} value={v.id}>{v.version} {v.state === "Active" ? "✓" : ""}</option>
                ))}
              </select>
            </div>
            {verA && (
              <div className="mt-2 text-[11px] text-muted-foreground">
                {verA.publishedBy} · {verA.publishedAt}
              </div>
            )}
          </div>

          {/* Side B */}
          <div className="px-5 py-4">
            <div className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground mb-2.5 flex items-center gap-1.5">
              <span className="inline-flex h-4 w-4 items-center justify-center rounded-full bg-success/20 text-success text-[9px] font-black">B</span>
              Version B
            </div>
            <div className="flex gap-2">
              <select
                value={bucketB}
                onChange={(e) => {
                  setBucketB(e.target.value);
                  const first = allVersions.find((v) => v.bucketId === e.target.value);
                  setVerIdB(first?.id ?? "");
                }}
                className="flex-1 rounded-lg border border-border bg-surface-2/60 px-2.5 py-1.5 text-[12px] outline-none focus:border-primary transition cursor-pointer"
              >
                {buckets.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
              </select>
              <select
                value={verIdB}
                onChange={(e) => setVerIdB(e.target.value)}
                className="w-24 rounded-lg border border-border bg-surface-2/60 px-2.5 py-1.5 text-[12px] font-mono outline-none focus:border-primary transition cursor-pointer"
              >
                {versionsForB.map((v) => (
                  <option key={v.id} value={v.id}>{v.version} {v.state === "Active" ? "✓" : ""}</option>
                ))}
              </select>
            </div>
            {verB && (
              <div className="mt-2 text-[11px] text-muted-foreground">
                {verB.publishedBy} · {verB.publishedAt}
              </div>
            )}
          </div>
        </div>

        {/* Main comparison area */}
        <div className="flex-1 overflow-y-auto">
          {verA && verB ? (
            <div className="grid grid-cols-2 gap-0 min-h-full">
              {/* Side A content */}
              <div className="px-5 py-4 border-r border-border">
                <div className="mb-3">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="rounded bg-surface-2/80 px-2 py-0.5 font-mono text-[11px] font-bold text-primary">{verA.version}</span>
                    <StateBadge state={verA.state} />
                  </div>
                  <p className="text-[12px] text-muted-foreground">{verA.message}</p>
                </div>
                <div className="space-y-1.5">
                  {diff.map((row, i) => {
                    if (!row.inA) return (
                      <div key={i} className="flex items-center gap-2 px-3 py-2 rounded-md bg-destructive/5 border border-dashed border-destructive/20 opacity-40">
                        <span className="w-3 shrink-0" />
                        <span className="font-mono text-[11px] text-muted-foreground/40">{row.time}</span>
                        <span className="text-[11.5px] text-muted-foreground/40">—</span>
                      </div>
                    );
                    const ch = getChannel(row.channel);
                    const Icon = ch.icon;
                    const isUniq = !row.inB;
                    return (
                      <div key={i} className={`flex items-center gap-2 px-3 py-2 rounded-md border font-mono text-[11px] font-semibold transition ${
                        isUniq
                          ? "bg-destructive/10 border-destructive/30 text-destructive"
                          : `${toneClasses(ch.tone)}`
                      }`}>
                        {isUniq ? <Minus className="h-3 w-3 shrink-0" /> : <Equal className="h-3 w-3 shrink-0 opacity-40" />}
                        <span className="opacity-75">{row.time}</span>
                        <Icon className="h-3.5 w-3.5" />
                        <span>{row.channel}</span>
                        <span className="ml-auto opacity-60 text-[10px]">{row.priority}</span>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Side B content */}
              <div className="px-5 py-4">
                <div className="mb-3">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="rounded bg-surface-2/80 px-2 py-0.5 font-mono text-[11px] font-bold text-success">{verB.version}</span>
                    <StateBadge state={verB.state} />
                  </div>
                  <p className="text-[12px] text-muted-foreground">{verB.message}</p>
                </div>
                <div className="space-y-1.5">
                  {diff.map((row, i) => {
                    if (!row.inB) return (
                      <div key={i} className="flex items-center gap-2 px-3 py-2 rounded-md bg-success/5 border border-dashed border-success/20 opacity-40">
                        <span className="w-3 shrink-0" />
                        <span className="font-mono text-[11px] text-muted-foreground/40">{row.time}</span>
                        <span className="text-[11.5px] text-muted-foreground/40">—</span>
                      </div>
                    );
                    const ch = getChannel(row.channel);
                    const Icon = ch.icon;
                    const isUniq = !row.inA;
                    return (
                      <div key={i} className={`flex items-center gap-2 px-3 py-2 rounded-md border font-mono text-[11px] font-semibold transition ${
                        isUniq
                          ? "bg-success/10 border-success/30 text-success"
                          : `${toneClasses(ch.tone)}`
                      }`}>
                        {isUniq ? <Plus className="h-3 w-3 shrink-0" /> : <Equal className="h-3 w-3 shrink-0 opacity-40" />}
                        <span className="opacity-75">{row.time}</span>
                        <Icon className="h-3.5 w-3.5" />
                        <span>{row.channel}</span>
                        <span className="ml-auto opacity-60 text-[10px]">{row.priority}</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          ) : (
            <div className="p-10 text-center text-[13px] text-muted-foreground">
              Select two versions above to begin comparison.
            </div>
          )}
        </div>

        {/* Footer summary */}
        {verA && verB && (
          <div className="px-6 py-3 border-t border-border bg-surface-2/40 shrink-0 flex flex-wrap items-center gap-4">
            <div className="text-[11px] font-semibold text-muted-foreground uppercase tracking-widest">Diff Summary</div>
            <div className="flex items-center gap-1.5 text-[12px] font-semibold text-destructive">
              <Minus className="h-3.5 w-3.5" />{onlyInA} removed in B
            </div>
            <div className="flex items-center gap-1.5 text-[12px] font-semibold text-success">
              <Plus className="h-3.5 w-3.5" />{onlyInB} added in B
            </div>
            <div className="flex items-center gap-1.5 text-[12px] font-semibold text-muted-foreground">
              <Equal className="h-3.5 w-3.5" />{common} unchanged
            </div>
            <div className="ml-auto">
              {onlyInA === 0 && onlyInB === 0 ? (
                <span className="text-[12px] text-success font-semibold flex items-center gap-1.5">
                  <CheckCircle2 className="h-3.5 w-3.5" /> Identical cadence
                </span>
              ) : (
                <span className="text-[12px] text-warning font-semibold flex items-center gap-1.5">
                  <AlertTriangle className="h-3.5 w-3.5" /> {onlyInA + onlyInB} difference{onlyInA + onlyInB !== 1 ? "s" : ""} found
                </span>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// ── Version number helper ─────────────────────────────────────────────────────
function versionNum(s: string) {
  const m = s.replace("v", "").split(".");
  return parseInt(m[0] || "0") * 1000 + parseInt(m[1] || "0");
}
function StateBadge({ state }: { state: PolicyVersion["state"] }) {
  const map = {
    Active:      { tone: "success" as const,      label: "Active Rulebook" },
    Superseded:  { tone: "muted" as const,         label: "Superseded" },
    "Rolled Back": { tone: "warning" as const,     label: "Rolled Back" },
  };
  const { tone, label } = map[state];
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-surface-2/50 px-2 py-0.5 text-[10.5px] font-medium">
      <StatusDot tone={tone} /> {label}
    </span>
  );
}

// ── Rollback confirmation modal ───────────────────────────────────────────────
function RollbackModal({
  version,
  onSubmit,
  onClose,
}: {
  version: PolicyVersion;
  onSubmit: (reason: string) => void;
  onClose: () => void;
}) {
  const [reason, setReason] = useState("");

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-sm p-4">
      <div className="w-full max-w-lg rounded-xl border border-border bg-surface-2 p-6 shadow-2xl animate-in fade-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="flex items-start justify-between mb-5">
          <div className="flex items-start gap-3">
            <div className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-warning/15 border border-warning/30">
              <AlertTriangle className="h-4.5 w-4.5 text-warning" />
            </div>
            <div>
              <h3 className="text-[15px] font-bold text-foreground">Request Version Rollback</h3>
              <p className="text-[12px] text-muted-foreground mt-0.5">
                This requires COO approval before taking effect.
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-md hover:bg-surface-2 text-muted-foreground transition"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Version info */}
        <div className="mb-4 rounded-lg border border-border bg-surface-2/60 p-4">
          <div className="flex items-center gap-2 mb-2">
            <span className="rounded bg-primary/20 px-2 py-0.5 font-mono text-[11px] font-bold text-primary">
              {version.version}
            </span>
            <span className="text-[13px] font-semibold">{version.bucketName}</span>
          </div>
          <p className="text-[12px] text-muted-foreground mb-3">{version.message}</p>
          <div className="text-[10.5px] font-semibold uppercase tracking-widest text-muted-foreground mb-2">
            Cadence to be restored
          </div>
          <div className="flex flex-wrap gap-2">
            {version.cadence.map((rem, i) => {
              const ch = getChannel(rem.channel);
              const Icon = ch.icon;
              return (
                <div key={i} className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-md border text-[11px] font-semibold ${toneClasses(ch.tone)}`}>
                  <span className="font-mono opacity-80">{rem.time}</span>
                  <Icon className="h-3.5 w-3.5" />
                  {rem.channel}
                </div>
              );
            })}
          </div>
        </div>

        {/* Reason */}
        <div className="mb-5">
          <label className="text-[10.5px] font-semibold uppercase tracking-[0.12em] text-muted-foreground block mb-2">
            Reason for Rollback <span className="text-destructive">*</span>
          </label>
          <textarea
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            placeholder="Explain why this version should be restored..."
            rows={3}
            className="w-full rounded-lg border border-border bg-surface-2/60 px-3 py-2 text-[13px] outline-none focus:border-primary focus:bg-background transition resize-none"
          />
        </div>

        {/* Info notice */}
        <div className="mb-5 flex items-start gap-2 rounded-lg border border-info/25 bg-info/8 px-3 py-2.5">
          <Info className="h-3.5 w-3.5 text-info shrink-0 mt-0.5" />
          <p className="text-[11.5px] text-info/90">
            This rollback request will be routed to the <strong>COO Executive Decision Queue</strong>. 
            The current active version remains in effect until approval.
          </p>
        </div>

        {/* Actions */}
        <div className="flex items-center justify-end gap-2.5 pt-4 border-t border-border">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-lg border border-border hover:bg-surface-2 text-[12.5px] font-semibold transition"
          >
            Cancel
          </button>
          <button
            onClick={() => {
              if (!reason.trim()) return;
              onSubmit(reason.trim());
            }}
            disabled={!reason.trim()}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-gradient-to-b from-warning to-warning/85 text-[12.5px] font-semibold text-foreground shadow-sm hover:brightness-110 transition disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Submit for COO Approval
          </button>
        </div>
      </div>
    </div>
  );
}

// ── Main page ─────────────────────────────────────────────────────────────────
export default function Versions() {
  const { buckets, policyVersions, proposeRollback } = usePolicyStore();

  // Selected bucket — default to first
  const [selectedBucketId, setSelectedBucketId] = useState<string>(buckets[0]?.id ?? "bm1");

  // Per-version expand states: { versionId: { diffOpen, flowExpanded } }
  const [expandedFlow, setExpandedFlow] = useState(false);
  const [diffOpen, setDiffOpen] = useState<Record<string, boolean>>({});

  // Compare modal
  const [showCompareModal, setShowCompareModal] = useState(false);

  // Rollback modal
  const [rollbackTarget, setRollbackTarget] = useState<PolicyVersion | null>(null);

  // Toast
  const [toast, setToast] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 4000);
  };

  const selectedBucket = buckets.find((b) => b.id === selectedBucketId) ?? buckets[0];

  // Versions for selected bucket, sorted newest first
  const bucketVersions = policyVersions
    .filter((v) => v.bucketId === selectedBucketId)
    .sort((a, b) => {
      // Sort by version string descending (v3.2 > v3.1 > v3.0)
      const toNum = (s: string) => {
        const m = s.replace("v", "").split(".");
        return parseInt(m[0] || "0") * 1000 + parseInt(m[1] || "0");
      };
      return toNum(b.version) - toNum(a.version);
    });

  const activeVersion = bucketVersions.find((v) => v.state === "Active");

  const toggleDiff = (id: string) =>
    setDiffOpen((prev) => ({ ...prev, [id]: !prev[id] }));

  const handleRollbackSubmit = (reason: string) => {
    if (!rollbackTarget) return;
    proposeRollback(rollbackTarget.id, reason);
    setRollbackTarget(null);
    showToast(`Rollback to ${rollbackTarget.bucketName} ${rollbackTarget.version} submitted for COO approval.`);
  };

  // Version count summary per bucket for left panel
  const versionCountFor = (id: string) =>
    policyVersions.filter((v) => v.bucketId === id).length;

  const activeVersionFor = (id: string) =>
    policyVersions.find((v) => v.bucketId === id && v.state === "Active")?.version ?? "—";

  return (
    <div>
      {/* Toast */}
      {toast && (
        <div className="fixed top-4 right-4 z-50 rounded-lg bg-primary px-4 py-3 text-[13px] font-semibold text-primary-foreground shadow-lg flex items-center gap-2 animate-in fade-in slide-in-from-top-2 duration-200">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          {toast}
        </div>
      )}

      {/* Compare modal */}
      {showCompareModal && (
        <CompareModal
          allVersions={policyVersions}
          buckets={buckets}
          onClose={() => setShowCompareModal(false)}
        />
      )}

      {/* Rollback modal */}
      {rollbackTarget && (
        <RollbackModal
          version={rollbackTarget}
          onSubmit={handleRollbackSubmit}
          onClose={() => setRollbackTarget(null)}
        />
      )}

      <PageHeader
        eyebrow="Rulebook Audit & Version Control · Single Source of Truth"
        title="Official Collection Policy Version History."
        description="Git-like immutable audit trail of every DPD bucket's policy cadence — browse versions, inspect diffs, and request COO-approved rollbacks."
        actions={
          <>
            <button
              onClick={() => setShowCompareModal(true)}
              className="inline-flex items-center gap-2 rounded-lg border border-border bg-surface-2/60 px-3.5 py-2 text-[12.5px] font-medium transition hover:bg-surface-2 hover:border-primary/40"
            >
              <GitCompareArrows className="h-3.5 w-3.5" /> Compare Versions
            </button>
            <button className="inline-flex items-center gap-2 rounded-lg bg-gradient-to-b from-primary to-primary/85 px-3.5 py-2 text-[12.5px] font-semibold text-primary-foreground shadow-[0_10px_30px_-10px_var(--color-primary)]">
              <GitBranch className="h-3.5 w-3.5" /> Draft Rule Proposal
            </button>
          </>
        }
      />

      <div className="grid grid-cols-1 xl:grid-cols-[300px_1fr] gap-0">
        {/* ── Left: Bucket list ──────────────────────────────────────────── */}
        <Section className="xl:border-r xl:border-border">
          <Panel className="p-0 overflow-hidden">
            <div className="px-4 py-3 border-b border-border bg-surface-2/40">
              <div className="text-[10.5px] font-semibold uppercase tracking-[0.18em] text-muted-foreground">
                DPD Lifecycle Buckets
              </div>
            </div>
            <ul className="divide-y divide-border/60">
              {buckets.map((bucket) => {
                const isSelected = bucket.id === selectedBucketId;
                const activeVer = activeVersionFor(bucket.id);
                const vCount = versionCountFor(bucket.id);
                return (
                  <li key={bucket.id}>
                    <button
                      onClick={() => {
                        setSelectedBucketId(bucket.id);
                        setExpandedFlow(false);
                        setDiffOpen({});
                      }}
                      className={`w-full text-left px-4 py-3 flex items-center gap-3 transition ${
                        isSelected
                          ? "bg-primary/10 border-l-2 border-l-primary"
                          : "hover:bg-surface-2/60 border-l-2 border-l-transparent"
                      }`}
                    >
                      {/* Bucket name + range */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <span
                            className={`text-[13px] font-bold tracking-tight ${
                              isSelected ? "text-primary" : "text-foreground"
                            }`}
                          >
                            {bucket.name}
                          </span>
                          <span className="rounded bg-surface-2/70 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-primary/80">
                            {activeVer}
                          </span>
                        </div>
                        <div className="text-[11px] text-muted-foreground truncate mt-0.5">
                          {bucket.range}
                        </div>
                      </div>
                      {/* Version count */}
                      <div className="text-right shrink-0">
                        <div className="text-[11px] font-semibold text-muted-foreground">
                          {vCount} {vCount === 1 ? "ver" : "vers"}
                        </div>
                        <div className="text-[10px] text-muted-foreground/60">
                          {bucket.policyCount} rules
                        </div>
                      </div>
                      {isSelected && (
                        <ChevronRight className="h-3.5 w-3.5 text-primary shrink-0" />
                      )}
                    </button>
                  </li>
                );
              })}
            </ul>
          </Panel>
        </Section>

        {/* ── Right: Version history ─────────────────────────────────────── */}
        <Section>
          {selectedBucket && (
            <Panel className="p-5 flex flex-col">
              {/* Bucket header */}
              <div className="mb-4 pb-4 border-b border-border flex flex-wrap items-center justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2.5 flex-wrap">
                    <h2 className="text-[16px] font-bold">{selectedBucket.name}</h2>
                    <span className="text-muted-foreground/60">·</span>
                    <span className="text-[13px] text-muted-foreground">{selectedBucket.range}</span>
                    {activeVersion && (
                      <span className="rounded-full bg-success/15 border border-success/30 px-2.5 py-0.5 font-mono text-[11px] font-bold text-success">
                        {activeVersion.version} active
                      </span>
                    )}
                  </div>
                  <div className="text-[12px] text-muted-foreground mt-1">
                    {bucketVersions.length} versions · {selectedBucket.policyCount} policy rules
                  </div>
                </div>
                <div className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
                  <StatusDot tone="success" /> Active
                  <span className="mx-1.5 opacity-30">|</span>
                  <StatusDot tone="muted" /> Superseded
                  <span className="mx-1.5 opacity-30">|</span>
                  <StatusDot tone="warning" /> Rolled Back
                </div>
              </div>

              {/* Integrated Flow Preview for active version */}
              {activeVersion && (
                <FlowPreview
                  cadence={activeVersion.cadence}
                  expanded={expandedFlow}
                  onToggle={() => setExpandedFlow((p) => !p)}
                  bucketRange={selectedBucket?.range ?? ""}
                  allVersions={bucketVersions}
                />
              )}

              {/* Git-log version timeline */}
              <div className="text-[10.5px] font-semibold uppercase tracking-[0.18em] text-muted-foreground mb-3">
                Version History
              </div>

              {bucketVersions.length === 0 ? (
                <div className="py-8 text-center text-[13px] text-muted-foreground">
                  No version history found for this bucket.
                </div>
              ) : (
                <ul className="relative space-y-0">
                  {bucketVersions.map((ver, idx) => {
                    const prevVer = bucketVersions[idx + 1]; // older version = next in sorted-desc list
                    const isDiffOpen = !!diffOpen[ver.id];
                    const isActive = ver.state === "Active";
                    const isLast = idx === bucketVersions.length - 1;

                    return (
                      <li key={ver.id} className="grid grid-cols-[28px_1fr] gap-3">
                        {/* Git connector + dot */}
                        <div className="relative flex flex-col items-center">
                          <span
                            className={`grid h-6 w-6 mt-1 place-items-center rounded-full border z-10 ${
                              isActive
                                ? "border-success/50 bg-success/15 text-success"
                                : ver.state === "Rolled Back"
                                ? "border-warning/50 bg-warning/15 text-warning"
                                : "border-border bg-surface-2 text-muted-foreground"
                            }`}
                          >
                            <GitCommitVertical className="h-3.5 w-3.5" />
                          </span>
                          {!isLast && (
                            <span className="absolute left-1/2 top-7 bottom-0 w-px -translate-x-1/2 bg-border" />
                          )}
                        </div>

                        {/* Version content */}
                        <div className={`pb-5 ${isLast ? "" : ""}`}>
                          {/* Top row: version badge + message + state + timestamp */}
                          <div className="flex flex-wrap items-center gap-2 mb-1">
                            <span className="rounded bg-surface-2/70 px-1.5 py-0.5 font-mono text-[11px] font-bold text-primary/90">
                              {ver.version}
                            </span>
                            <span className="text-[13px] font-semibold text-foreground leading-snug">
                              {ver.message}
                            </span>
                            <StateBadge state={ver.state} />
                          </div>

                          {/* Author + timestamp */}
                          <div className="text-[11.5px] text-muted-foreground mb-3">
                            {ver.publishedBy} · {ver.publishedAt}
                          </div>

                          {/* Cadence pills (always visible) */}
                          <div className="flex flex-wrap items-center gap-2 mb-3">
                            {ver.cadence.map((rem, i) => {
                              const ch = getChannel(rem.channel);
                              const Icon = ch.icon;
                              return (
                                <div key={i} className="flex items-center gap-1.5">
                                  <div
                                    className={`flex items-center gap-1.5 px-2.5 py-1 rounded-md border text-[11px] font-semibold ${toneClasses(ch.tone)}`}
                                  >
                                    <span className="font-mono opacity-75">{rem.time}</span>
                                    <Icon className="h-3.5 w-3.5" />
                                    {rem.channel}
                                  </div>
                                  {i < ver.cadence.length - 1 && (
                                    <span className="text-muted-foreground/35 text-xs font-bold font-mono">➔</span>
                                  )}
                                </div>
                              );
                            })}
                          </div>

                          {/* Action row */}
                          <div className="flex items-center gap-2 flex-wrap">
                            {/* View Diff button — only if there's a previous version */}
                            {prevVer && (
                              <button
                                onClick={() => toggleDiff(ver.id)}
                                className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-[11.5px] font-medium transition ${
                                  isDiffOpen
                                    ? "border-primary/40 bg-primary/10 text-primary"
                                    : "border-border bg-surface-2/60 hover:bg-surface-2 hover:border-primary/30"
                                }`}
                              >
                                {isDiffOpen ? (
                                  <ChevronDown className="h-3 w-3" />
                                ) : (
                                  <ChevronRight className="h-3 w-3" />
                                )}
                                {isDiffOpen ? "Hide Diff" : "View Diff"}
                              </button>
                            )}

                            {/* Rollback button — only for Superseded versions */}
                            {ver.state === "Superseded" && (
                              <button
                                onClick={() => setRollbackTarget(ver)}
                                className="inline-flex items-center gap-1.5 rounded-md border border-warning/35 bg-warning/10 px-2.5 py-1 text-[11.5px] font-medium text-warning hover:bg-warning/20 hover:border-warning/60 transition"
                              >
                                <RotateCcw className="h-3 w-3" />
                                Rollback to {ver.version}
                              </button>
                            )}

                            {isActive && (
                              <span className="inline-flex items-center gap-1.5 text-[11px] text-success font-medium">
                                <CheckCircle2 className="h-3.5 w-3.5" />
                                Currently Active in Master Rulebook
                              </span>
                            )}
                          </div>

                          {/* Inline diff panel */}
                          {isDiffOpen && prevVer && (
                            <div className="mt-3 rounded-lg border border-border bg-surface-2/40 p-3 animate-in fade-in slide-in-from-top-1 duration-200">
                              <div className="text-[10.5px] font-semibold uppercase tracking-widest text-muted-foreground mb-2.5">
                                Changes from {prevVer.version} → {ver.version}
                              </div>
                              <CadenceDiff current={ver.cadence} previous={prevVer.cadence} />
                            </div>
                          )}
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}
            </Panel>
          )}
        </Section>
      </div>
      <div className="h-10" />
    </div>
  );
}
