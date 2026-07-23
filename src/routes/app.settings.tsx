import { useState } from "react";
import { PageHeader, Section, Panel, StatusDot } from "@/components/app/primitives";
import { Building2, Clock, Calendar, MessageSquare, Users, KeyRound, Trash2, Plus, ShieldAlert } from "lucide-react";
import { usePolicyStore } from "@/lib/policy-store";

const groups = [
  { icon: Building2, title: "Organization & DPD Stages", desc: "Single source of truth for dynamic DPD buckets" },
  { icon: Clock, title: "Channel Time Windows", desc: "DND & legal window policies by channel" },
  { icon: Calendar, title: "Holiday & Regulatory Rules", desc: "National, state & TRAI compliance rules" },
  { icon: MessageSquare, title: "7 Supported Channels", desc: "Push, SMS, Email, OBD, Manual, WA Msg/Call" },
  { icon: Users, title: "Executive Roles & Sign-Offs", desc: "CEO, COO & Policy Lead governance RBAC" },
  { icon: KeyRound, title: "Audit & Versioning Logs", desc: "Immutable rulebook audit export & SSO" },
];

export default function SettingsPage() {
  const { buckets, proposeDeleteBucket, proposeAddBucket } = usePolicyStore();
  const [showAddModal, setShowAddModal] = useState(false);
  const [activeModal, setActiveModal] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [range, setRange] = useState("");

  const [executives, setExecutives] = useState([
    { id: "EMP-001", initials: "SR", name: "Satya Reddy", role: "Chief Collection Officer (COO)", perms: "Final Sign-off, Rollback, Edit", color: "primary" },
    { id: "EMP-002", initials: "A1", name: "Agent 1", role: "VP Policy & Strategy", perms: "Draft Proposals, Approve (M1-M3)", color: "warning" },
    { id: "EMP-003", initials: "A2", name: "Agent 2", role: "Policy Lead", perms: "Draft Proposals, View Only", color: "info" },
  ]);
  const [showExecModal, setShowExecModal] = useState(false);
  const [execEmpId, setExecEmpId] = useState("");
  const [execName, setExecName] = useState("");
  const [execRole, setExecRole] = useState("");
  const [execPassword, setExecPassword] = useState("");

  const handleAddExec = (e: React.FormEvent) => {
    e.preventDefault();
    if (!execName.trim() || !execRole.trim()) return;
    const initials = execName.split(" ").map(n => n[0]).join("").toUpperCase().substring(0, 2);
    setExecutives(prev => [...prev, {
      id: execEmpId || `EMP-${Math.floor(Math.random() * 900) + 100}`,
      initials,
      name: execName,
      role: execRole,
      perms: "View Only",
      color: "info"
    }]);
    setExecEmpId(""); setExecName(""); setExecRole(""); setExecPassword("");
    setShowExecModal(false);
  };

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    proposeAddBucket(name.trim(), range.trim() || "Custom DPD");
    setName("");
    setRange("");
    setShowAddModal(false);
  };

  return (
    <div>
      <PageHeader
        eyebrow="Channel Governance & Policy Settings"
        title="Configure Centralized Policy Engine Parameters."
        description="All governance settings are versioned, auditable, and require CEO/COO sign-off before taking effect in the master rulebook."
      />

      {/* Add Bucket Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="w-full max-w-md rounded-xl border border-border bg-surface p-6 shadow-2xl animate-in fade-in zoom-in-95">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-[16px] font-semibold">Propose New DPD Bucket</h3>
              <button onClick={() => setShowAddModal(false)} className="text-muted-foreground hover:text-foreground">
                ✕
              </button>
            </div>
            <form onSubmit={handleAdd} className="space-y-4">
              <div>
                <label className="mb-1 block text-[11.5px] font-medium text-muted-foreground">
                  Bucket Name (e.g. Pre-Collection DPD -3)
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Pre-Collection DPD -3"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full rounded-lg border border-border bg-surface-2/60 px-3.5 py-2 text-[13px] outline-none focus:border-primary"
                />
              </div>
              <div>
                <label className="mb-1 block text-[11.5px] font-medium text-muted-foreground">
                  DPD Range (e.g. -3 to -1 DPD)
                </label>
                <input
                  type="text"
                  placeholder="e.g. -3 to -1 DPD"
                  value={range}
                  onChange={(e) => setRange(e.target.value)}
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

      {/* Onboard Executive Modal */}
      {showExecModal && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="w-full max-w-md rounded-xl border border-border bg-surface p-6 shadow-2xl animate-in fade-in zoom-in-95">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-[16px] font-semibold">Onboard New Executive</h3>
              <button onClick={() => setShowExecModal(false)} className="text-muted-foreground hover:text-foreground">
                ✕
              </button>
            </div>
            <form onSubmit={handleAddExec} className="space-y-4">
              <div>
                <label className="mb-1 block text-[11.5px] font-medium text-muted-foreground">
                  Employee ID
                </label>
                <input
                  type="text"
                  placeholder="e.g. EMP-004"
                  value={execEmpId}
                  onChange={(e) => setExecEmpId(e.target.value)}
                  className="w-full rounded-lg border border-border bg-surface-2/60 px-3.5 py-2 text-[13px] outline-none focus:border-primary"
                />
              </div>
              <div>
                <label className="mb-1 block text-[11.5px] font-medium text-muted-foreground">
                  Full Name
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Aditi Rao"
                  value={execName}
                  onChange={(e) => setExecName(e.target.value)}
                  className="w-full rounded-lg border border-border bg-surface-2/60 px-3.5 py-2 text-[13px] outline-none focus:border-primary"
                />
              </div>
              <div>
                <label className="mb-1 block text-[11.5px] font-medium text-muted-foreground">
                  Governance Role
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Compliance Officer"
                  value={execRole}
                  onChange={(e) => setExecRole(e.target.value)}
                  className="w-full rounded-lg border border-border bg-surface-2/60 px-3.5 py-2 text-[13px] outline-none focus:border-primary"
                />
              </div>
              <div>
                <label className="mb-1 block text-[11.5px] font-medium text-muted-foreground">
                  Temporary Password
                </label>
                <input
                  type="password"
                  required
                  placeholder="••••••••"
                  value={execPassword}
                  onChange={(e) => setExecPassword(e.target.value)}
                  className="w-full rounded-lg border border-border bg-surface-2/60 px-3.5 py-2 text-[13px] outline-none focus:border-primary"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowExecModal(false)}
                  className="rounded-lg border border-border px-4 py-2 text-[12.5px] font-medium hover:bg-surface-2"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-lg bg-primary px-4 py-2 text-[12.5px] font-semibold text-primary-foreground hover:brightness-110"
                >
                  Create Account
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Detail Modals */}
      {activeModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="w-full max-w-3xl max-h-[85vh] overflow-y-auto rounded-xl border border-border bg-surface p-6 shadow-2xl animate-in fade-in zoom-in-95">
            <div className="mb-6 flex items-center justify-between">
              <h3 className="text-[18px] font-bold">{activeModal}</h3>
              <button onClick={() => setActiveModal(null)} className="text-muted-foreground hover:text-foreground">
                ✕
              </button>
            </div>
            
            {activeModal === "Organization & DPD Stages" && (
              <div className="space-y-4">
                <p className="text-[13px] text-muted-foreground">
                  This table shows all historical and currently active DPD lifecycle stages configured in the system.
                </p>
                <div className="rounded-lg border border-border bg-surface-2/40 overflow-hidden">
                  <table className="w-full text-left text-[12.5px]">
                    <thead className="bg-surface-2/80 text-muted-foreground text-[11px] uppercase tracking-wider">
                      <tr>
                        <th className="px-4 py-3 font-medium">Bucket Stage</th>
                        <th className="px-4 py-3 font-medium">DPD Range</th>
                        <th className="px-4 py-3 font-medium">Status</th>
                        <th className="px-4 py-3 font-medium">Active Dates</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                      {buckets.map(b => (
                        <tr key={b.id}>
                          <td className="px-4 py-3 font-semibold">{b.name}</td>
                          <td className="px-4 py-3 text-muted-foreground">{b.range}</td>
                          <td className="px-4 py-3">
                            <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-surface-2/50 px-2 py-0.5 text-[10.5px] font-medium text-success">
                              <StatusDot tone="success" /> Active
                            </span>
                          </td>
                          <td className="px-4 py-3 text-muted-foreground">Jan 1, 2026 - Present</td>
                        </tr>
                      ))}
                      <tr>
                        <td className="px-4 py-3 font-semibold text-muted-foreground">Pre-Writeoff</td>
                        <td className="px-4 py-3 text-muted-foreground">300+ DPD</td>
                        <td className="px-4 py-3">
                          <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-surface-2/50 px-2 py-0.5 text-[10.5px] font-medium text-destructive">
                            <StatusDot tone="destructive" /> Deleted
                          </span>
                        </td>
                        <td className="px-4 py-3 text-muted-foreground">Nov 12, 2024 - Dec 31, 2025</td>
                      </tr>
                      <tr>
                        <td className="px-4 py-3 font-semibold text-muted-foreground">Special Nudge</td>
                        <td className="px-4 py-3 text-muted-foreground">15 - 20 DPD</td>
                        <td className="px-4 py-3">
                          <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-surface-2/50 px-2 py-0.5 text-[10.5px] font-medium text-destructive">
                            <StatusDot tone="destructive" /> Deleted
                          </span>
                        </td>
                        <td className="px-4 py-3 text-muted-foreground">Aug 5, 2025 - Oct 10, 2025</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
            )}
            {activeModal === "Channel Time Windows" && (
              <div className="space-y-4">
                <p className="text-[13px] text-muted-foreground">
                  Global allowed windows for outbound communication based on local regulations (e.g. TRAI) and DND (Do Not Disturb) policies.
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {[
                    { k: "Push App", v: "08:00 → 21:00", days: "Mon - Sun", dnd: "No push notifications between 9 PM and 8 AM" },
                    { k: "SMS", v: "09:00 → 20:00", days: "Mon - Sun", dnd: "TRAI NCPR scrub required" },
                    { k: "Email", v: "07:00 → 22:00", days: "Mon - Sun", dnd: "Marketing block 10 PM to 7 AM" },
                    { k: "OBD Call", v: "10:00 → 18:00", days: "Mon - Sat", dnd: "Strict TRAI scrubbing (No Sundays)" },
                    { k: "Manual Call", v: "09:30 → 18:30", days: "Mon - Sat", dnd: "Agent shifts governed (No Sundays)" },
                    { k: "WhatsApp Msg", v: "08:30 → 20:30", days: "Mon - Sun", dnd: "Meta business 24hr window applies" },
                    { k: "WhatsApp Call", v: "09:30 → 18:00", days: "Mon - Sat", dnd: "Voice limits per user per day" },
                  ].map((w) => (
                    <div key={w.k} className="rounded-lg border border-border bg-surface-2/40 p-4">
                      <div className="text-[12.5px] font-bold text-primary">{w.k}</div>
                      <div className="mt-2 font-mono text-[14px] font-semibold">{w.v}</div>
                      <div className="mt-1 flex items-center gap-2 text-[11px] text-muted-foreground">
                        <Calendar className="h-3 w-3" /> {w.days}
                      </div>
                      <div className="mt-2 border-t border-border pt-2 text-[10.5px] italic text-muted-foreground">
                        {w.dnd}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {activeModal === "Holiday & Regulatory Rules" && (
              <div className="space-y-6">
                <div>
                  <h4 className="text-[14px] font-semibold mb-2">Regulatory & Compliance Directives</h4>
                  <div className="space-y-2">
                    <div className="flex items-start gap-3 rounded-lg border border-border bg-surface-2/40 p-3">
                      <ShieldAlert className="h-4 w-4 text-warning mt-0.5" />
                      <div>
                        <div className="text-[12.5px] font-semibold">TRAI NCPR (DND) Scrubbing</div>
                        <div className="text-[11.5px] text-muted-foreground mt-0.5">All SMS and Voice (OBD) traffic must be scrubbed against the National Customer Preference Register. Overrides local rulebook.</div>
                      </div>
                    </div>
                    <div className="flex items-start gap-3 rounded-lg border border-border bg-surface-2/40 p-3">
                      <ShieldAlert className="h-4 w-4 text-warning mt-0.5" />
                      <div>
                        <div className="text-[12.5px] font-semibold">RBI Fair Practices Code</div>
                        <div className="text-[11.5px] text-muted-foreground mt-0.5">No calling before 08:00 or after 19:00. No calls on public holidays for retail recovery.</div>
                      </div>
                    </div>
                  </div>
                </div>

                <div>
                  <h4 className="text-[14px] font-semibold mb-2">Upcoming Communication Blackouts (Holidays)</h4>
                  <div className="rounded-lg border border-border bg-surface-2/40 overflow-hidden">
                    <table className="w-full text-left text-[12.5px]">
                      <thead className="bg-surface-2/80 text-muted-foreground text-[11px] uppercase tracking-wider">
                        <tr>
                          <th className="px-4 py-3 font-medium">Date</th>
                          <th className="px-4 py-3 font-medium">Event / Holiday</th>
                          <th className="px-4 py-3 font-medium">Region</th>
                          <th className="px-4 py-3 font-medium">Impact</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-border">
                        <tr>
                          <td className="px-4 py-3 font-semibold text-destructive">Aug 15, 2026</td>
                          <td className="px-4 py-3">Independence Day</td>
                          <td className="px-4 py-3">National</td>
                          <td className="px-4 py-3 text-muted-foreground">Complete Voice/SMS Blackout</td>
                        </tr>
                        <tr>
                          <td className="px-4 py-3 font-semibold text-destructive">Oct 2, 2026</td>
                          <td className="px-4 py-3">Gandhi Jayanti</td>
                          <td className="px-4 py-3">National</td>
                          <td className="px-4 py-3 text-muted-foreground">Complete Voice/SMS Blackout</td>
                        </tr>
                        <tr>
                          <td className="px-4 py-3 font-semibold text-warning">Oct 24, 2026</td>
                          <td className="px-4 py-3">Diwali</td>
                          <td className="px-4 py-3">National</td>
                          <td className="px-4 py-3 text-muted-foreground">No Manual/OBD Calls</td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}

            {activeModal === "7 Supported Channels" && (
              <div className="space-y-4">
                <p className="text-[13px] text-muted-foreground">
                  Configuration parameters for the 7 official outbound communication channels governed by this platform.
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {[
                    { name: "Push App", desc: "Digital in-app notification", limits: "Max 3/day", priority: "Low" },
                    { name: "SMS", desc: "Text message with DLT templates", limits: "Max 2/day", priority: "Medium" },
                    { name: "Email", desc: "Detailed HTML payment link", limits: "Max 1/day", priority: "Low" },
                    { name: "WhatsApp Msg", desc: "Verified business API nudge", limits: "Max 2/day", priority: "Medium" },
                    { name: "OBD Call", desc: "Automated voice blast", limits: "Max 1/day", priority: "High" },
                    { name: "WhatsApp Call", desc: "VoIP call via WA Business", limits: "Max 1/day", priority: "High" },
                    { name: "Manual Call", desc: "Agent-initiated dialer call", limits: "Max 2/day", priority: "Critical" },
                  ].map((ch) => (
                    <div key={ch.name} className="flex items-start gap-3 rounded-lg border border-border bg-surface-2/40 p-4">
                      <div className="mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-lg border border-border bg-surface-2">
                        <MessageSquare className="h-4 w-4 text-primary" />
                      </div>
                      <div>
                        <div className="text-[13px] font-bold text-foreground">{ch.name}</div>
                        <div className="text-[11.5px] text-muted-foreground">{ch.desc}</div>
                        <div className="mt-2 flex gap-2">
                          <span className="rounded-full bg-surface-2 px-2 py-0.5 text-[10px] font-semibold uppercase border border-border">{ch.limits}</span>
                          <span className="rounded-full bg-surface-2 px-2 py-0.5 text-[10px] font-semibold uppercase border border-border">Priority: {ch.priority}</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {activeModal === "Executive Roles & Sign-Offs" && (
              <div className="space-y-6">
                <p className="text-[13px] text-muted-foreground">
                  Role-Based Access Control (RBAC) and executive governance hierarchy for approving master rulebook changes.
                </p>
                <div className="rounded-lg border border-border bg-surface-2/40 overflow-hidden">
                  <table className="w-full text-left text-[12.5px]">
                    <thead className="bg-surface-2/80 text-muted-foreground text-[11px] uppercase tracking-wider">
                      <tr>
                        <th className="px-4 py-3 font-medium">Executive Name</th>
                        <th className="px-4 py-3 font-medium">Role</th>
                        <th className="px-4 py-3 font-medium">Permissions</th>
                        <th className="px-4 py-3 font-medium">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                      {executives.map(ex => (
                        <tr key={ex.id}>
                          <td className="px-4 py-3 font-semibold flex items-center gap-2">
                            <div className={`h-6 w-6 rounded-full bg-${ex.color}/20 text-${ex.color} grid place-items-center text-[10px] font-bold`}>{ex.initials}</div>
                            {ex.name}
                          </td>
                          <td className="px-4 py-3 text-muted-foreground font-semibold">{ex.role}</td>
                          <td className="px-4 py-3 text-muted-foreground">{ex.perms}</td>
                          <td className="px-4 py-3 text-success font-medium">Active</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <div className="flex justify-end">
                  <button 
                    onClick={() => setShowExecModal(true)}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-surface-2 px-4 py-2 text-[12px] font-semibold text-foreground hover:bg-surface-2/80 transition border border-border"
                  >
                    <Plus className="h-3.5 w-3.5" /> Onboard New Executive
                  </button>
                </div>
              </div>
            )}

            {activeModal === "Audit & Versioning Logs" && (
              <div className="space-y-4">
                <div className="flex items-center justify-between mb-2">
                  <p className="text-[13px] text-muted-foreground">
                    Immutable cryptographic audit trail of all executive approvals and rulebook deployments.
                  </p>
                  <button className="text-[12px] font-semibold text-primary hover:underline">Export CSV Log</button>
                </div>
                <div className="space-y-3">
                  {[
                    { action: "PUBLISHED VERSION v2.2", bucket: "B0 Stage", by: "Satya Reddy (COO)", date: "2 hours ago", status: "Success" },
                    { action: "ROLLED BACK to v1.0", bucket: "M2 Stage", by: "Satya Reddy (COO)", date: "1 day ago", status: "Success" },
                    { action: "PROPOSED DELETION", bucket: "B3 (M1)", by: "Agent 2 (Lead)", date: "2 days ago", status: "Pending" },
                    { action: "PUBLISHED VERSION v1.1", bucket: "B-1 Stage", by: "Agent 1 (VP)", date: "3 days ago", status: "Success" },
                    { action: "SYSTEM LOGIN (SSO)", bucket: "Auth", by: "Satya Reddy (COO)", date: "3 days ago", status: "Success" },
                  ].map((log, i) => (
                    <div key={i} className="flex items-center justify-between p-3 rounded-lg border border-border bg-surface-2/30">
                      <div className="flex items-center gap-3">
                        <KeyRound className="h-4 w-4 text-muted-foreground" />
                        <div>
                          <div className="text-[12.5px] font-bold">{log.action} <span className="font-normal text-muted-foreground ml-1">· {log.bucket}</span></div>
                          <div className="text-[11px] text-muted-foreground mt-0.5">Executed by {log.by}</div>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className={`text-[11.5px] font-semibold ${log.status === "Success" ? "text-success" : "text-warning"}`}>{log.status}</div>
                        <div className="text-[10.5px] text-muted-foreground mt-0.5">{log.date}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      <Section>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {groups.map((g) => (
            <Panel 
              key={g.title} 
              className="group p-5 transition hover:-translate-y-0.5 hover:border-primary/40 cursor-pointer"
              onClick={() => setActiveModal(g.title)}
            >
              <div className="mb-4 flex items-center gap-3">
                <div className="grid h-9 w-9 place-items-center rounded-lg border border-border bg-surface-2/60 group-hover:bg-primary/10 transition-colors">
                  <g.icon className="h-4 w-4 text-primary" />
                </div>
                <div className="flex-1">
                  <div className="text-[13.5px] font-semibold">{g.title}</div>
                  <div className="text-[11.5px] text-muted-foreground">{g.desc}</div>
                </div>
              </div>
              <div className="flex items-center justify-between border-t border-border pt-3 text-[11px] text-muted-foreground">
                <span className="inline-flex items-center gap-1.5"><StatusDot tone="success" /> Active Rulebook</span>
                <span>Click to view details</span>
              </div>
            </Panel>
          ))}
        </div>

        {/* Dynamic DPD Buckets Governance Panel */}
        <Panel className="mt-6 p-5">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <div className="text-[10.5px] font-semibold uppercase tracking-[0.18em] text-muted-foreground">DPD Bucket Management & Governance</div>
              <div className="text-[15px] font-semibold">Active Lifecycle Buckets ({buckets.length})</div>
            </div>
            <button
              onClick={() => setShowAddModal(true)}
              className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-3 py-1.5 text-[12px] font-semibold text-primary-foreground hover:brightness-110 transition"
            >
              <Plus className="h-3.5 w-3.5" /> Add New Bucket
            </button>
          </div>

          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
            {buckets.map((b) => (
              <div
                key={b.id}
                className={`group flex items-center justify-between rounded-lg border border-border bg-surface-2/40 p-3 transition hover:border-primary/40 ${
                  b.status === "Pending Deletion" ? "bg-destructive/10 border-destructive/30" : ""
                }`}
              >
                <div>
                  <div className="text-[13px] font-semibold flex items-center gap-1.5">
                    <span>{b.name}</span>
                    {b.status === "Pending Deletion" && (
                      <span className="rounded bg-destructive/20 px-1 py-0.5 text-[9px] font-bold text-destructive">
                        Pending COO
                      </span>
                    )}
                  </div>
                  <div className="text-[11px] text-muted-foreground">{b.range}</div>
                </div>
                <button
                  onClick={() => proposeDeleteBucket(b.id)}
                  className="inline-flex items-center gap-1 rounded-md border border-destructive/40 bg-destructive/10 px-2 py-1 text-[11px] font-medium text-destructive hover:bg-destructive/20 transition shrink-0"
                  title={`Propose Deletion of Bucket '${b.name}' for COO Sign-Off`}
                >
                  <Trash2 className="h-3 w-3" />
                  <span>Delete</span>
                </button>
              </div>
            ))}
          </div>
        </Panel>

        <Panel className="mt-6 p-5">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <div className="text-[10.5px] font-semibold uppercase tracking-[0.18em] text-muted-foreground">7 Channel Governance Windows</div>
              <div className="text-[15px] font-semibold">Official Policy Schedule · Default Windows</div>
            </div>
            <button className="rounded-md border border-border bg-surface-2/60 px-2.5 py-1.5 text-[11.5px] font-medium">Edit Windows</button>
          </div>
          <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
            {[
              { k: "Push App", v: "08:00 → 21:00" },
              { k: "SMS", v: "09:00 → 20:00" },
              { k: "Email", v: "07:00 → 22:00" },
              { k: "OBD Call", v: "10:00 → 18:00" },
              { k: "Manual Call", v: "09:30 → 18:30" },
              { k: "WhatsApp Msg", v: "08:30 → 20:30" },
              { k: "WhatsApp Call", v: "09:30 → 18:00" },
            ].map((w) => (
              <div key={w.k} className="rounded-lg border border-border bg-surface-2/40 p-3">
                <div className="text-[10.5px] font-semibold uppercase tracking-[0.18em] text-muted-foreground">{w.k}</div>
                <div className="mt-1 font-mono text-[13.5px]">{w.v}</div>
              </div>
            ))}
          </div>
        </Panel>
      </Section>
      <div className="h-10" />
    </div>
  );
}
