import { useState } from "react";
import { Link } from "react-router-dom";
import { PageHeader, Section, Panel, StatusDot } from "@/components/app/primitives";
import { Search, Filter, Plus, ChevronDown, ArrowUpDown, X, Mail, Bell, MessageSquare, Info, ShieldCheck, User } from "lucide-react";
import { usePolicyStore } from "@/lib/policy-store";

// Extended policies data with channel template details
const policies = [
  {
    id: "POL-DPD-01",
    name: "-B1 · Prior Day Soft Push Nudge",
    cat: "-B1",
    ver: "v4",
    status: "Published",
    owner: "Agent 2 (CEO Office)",
    updated: "2 hr ago",
    approvals: "CEO Signed",
    description: "Gentle pre-due notification sent 24 hours prior to the official due date to encourage early payment and maintain clean repayment records.",
    templates: {
      push: {
        title: "Upcoming Payment Reminder",
        body: "Hi {{name}}, your payment is due tomorrow. Complete it today to maintain your credit score."
      },
      sms: {
        dltId: "DLT-110716892",
        template: "Dear {{name}}, your loan payment of {{amount}} is due tomorrow. Pay now at {{link}} to avoid penalties. - Vaibhav Vyapaar"
      }
    }
  },
  {
    id: "POL-DPD-02",
    name: "B0 · Due Date Multi-Channel Alert",
    cat: "B0",
    ver: "v14",
    status: "Published",
    owner: "Agent 2 (CEO Office)",
    updated: "2 hr ago",
    approvals: "CEO Signed",
    description: "Official payment due date communication strategy. Combines instant push notification, high-priority SMS alerts, and email notifications.",
    templates: {
      push: {
        title: "Payment Due Today",
        body: "Hi {{name}}, your payment of {{amount}} is due today. Tap here to complete it instantly."
      },
      sms: {
        dltId: "DLT-110716895",
        template: "Dear {{name}}, your payment for Loan {{loan_id}} is due today. Pay securely now: {{link}} - Vaibhav Vyapaar"
      },
      email: {
        subject: "Action Required: Your Payment is Due Today",
        body: "Dear {{name}},\n\nThis is a friendly reminder that your loan payment of {{amount}} is due today. Please log in to your account and pay to avoid late fees.\n\nSecure Payment Link: {{link}}\n\nWarm regards,\nVaibhav Vyapaar Team"
      }
    }
  },
  {
    id: "POL-DPD-03",
    name: "B1 · Early Digital Channel Priority",
    cat: "B1",
    ver: "v8",
    status: "Published",
    owner: "Satya Reddy (COO)",
    updated: "6 hr ago",
    approvals: "COO Signed",
    description: "For accounts 1 to 7 days past due. Focuses on low-friction digital communications (WhatsApp and SMS) before engaging calling agents.",
    templates: {
      push: {
        title: "Payment Overdue (1-7 DPD)",
        body: "Your payment is overdue. Pay now to stop late fees from accumulating."
      },
      sms: {
        dltId: "DLT-110716899",
        template: "Alert: Your loan payment is overdue by {{dpd}} days. Tap to clear: {{link}} - Vaibhav Vyapaar"
      },
      email: {
        subject: "Overdue Notice: Loan Payment Delayed",
        body: "Dear {{name}},\n\nYour payment for Loan {{loan_id}} is currently {{dpd}} days overdue. Late fee charges are now active on your account.\n\nPay immediately: {{link}}\n\nBest,\nCollections Desk"
      }
    }
  },
  {
    id: "POL-DPD-04",
    name: "B2 · Mid-Stage Escalation Call Cadence",
    cat: "B2",
    ver: "v11",
    status: "Published",
    owner: "Agent 1 (Policy Head)",
    updated: "1 day ago",
    approvals: "CEO Signed",
    description: "For accounts 8 to 15 days past due. Escalates to automated OBD calls (IVR reminder sequence) and detailed email reminders.",
    templates: {
      sms: {
        dltId: "DLT-110716904",
        template: "Urgent: Payment is overdue by {{dpd}} days. Contact support immediately or pay at {{link}} - Vaibhav Vyapaar"
      },
      email: {
        subject: "Urgent Attention: Payment Delayed by {{dpd}} Days",
        body: "Dear {{name}},\n\nWe have not received payment for your account, which is now {{dpd}} days overdue. Please clear this immediately to prevent negative credit bureau reports.\n\nPayment Link: {{link}}\n\nRegards,\nCompliance Desk"
      }
    }
  },
  {
    id: "POL-DPD-05",
    name: "B3 · Risk-Based OBD Call Trigger",
    cat: "B3",
    ver: "v6",
    status: "Published",
    owner: "V. Kapoor (Strategy)",
    updated: "3 hr ago",
    approvals: "CEO Signed",
    description: "For accounts 16 to 30 days past due. Automatically triggers OBD calls during optimal hours (10:00 AM - 6:00 PM) based on customer risk segments.",
    templates: {
      sms: {
        dltId: "DLT-110716908",
        template: "Final Notice: Avoid legal escalation. Pay your overdue amount of {{amount}} today at {{link}} - Vaibhav Vyapaar"
      },
      email: {
        subject: "Final Notice: Overdue Payment Escalation",
        body: "Dear {{name}},\n\nYour account is now {{dpd}} days past due. This is a final reminder to clear your balance of {{amount}} to avoid further recovery actions.\n\nPay Link: {{link}}"
      }
    }
  },
  {
    id: "POL-DPD-06",
    name: "B1 (M1) · Intensive WhatsApp Sequencer",
    cat: "B1 (M1)",
    ver: "v22",
    status: "Review",
    owner: "V. Kapoor (Strategy)",
    updated: "3 hr ago",
    approvals: "Pending CEO",
    description: "For accounts entering Month 1 Cycle (31 to 37 DPD). Utilizes intensive rich media WhatsApp message flows containing PDF payment slips.",
    templates: {
      sms: {
        dltId: "DLT-110716912",
        template: "Month 1 Overdue Notice. Payment slip sent to WhatsApp. Pay now: {{link}} - Vaibhav Vyapaar"
      }
    }
  },
  {
    id: "POL-DPD-07",
    name: "B2 (M1) · Manual Agent Calling Matrix",
    cat: "B2 (M1)",
    ver: "v5",
    status: "Draft",
    owner: "A. Bansal (Risk Lead)",
    updated: "8 hr ago",
    approvals: "In Review",
    description: "For accounts 38 to 45 days past due. Allocates the account directly to secondary telecalling agents with automated dialer rules.",
    templates: {} // No digital templates (Call only)
  },
  {
    id: "POL-DPD-08",
    name: "B3 (M1) · Supervisor Allocation Escalation",
    cat: "B3 (M1)",
    ver: "v9",
    status: "Published",
    owner: "Satya Reddy (COO)",
    updated: "1 day ago",
    approvals: "COO Signed",
    description: "For accounts 46 to 60 days past due. Escaped accounts are assigned to collection supervisors for direct phone negotiation.",
    templates: {}
  },
  {
    id: "POL-DPD-09",
    name: "M2 · Legal Notice Warning Draft",
    cat: "M2",
    ver: "v7",
    status: "Published",
    owner: "P. Rao (Legal Head)",
    updated: "2 days ago",
    approvals: "COO Signed",
    description: "For accounts 61 to 90 days past due. Drafts and sends a formal legal demand pre-notice warning via registered Email and SMS.",
    templates: {
      sms: {
        dltId: "DLT-110716918",
        template: "LEGAL NOTICE WARNING: Your case is being evaluated for arbitration. Pay immediately: {{link}} - Vaibhav Vyapaar"
      },
      email: {
        subject: "Pre-Litigation Arbitration Warning Notice",
        body: "Dear {{name}},\n\nThis is a formal warning that your loan account is now {{dpd}} days overdue. We are preparing to initiate arbitration proceedings under Section 17. Please pay immediately to cease this action.\n\nLink: {{link}}"
      }
    }
  },
  {
    id: "POL-DPD-10",
    name: "M3 · Field Agent Assignment Protocol",
    cat: "M3",
    ver: "v10",
    status: "Published",
    owner: "P. Rao (Legal Head)",
    updated: "2 days ago",
    approvals: "COO Signed",
    description: "For accounts 91 to 120 days past due. Dispatches field executives for in-person address verification and payment collection.",
    templates: {
      email: {
        subject: "Field Visit Scheduled - Loan Overdue",
        body: "Dear {{name}},\n\nA field verification executive has been assigned to visit your registered home/work address to collect the overdue payment."
      }
    }
  },
  {
    id: "POL-DPD-11",
    name: "M4 · Asset Verification Check",
    cat: "M4",
    ver: "v12",
    status: "Published",
    owner: "K. Nair (Governance)",
    updated: "4 days ago",
    approvals: "CEO Signed",
    description: "For accounts 121 to 150 days past due. Starts legal checks on customer assets for court-directed attachment processes.",
    templates: {}
  },
  {
    id: "POL-DPD-12",
    name: "M5 · Arbitration Notice Routing Rule",
    cat: "M5",
    ver: "v3",
    status: "Published",
    owner: "K. Nair (Governance)",
    updated: "5 days ago",
    approvals: "COO Signed",
    description: "For accounts 151 to 180 days past due. Formally issues the official Arbitration Notice to the customer via legal partners.",
    templates: {
      email: {
        subject: "FORMAL NOTICE OF ARBITRATION PROCEEDINGS",
        body: "Dear {{name}},\n\nPlease find attached the official Arbitration Notice for recovery of loan balance {{amount}}. The arbitrator has scheduled your hearing."
      }
    }
  },
  {
    id: "POL-DPD-13",
    name: "M6 · Infrotech Partner Allocation Handoff",
    cat: "M6",
    ver: "v15",
    status: "Published",
    owner: "K. Nair (Governance)",
    updated: "6 days ago",
    approvals: "CEO Signed",
    description: "For accounts 181 to 210 days past due. Prepares and hands over customer dossiers to recovery partners (INFROTECH).",
    templates: {}
  },
  {
    id: "POL-DPD-14",
    name: "FROSIGHT · Recovery Agency Allocation Schedule",
    cat: "FROSIGHT",
    ver: "v16",
    status: "Published",
    owner: "K. Nair (Governance)",
    updated: "2 days ago",
    approvals: "CEO Signed",
    description: "Accounts past 210 DPD routed to FROSIGHT agency. Follows strict external partner guidelines for daily calling and settlement negotiation.",
    templates: {}
  },
  {
    id: "POL-DPD-15",
    name: "INFROTECH · Specialized Litigation Case Filing",
    cat: "INFROTECH",
    ver: "v18",
    status: "Published",
    owner: "P. Rao (Legal Head)",
    updated: "2 days ago",
    approvals: "COO Signed",
    description: "Accounts past 210 DPD routed to INFROTECH. Triggers civil suit filing, summons dispatch, and execution application processing.",
    templates: {}
  }
];

