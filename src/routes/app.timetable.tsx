import { useState } from "react";
import { PageHeader, Section, Panel, StatusDot } from "@/components/app/primitives";
import { ChevronLeft, ChevronRight, Plus, Trash2, ShieldAlert } from "lucide-react";
import { usePolicyStore, BUCKET_CADENCES, CHANNEL_TONE } from "@/lib/policy-store";

const hours = Array.from({ length: 14 }, (_, i) => 8 + i); // 8am – 9pm

// Parse "HH:MM" → fractional hour  e.g. "09:30" → 9.5
const parseHour = (t: string) => {
  const [h, m] = t.split(":").map(Number);
  return h + m / 60;
};

const toneBg: Record<string, string> = {
  info:        "bg-info/15 border-info/40 text-info",
  success:     "bg-success/15 border-success/40 text-success",
  warning:     "bg-warning/15 border-warning/40 text-warning",
  destructive: "bg-destructive/15 border-destructive/40 text-destructive",
};

const CELL_H = 56; // px per hour row

export default function Timetable() {
  const { buckets, proposeDeleteBucket, proposeAddBucket } = usePolicyStore();
  const [showAddModal, setShowAddModal] = useState(false);
  const [newBucketName, setNewBucketName] = useState("");
  const [newBucketRange, setNewBucketRange] = useState("");

  const handleCreateBucket = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newBucketName.trim()) return;
    proposeAddBucket(newBucketName.trim(), newBucketRange.trim() || "Custom DPD");
    setNewBucketName("");
    setNewBucketRange("");
    setShowAddModal(false);
  };

  return (
    <div>
      <PageHeader
        eyebrow="Master Collection Policy Matrix · Single Source of Truth"
        title="Official Collection Communication Timetable."
        description="Dynamic governance canvas: COO leadership can add, edit, or propose deletion of any DPD bucket at any time."
        actions={
          <>
            <button
              onClick={() => setShowAddModal(true)}
              className="inline-flex items-center gap-2 rounded-lg bg-gradient-to-b from-primary to-primary/85 px-3.5 py-2 text-[12.5px] font-semibold text-primary-foreground shadow-[0_10px_30px_-10px_var(--color-primary)] transition hover:brightness-110"
            >
              <Plus className="h-3.5 w-3.5" /> Add New DPD Bucket
            </button>
          </>
        }
      />

      {/* Add Bucket Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="w-full max-w-md rounded-xl border border-border bg-surface p-6 shadow-2xl animate-in fade-in zoom-in-95">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-[16px] font-semibold">Propose New DPD Bucket</h3>
              <button onClick={() => setShowAddModal(false)} className="text-muted-foreground hover:text-foreground">✕</button>
            </div>
            <form onSubmit={handleCreateBucket} className="space-y-4">
              <div>
                <label className="mb-1 block text-[11.5px] font-medium text-muted-foreground">
                  Bucket Name (e.g. Pre-Collection DPD -3, B1 M2)
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Pre-Collection DPD -3"
                  value={newBucketName}
                  onChange={(e) => setNewBucketName(e.target.value)}
                  className="w-full rounded-lg border border-border bg-surface-2/60 px-3.5 py-2 text-[13px] outline-none focus:border-primary"
                />
              </div>
              <div>
                <label className="mb-1 block text-[11.5px] font-medium text-muted-foreground">
                  DPD Range (e.g. -3 to -1 DPD, 31-45 DPD)
                </label>
                <input
                  type="text"
                  placeholder="e.g. -3 to -1 DPD"
                  value={newBucketRange}
                  onChange={(e) => setNewBucketRange(e.target.value)}
                  className="w-full rounded-lg border border-border bg-surface-2/60 px-3.5 py-2 text-[13px] outline-none focus:border-primary"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="rounded-lg border border-border px-4 py-2 text-[12.5px] font-medium hover:bg-surface-2"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-lg bg-primary px-4 py-2 text-[12.5px] font-semibold text-primary-foreground hover:brightness-110"
                >
                  Submit for COO Sign-Off
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <Section>
        <Panel className="p-5">
          <div className="mb-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <button className="grid h-8 w-8 place-items-center rounded-lg border border-border bg-surface-2/60 text-muted-foreground hover:text-foreground">
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button className="grid h-8 w-8 place-items-center rounded-lg border border-border bg-surface-2/60 text-muted-foreground hover:text-foreground">
                <ChevronRight className="h-4 w-4" />
              </button>
              <span className="ml-2 text-[13px] font-semibold">
                Active Governance Matrix ({buckets.length} Buckets)
              </span>
            </div>
            <div className="hidden items-center gap-4 text-[11px] text-muted-foreground md:flex">
              <span className="inline-flex items-center gap-1.5"><StatusDot tone="info" /> Push / SMS / Email</span>
              <span className="inline-flex items-center gap-1.5"><StatusDot tone="success" /> WhatsApp Msg/Call</span>
              <span className="inline-flex items-center gap-1.5"><StatusDot tone="warning" /> OBD Calls</span>
              <span className="inline-flex items-center gap-1.5"><StatusDot tone="destructive" /> Manual Call &amp; Legal</span>
            </div>
          </div>

          {/* Calendar grid */}
          <div className="overflow-x-auto">
            <div className="min-w-[900px]">
              {/* Header row */}
              <div
                className="grid border-b border-border"
                style={{ gridTemplateColumns: `64px repeat(${buckets.length}, minmax(130px, 1fr))` }}
              >
                <div className="p-2 border-r border-border text-[10px] font-mono text-muted-foreground flex items-center justify-center">
                  TIME
                </div>
                {buckets.map((b) => (
                  <div
                    key={b.id}
                    className={`relative px-2.5 py-2.5 text-center border-r border-border transition ${
                      b.status === "Pending Deletion" ? "bg-destructive/15 text-destructive" : "hover:bg-surface-2/60"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1">
                      <div className="truncate text-[12px] font-semibold text-foreground">{b.name}</div>
                      <button
                        onClick={() => proposeDeleteBucket(b.id)}
                        className="rounded p-1 text-muted-foreground/70 hover:bg-destructive/20 hover:text-destructive transition shrink-0"
                        title={`Propose Deletion of Bucket '${b.name}' for COO Approval`}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                    <div className="text-[10px] text-muted-foreground truncate text-left">{b.range}</div>
                    {b.status === "Pending Deletion" && (
                      <div className="mt-1 inline-flex items-center gap-1 rounded bg-destructive/20 px-1.5 py-0.5 text-[9px] font-bold text-destructive">
                        <ShieldAlert className="h-2.5 w-2.5" /> Pending COO
                      </div>
                    )}
                  </div>
                ))}
              </div>

              {/* Body */}
              <div
                className="relative grid"
                style={{ gridTemplateColumns: `64px repeat(${buckets.length}, minmax(130px, 1fr))` }}
              >
                {/* Hour labels */}
                <div className="border-r border-border">
                  {hours.map((h) => (
                    <div
                      key={h}
                      className="h-14 border-b border-border pr-2 text-right text-[10.5px] font-mono text-muted-foreground/70"
                      style={{ lineHeight: `${CELL_H}px` }}
                    >
                      {String(h).padStart(2, "0")}:00
                    </div>
                  ))}
                </div>

                {/* Bucket columns — blocks driven by BUCKET_CADENCES */}
                {buckets.map((b, colIdx) => {
                  const cadence = BUCKET_CADENCES[colIdx] ?? [];
                  return (
                    <div key={b.id} className="relative border-r border-border">
                      {/* grid lines */}
                      {hours.map((h) => (
                        <div key={h} className="h-14 border-b border-border" />
                      ))}

                      {/* one pill per reminder in this bucket's cadence */}
                      {cadence.map((rem, i) => {
                        const hourFrac  = parseHour(rem.time);
                        const topOffset = (hourFrac - hours[0]) * CELL_H + 4;
                        const tone      = CHANNEL_TONE[rem.channel] ?? "info";
                        // skip if outside visible time range
                        if (hourFrac < hours[0] || hourFrac > hours[hours.length - 1]) return null;
                        return (
                          <div
                            key={i}
                            className={`absolute left-1 right-1 rounded-md border px-2 py-1.5 text-[10.5px] shadow-sm transition hover:z-10 hover:scale-[1.02] ${toneBg[tone]}`}
                            style={{ top: topOffset, height: CELL_H - 10 }}
                          >
                            <div className="truncate font-semibold text-foreground">
                              {rem.time} · {rem.channel}
                            </div>
                            <div className="mt-0.5 truncate text-[9.5px] text-muted-foreground">
                              d{rem.dayNum} · {rem.priority}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </Panel>
      </Section>
      <div className="h-10" />
    </div>
  );
}
