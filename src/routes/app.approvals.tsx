import { PageHeader, Section, Panel, StatusDot } from "@/components/app/primitives";
import { Check, X, ShieldCheck, Trash2, PlusCircle, RotateCcw } from "lucide-react";
import { usePolicyStore } from "@/lib/policy-store";

function StageChip({ done, label }: { done: boolean; label: string }) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10.5px] font-medium ${
        done ? "border-success/40 bg-success/10 text-success" : "border-border bg-surface-2/50 text-muted-foreground"
      }`}
    >
      {done ? <Check className="h-3 w-3" /> : <ShieldCheck className="h-3 w-3" />}
      {label}
    </span>
  );
}

export default function Approvals() {
  const { pendingRequests, approveRequest, rejectRequest } = usePolicyStore();

  const activePending = pendingRequests.filter((r) => r.status === "Pending COO Review");

  return (
    <div>
      <PageHeader
        eyebrow="Executive Governance & Policy Approvals"
        title={`${activePending.length} Pending Governance Requests Awaiting COO Sign-Off`}
        description="Executive leadership workflow: Approve or Reject proposed bucket additions, deletions, or policy cadence revisions before publishing to the single source of truth."
      />

      <Section title="COO Executive Decision Queue">
        <Panel className="overflow-hidden">
          {pendingRequests.length === 0 ? (
            <div className="p-8 text-center text-[13px] text-muted-foreground">
              No pending governance proposals. All bucket policies are active and published.
            </div>
          ) : (
            <ul className="divide-y divide-border">
              {pendingRequests.map((r) => {
                const isPending = r.status === "Pending COO Review";
                const isDelete = r.type === "DELETE_BUCKET";
                const isRollback = r.type === "ROLLBACK_VERSION";

                return (
                  <li key={r.id} className="grid grid-cols-1 gap-3 px-5 py-4 md:grid-cols-[160px_1fr_auto_auto] md:items-center">
                    <div>
                      <code className="rounded bg-surface-2/70 px-1.5 py-0.5 font-mono text-[11px] text-muted-foreground">{r.id}</code>
                      <div className="mt-1 flex items-center gap-1.5 text-[13px] font-semibold">
                        {isDelete ? (
                          <Trash2 className="h-3.5 w-3.5 text-destructive shrink-0" />
                        ) : isRollback ? (
                          <RotateCcw className="h-3.5 w-3.5 text-warning shrink-0" />
                        ) : (
                          <PlusCircle className="h-3.5 w-3.5 text-success shrink-0" />
                        )}
                        <span>{r.bucketName}</span>
                        {isRollback && r.versionLabel && (
                          <span className="rounded bg-warning/15 border border-warning/30 px-1.5 py-0.5 font-mono text-[10px] font-bold text-warning">
                            → {r.versionLabel}
                          </span>
                        )}
                      </div>
                      {isRollback && (
                        <div className="mt-0.5 text-[10.5px] text-warning/70 font-medium">Version Rollback</div>
                      )}
                    </div>
                    <div>
                      <div className="text-[12.5px] text-foreground font-medium">{r.reason}</div>
                      <div className="mt-1 flex flex-wrap items-center gap-2">
                        <StageChip done={true} label="Policy Lead" />
                        <StageChip done={isPending} label="COO Sign-Off" />
                        <span className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10.5px] font-medium ${
                          r.status === "Approved & Published"
                            ? "border-success/40 bg-success/15 text-success"
                            : r.status === "Rejected"
                            ? "border-destructive/40 bg-destructive/15 text-destructive"
                            : "border-warning/40 bg-warning/15 text-warning"
                        }`}>
                          <StatusDot tone={r.status === "Approved & Published" ? "success" : r.status === "Rejected" ? "destructive" : "warning"} />
                          {r.status}
                        </span>
                      </div>
                    </div>
                    <div className="text-[11.5px] text-muted-foreground">
                      by {r.proposedBy} · {r.timestamp}
                    </div>
                    <div className="flex items-center gap-2">
                      {isPending ? (
                        <>
                          <button
                            onClick={() => rejectRequest(r.id)}
                            className="inline-flex items-center gap-1 rounded-md border border-destructive/40 bg-destructive/10 px-3 py-1.5 text-[11.5px] font-medium text-destructive hover:bg-destructive/20 transition"
                          >
                            <X className="h-3.5 w-3.5" /> Reject Proposal
                          </button>
                          <button
                            onClick={() => approveRequest(r.id)}
                            className="inline-flex items-center gap-1 rounded-md bg-gradient-to-b from-primary to-primary/85 px-3 py-1.5 text-[11.5px] font-semibold text-primary-foreground shadow-sm hover:brightness-110 transition"
                          >
                            <Check className="h-3.5 w-3.5" /> Approve & Publish
                          </button>
                        </>
                      ) : (
                        <span className="text-[11.5px] text-muted-foreground font-mono">Decision Recorded</span>
                      )}
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </Panel>
      </Section>
      <div className="h-10" />
    </div>
  );
}