const tones: Record<string, "success" | "info" | "warning" | "destructive" | "muted"> = {
  Published: "success",
  Scheduled: "info",
  Draft: "muted",
  Review: "warning",
  Paused: "destructive",
};

export default function PolicyLibrary() {
  const { buckets } = usePolicyStore();
  
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [dpdFilter, setDpdFilter] = useState("All");
  
  const [sortBy, setSortBy] = useState<"id" | "name" | "cat" | "ver" | "updated">("id");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("asc");
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 5;

  const [statusMenuOpen, setStatusMenuOpen] = useState(false);
  const [dpdMenuOpen, setDpdMenuOpen] = useState(false);
  
  // Selected policy for details Modal
  const [selectedPolicy, setSelectedPolicy] = useState<typeof policies[0] | null>(null);

  // Filter
  const filtered = policies.filter((p) => {
    const matchesSearch =
      p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.owner.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesStatus = statusFilter === "All" || p.status === statusFilter;
    const matchesDpd = dpdFilter === "All" || p.cat.toLowerCase() === dpdFilter.toLowerCase();

    return matchesSearch && matchesStatus && matchesDpd;
  });

  // Sort
  const sorted = [...filtered].sort((a, b) => {
    const aVal = a[sortBy].toLowerCase();
    const bVal = b[sortBy].toLowerCase();
    if (aVal < bVal) return sortOrder === "asc" ? -1 : 1;
    if (aVal > bVal) return sortOrder === "asc" ? 1 : -1;
    return 0;
  });

  // Paginate
  const totalCount = sorted.length;
  const totalPages = Math.ceil(totalCount / pageSize);
  const paginated = sorted.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  const toggleSort = (field: "id" | "name" | "cat" | "ver" | "updated") => {
    if (sortBy === field) {
      setSortOrder(sortOrder === "asc" ? "desc" : "asc");
    } else {
      setSortBy(field);
      setSortOrder("asc");
    }
    setCurrentPage(1);
  };

  const uniqueDpdStages = Array.from(new Set(policies.map((p) => p.cat)));

  return (
    <div>
      <PageHeader
        eyebrow="Centralized Policy Repository · Single Source of Truth"
        title={`${totalCount} Governed Collection Policies`}
        description={`Search, inspect, version, and govern official communication policies across all ${buckets.length} active stages of the collection lifecycle.`}
        actions={
          <>
            <button 
              onClick={() => {
                setDpdMenuOpen(!dpdMenuOpen);
                setStatusMenuOpen(false);
              }} 
              className="inline-flex items-center gap-2 rounded-lg border border-border bg-surface-2/60 px-3.5 py-2 text-[12.5px] font-medium transition hover:bg-surface-2"
            >
              <Filter className="h-3.5 w-3.5" /> DPD Bucket Filter
            </button>
            <Link to="/app/designer" className="inline-flex items-center gap-2 rounded-lg bg-gradient-to-b from-primary to-primary/85 px-3.5 py-2 text-[12.5px] font-semibold text-primary-foreground shadow-[0_10px_30px_-10px_var(--color-primary)]">
              <Plus className="h-3.5 w-3.5" /> Define New Policy
            </Link>
          </>
        }
      />

      <Section>
        {/* Filter bar */}
        <Panel className="mb-5 flex flex-col gap-3 p-3 lg:flex-row lg:items-center">
          <div className="flex flex-1 items-center gap-2 rounded-lg border border-border bg-surface-2/60 px-3 py-2">
            <Search className="h-3.5 w-3.5 text-muted-foreground" />
            <input
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setCurrentPage(1);
              }}
              placeholder="Search policies by DPD bucket, rule ID, channel, executive owner…"
              className="flex-1 bg-transparent text-[13px] outline-none placeholder:text-muted-foreground/70"
            />
          </div>
          <div className="flex flex-wrap items-center gap-2 relative">
            {/* DPD Stage Dropdown */}
            <div className="relative">
              <button
                onClick={() => {
                  setDpdMenuOpen(!dpdMenuOpen);
                  setStatusMenuOpen(false);
                }}
                className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-surface-2/60 px-3 py-2 text-[12px] font-medium text-muted-foreground transition hover:text-foreground"
              >
                {`DPD Stage · ${dpdFilter}`}
                <ChevronDown className="h-3 w-3" />
              </button>
              {dpdMenuOpen && (
                <div 
                  className="absolute right-0 mt-1 z-20 w-48 rounded-lg border border-border bg-popover p-1 shadow-lg overflow-y-auto hide-scrollbar"
                  style={{ maxHeight: '200px', scrollbarWidth: 'none', msOverflowStyle: 'none' }}
                >
                  <style>{`
                    .hide-scrollbar::-webkit-scrollbar {
                      display: none;
                    }
                  `}</style>
                  <button
                    onClick={() => {
                      setDpdFilter("All");
                      setDpdMenuOpen(false);
                      setCurrentPage(1);
                    }}
                    className="w-full text-left rounded-md px-2.5 py-1.5 text-[12.5px] hover:bg-accent/40"
                  >
                    All Stages
                  </button>
                  {uniqueDpdStages.map((stage) => (
                    <button
                      key={stage}
                      onClick={() => {
                        setDpdFilter(stage);
                        setDpdMenuOpen(false);
                        setCurrentPage(1);
                      }}
                      className="w-full text-left rounded-md px-2.5 py-1.5 text-[12.5px] hover:bg-accent/40"
                    >
                      {stage}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Status Dropdown */}
            <div className="relative">
              <button
                onClick={() => {
                  setStatusMenuOpen(!statusMenuOpen);
                  setDpdMenuOpen(false);
                }}
                className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-surface-2/60 px-3 py-2 text-[12px] font-medium text-muted-foreground transition hover:text-foreground"
              >
                {`Status · ${statusFilter}`}
                <ChevronDown className="h-3 w-3" />
              </button>
              {statusMenuOpen && (
                <div className="absolute right-0 mt-1 z-20 w-40 rounded-lg border border-border bg-popover p-1 shadow-lg">
                  {["All", "Published", "Review", "Draft"].map((status) => (
                    <button
                      key={status}
                      onClick={() => {
                        setStatusFilter(status);
                        setStatusMenuOpen(false);
                        setCurrentPage(1);
                      }}
                      className="w-full text-left rounded-md px-2.5 py-1.5 text-[12.5px] hover:bg-accent/40"
                    >
                      {status}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Reset Filters */}
            {(statusFilter !== "All" || dpdFilter !== "All" || searchQuery) && (
              <button
                onClick={() => {
                  setStatusFilter("All");
                  setDpdFilter("All");
                  setSearchQuery("");
                  setCurrentPage(1);
                }}
                className="text-[12px] text-primary/95 font-medium hover:underline px-2"
              >
                Clear Filters
              </button>
            )}
          </div>
        </Panel>

        <Panel className="overflow-hidden">
          <div className="hidden grid-cols-[120px_1fr_120px_80px_120px_160px_110px_70px] gap-4 border-b border-border px-5 py-3 text-[10.5px] font-semibold uppercase tracking-[0.16em] text-muted-foreground lg:grid select-none">
            <span 
              onClick={() => toggleSort("id")}
              className="inline-flex items-center gap-1 cursor-pointer hover:text-foreground transition"
            >
              Policy ID <ArrowUpDown className="h-3 w-3" />
            </span>
            <span 
              onClick={() => toggleSort("name")}
              className="inline-flex items-center gap-1 cursor-pointer hover:text-foreground transition"
            >
              Official Policy Title <ArrowUpDown className="h-3 w-3" />
            </span>
            <span 
              onClick={() => toggleSort("cat")}
              className="inline-flex items-center gap-1 cursor-pointer hover:text-foreground transition"
            >
              DPD Stage <ArrowUpDown className="h-3 w-3" />
            </span>
            <span>Version</span>
            <span>State</span>
            <span>Executive Owner</span>
            <span>Governance</span>
            <span className="text-right">Action</span>
          </div>

          <ul className="divide-y divide-border">
            {paginated.length === 0 ? (
              <li className="p-8 text-center text-[13px] text-muted-foreground">
                No matching policies found.
              </li>
            ) : (
              paginated.map((p) => (
                <li
                  key={p.id}
                  className="grid grid-cols-2 gap-3 px-5 py-4 transition hover:bg-accent/20 lg:grid-cols-[120px_1fr_120px_80px_120px_160px_110px_70px] lg:items-center lg:gap-4 lg:py-3"
                >
                  <code className="rounded bg-surface-2/70 px-1.5 py-0.5 text-[11px] font-mono text-muted-foreground w-fit">{p.id}</code>
                  <div className="col-span-2 min-w-0 truncate text-[13.5px] font-medium lg:col-span-1">{p.name}</div>
                  <span className="text-[12px] font-medium text-primary/90">{p.cat}</span>
                  <span className="font-mono text-[12px] text-muted-foreground">{p.ver}</span>
                  <span className="inline-flex w-fit items-center gap-1.5 rounded-full border border-border bg-surface-2/60 px-2 py-0.5 text-[11px] font-medium">
                    <StatusDot tone={tones[p.status] || "info"} />
                    {p.status}
                  </span>
                  <span className="text-[12px] text-muted-foreground">{p.owner}</span>
                  <span className="text-[11.5px] font-medium text-foreground">{p.approvals}</span>
                  <div className="text-right">
                    <button 
                      onClick={() => setSelectedPolicy(p)}
                      className="rounded-md border border-border bg-surface-2/80 px-3 py-1.5 text-[11.5px] font-semibold text-primary transition hover:bg-primary/10 hover:border-primary/45"
                    >
                      View
                    </button>
                  </div>
                </li>
              ))
            )}
          </ul>

          <div className="flex items-center justify-between border-t border-border px-5 py-3 text-[11.5px] text-muted-foreground">
            <span>
              {totalCount > 0 ? (
                `Showing ${(currentPage - 1) * pageSize + 1} - ${Math.min(currentPage * pageSize, totalCount)} of ${totalCount} official policies`
              ) : (
                "Showing 0 - 0 of 0 official policies"
              )}
            </span>
            {totalPages > 1 && (
              <div className="flex items-center gap-1">
                {Array.from({ length: totalPages }, (_, i) => i + 1).map((n) => (
                  <button 
                    key={n} 
                    onClick={() => setCurrentPage(n)}
                    className={`grid h-7 min-w-7 place-items-center rounded-md border px-2 transition ${
                      currentPage === n 
                        ? "border-primary bg-primary/10 text-primary font-semibold" 
                        : "border-border bg-surface-2/50 hover:text-foreground"
                    }`}
                  >
                    {n}
                  </button>
                ))}
              </div>
            )}
          </div>
        </Panel>
      </Section>

      {/* Policy Details Modal */}
      {selectedPolicy && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-background/80 backdrop-blur-md">
          <div className="relative w-full max-w-3xl rounded-xl border border-border bg-popover shadow-2xl flex flex-col max-h-[90vh]">
            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-border px-6 py-4">
              <div>
                <span className="text-[10px] font-mono font-semibold uppercase tracking-[0.16em] text-muted-foreground">
                  {selectedPolicy.id} · {selectedPolicy.cat} Stage
                </span>
                <h3 className="text-[18px] font-semibold text-foreground mt-0.5">{selectedPolicy.name}</h3>
              </div>
              <button 
                onClick={() => setSelectedPolicy(null)}
                className="rounded-lg p-1.5 text-muted-foreground hover:bg-surface-2 hover:text-foreground transition"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Modal Scrollable Content */}
            <div className="flex-1 overflow-y-auto p-6 space-y-6">
              {/* Overview */}
              <div className="space-y-2">
                <h4 className="text-[12px] font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
                  <Info className="h-3.5 w-3.5" /> Policy Overview
                </h4>
                <p className="text-[13.5px] leading-relaxed text-foreground bg-surface-2/40 border border-border/50 rounded-lg p-3">
                  {selectedPolicy.description}
                </p>
                
                <div className="grid grid-cols-2 gap-4 pt-2">
                  <div className="rounded-lg border border-border bg-surface-2/20 p-2.5 flex items-center gap-2">
                    <User className="h-4 w-4 text-primary" />
                    <div>
                      <div className="text-[10px] text-muted-foreground uppercase font-bold">Owner</div>
                      <div className="text-[12.5px] font-medium">{selectedPolicy.owner}</div>
                    </div>
                  </div>
                  <div className="rounded-lg border border-border bg-surface-2/20 p-2.5 flex items-center gap-2">
                    <ShieldCheck className="h-4 w-4 text-success" />
                    <div>
                      <div className="text-[10px] text-muted-foreground uppercase font-bold">Governance</div>
                      <div className="text-[12.5px] font-medium">{selectedPolicy.approvals} ({selectedPolicy.ver})</div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Check if policy has any digital templates */}
              {Object.keys(selectedPolicy.templates || {}).length === 0 ? (
                <div className="rounded-lg border border-warning/30 bg-warning/5 p-4 flex gap-3">
                  <Info className="h-5 w-5 text-warning shrink-0 mt-0.5" />
                  <div>
                    <h5 className="text-[13px] font-semibold text-warning">Manual/Escalated Action Policy</h5>
                    <p className="text-[12.5px] text-muted-foreground mt-1 leading-relaxed">
                      This stage does not utilize automated client-facing push notifications, SMS templates, or emails. All recovery actions are handled directly via manual agency dialing, supervisor routing, or legal proceedings.
                    </p>
                  </div>
                </div>
              ) : (
                <div className="space-y-5">
                  {/* Push Notification Template Preview */}
                  {selectedPolicy.templates.push && (
                    <div className="space-y-2">
                      <h4 className="text-[12px] font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
                        <Bell className="h-3.5 w-3.5 text-primary" /> App Push Notification Format
                      </h4>
                      <div className="rounded-xl border border-border bg-surface-2/30 p-4 max-w-md">
                        {/* Device Screen Mockup */}
                        <div className="rounded-lg border border-border bg-background p-3.5 shadow-sm">
                          <div className="flex items-center gap-2 pb-2 mb-2 border-b border-border/40">
                            <div className="h-4 w-4 rounded bg-primary/20 flex items-center justify-center text-[9px] font-bold text-primary">V</div>
                            <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-wide">Vaibhav Vyapaar</span>
                            <span className="text-[9px] text-muted-foreground ml-auto">now</span>
                          </div>
                          <div className="text-[12px] font-bold text-foreground">{selectedPolicy.templates.push.title}</div>
                          <div className="text-[11.5px] text-muted-foreground mt-0.5">{selectedPolicy.templates.push.body}</div>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* DLT SMS Template Preview */}
                  {selectedPolicy.templates.sms && (
                    <div className="space-y-2">
                      <h4 className="text-[12px] font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
                        <MessageSquare className="h-3.5 w-3.5 text-info" /> DLT Approved Message Template
                      </h4>
                      <div className="rounded-lg border border-border bg-surface-2/30 p-4 space-y-3">
                        <div className="flex items-center gap-3">
                          <span className="text-[11px] font-mono bg-info/10 text-info border border-info/20 px-2 py-0.5 rounded">
                            DLT ID: {selectedPolicy.templates.sms.dltId}
                          </span>
                          <span className="text-[10.5px] text-muted-foreground">Category: Transactional</span>
                        </div>
                        <div className="rounded bg-background border border-border/80 p-3 font-mono text-[12px] text-foreground whitespace-pre-wrap leading-relaxed">
                          {selectedPolicy.templates.sms.template}
                        </div>
                        <div className="text-[10.5px] text-muted-foreground/80">
                          * Approved variables: <code className="text-foreground font-mono font-bold">{"{{name}}"}</code>, <code className="text-foreground font-mono font-bold">{"{{amount}}"}</code>, <code className="text-foreground font-mono font-bold">{"{{link}}"}</code>, <code className="text-foreground font-mono font-bold">{"{{loan_id}}"}</code>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Email Template Preview */}
                  {selectedPolicy.templates.email && (
                    <div className="space-y-2">
                      <h4 className="text-[12px] font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
                        <Mail className="h-3.5 w-3.5 text-success" /> Email Notification Format
                      </h4>
                      <div className="rounded-lg border border-border bg-surface-2/30 overflow-hidden">
                        <div className="bg-background border-b border-border px-4 py-2 flex items-center gap-2">
                          <span className="text-[11.5px] font-bold text-muted-foreground">Subject:</span>
                          <span className="text-[12px] font-semibold text-foreground">{selectedPolicy.templates.email.subject}</span>
                        </div>
                        <div className="p-4 bg-background/50 font-sans text-[12.5px] text-foreground leading-relaxed whitespace-pre-wrap">
                          {selectedPolicy.templates.email.body}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Modal Footer */}
            <div className="flex items-center justify-end border-t border-border px-6 py-4 bg-surface-2/30 rounded-b-xl gap-3">
              <button 
                onClick={() => setSelectedPolicy(null)}
                className="rounded-lg border border-border bg-background px-4 py-2 text-[12.5px] font-semibold transition hover:bg-surface-2"
              >
                Close View
              </button>
              <Link
                to="/app/designer"
                onClick={() => setSelectedPolicy(null)}
                className="rounded-lg bg-gradient-to-b from-primary to-primary/85 px-4 py-2 text-[12.5px] font-semibold text-primary-foreground shadow-sm hover:brightness-110 transition"
              >
                Edit Policy in Designer
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
