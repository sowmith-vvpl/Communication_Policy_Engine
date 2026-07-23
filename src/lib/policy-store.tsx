import { useState, useEffect, createContext, useContext, ReactNode } from "react";

export type DpdBucket = {
  id: string;
  name: string;
  range: string;
  status: "Active" | "Pending Deletion";
  policyCount: number;
};

export type GovernanceRequest = {
  id: string;
  type: "DELETE_BUCKET" | "ADD_BUCKET" | "ROLLBACK_VERSION";
  bucketId?: string;
  bucketName: string;
  dpdRange?: string;
  versionId?: string;    // for ROLLBACK_VERSION — the version being restored
  versionLabel?: string; // e.g. "v2.0" — display label for the target version
  proposedBy: string;
  reason: string;
  timestamp: string;
  status: "Pending COO Review" | "Approved & Published" | "Rejected";
};

export type PolicyVersion = {
  id: string;
  bucketId: string;
  bucketName: string;
  version: string;       // e.g. "v3.2"
  cadence: Array<{ channel: string; time: string; priority: string }>;
  publishedBy: string;
  publishedAt: string;   // relative time string
  message: string;       // commit message
  state: "Active" | "Superseded" | "Rolled Back";
  totalReminders: number;
};

// ── Initial buckets ───────────────────────────────────────────────────────────
const initialBuckets: DpdBucket[] = [
  { id: "bm1",      name: "B-1",          range: "-1 to -7 DPD",   status: "Active", policyCount: 8 },
  { id: "b0",       name: "B0",           range: "Due Date",        status: "Active", policyCount: 12 },
  { id: "b1",       name: "B1",           range: "01 - 07 DPD",    status: "Active", policyCount: 15 },
  { id: "b2",       name: "B2",           range: "08 - 15 DPD",    status: "Active", policyCount: 18 },
  { id: "b3",       name: "B3",           range: "16 - 30 DPD",    status: "Active", policyCount: 16 },
  { id: "b1m1",     name: "B1 (M1)",      range: "31 - 37 DPD",    status: "Active", policyCount: 13 },
  { id: "b2m1",     name: "B2 (M1)",      range: "38 - 45 DPD",    status: "Active", policyCount: 10 },
  { id: "b3m1",     name: "B3 (M1)",      range: "46 - 60 DPD",    status: "Active", policyCount: 9 },
  { id: "m2",       name: "M2",           range: "61 - 90 DPD",    status: "Active", policyCount: 8 },
  { id: "m3",       name: "M3",           range: "91 - 120 DPD",   status: "Active", policyCount: 7 },
  { id: "m4",       name: "M4",           range: "121 - 150 DPD",  status: "Active", policyCount: 6 },
  { id: "m5",       name: "M5",           range: "151 - 180 DPD",  status: "Active", policyCount: 5 },
  { id: "m6",       name: "M6 (INFROTECH)", range: "181 - 210 DPD", status: "Active", policyCount: 4 },
  { id: "frosight", name: "FROSIGHT",     range: "Bucket X",       status: "Active", policyCount: 6 },
  { id: "infrotech",name: "INFROTECH",    range: "Bucket X",       status: "Active", policyCount: 5 },
];

// ── Single source of truth: channel tone map ──────────────────────────────────
export const CHANNEL_TONE: Record<string, "info" | "success" | "warning" | "destructive"> = {
  "Push App":    "info",
  "SMS":         "info",
  "Email":       "info",
  "OBD Call":    "warning",
  "Manual Call": "destructive",
  "WA Msg":      "success",
  "WA Call":     "success",
};

// ── Single source of truth: per-bucket cadences (index matches initialBuckets) ──
export const BUCKET_CADENCES: Array<Array<{ dayNum: number; time: string; channel: string; priority: string }>> = [
  // 0: B-1
  [{ dayNum: -7,  time: "08:00", channel: "Push App",    priority: "Low" },
   { dayNum: -3,  time: "10:00", channel: "WA Msg",      priority: "Low" }],
  // 1: B0
  [{ dayNum: 0,   time: "09:00", channel: "Push App",    priority: "Medium" }],
  // 2: B1
  [{ dayNum: 1,   time: "10:00", channel: "Push App",    priority: "Low" },
   { dayNum: 4,   time: "12:00", channel: "WA Msg",      priority: "Medium" },
   { dayNum: 7,   time: "16:00", channel: "SMS",         priority: "High" }],
  // 3: B2
  [{ dayNum: 8,   time: "09:30", channel: "WA Msg",      priority: "Medium" },
   { dayNum: 11,  time: "14:00", channel: "OBD Call",    priority: "High" }],
  // 4: B3
  [{ dayNum: 16,  time: "10:00", channel: "OBD Call",    priority: "High" },
   { dayNum: 23,  time: "11:30", channel: "WA Call",     priority: "High" },
   { dayNum: 30,  time: "16:00", channel: "Manual Call", priority: "Critical" }],
  // 5: B1 (M1)
  [{ dayNum: 31,  time: "09:00", channel: "Push App",    priority: "Low" },
   { dayNum: 33,  time: "12:30", channel: "WA Msg",      priority: "Medium" },
   { dayNum: 35,  time: "10:15", channel: "OBD Call",    priority: "Medium" },
   { dayNum: 37,  time: "17:00", channel: "WA Call",     priority: "High" }],
  // 6: B2 (M1)
  [{ dayNum: 38,  time: "10:00", channel: "Manual Call", priority: "High" },
   { dayNum: 42,  time: "14:30", channel: "SMS",         priority: "High" }],
  // 7: B3 (M1)
  [{ dayNum: 48,  time: "11:00", channel: "Manual Call", priority: "Critical" },
   { dayNum: 55,  time: "15:00", channel: "Email",       priority: "High" }],
  // 8: M2
  [{ dayNum: 65,  time: "09:30", channel: "Email",       priority: "High" },
   { dayNum: 80,  time: "14:00", channel: "Manual Call", priority: "Critical" }],
  // 9: M3
  [{ dayNum: 95,  time: "10:00", channel: "Manual Call", priority: "Critical" }],
  // 10: M4
  [{ dayNum: 125, time: "11:00", channel: "Manual Call", priority: "High" }],
  // 11: M5
  [{ dayNum: 155, time: "10:00", channel: "Email",       priority: "Critical" }], 
  // 12: M6 (INFROTECH)
  [{ dayNum: 190, time: "12:00", channel: "Manual Call", priority: "High" }],
  // 13: FROSIGHT
  [{ dayNum: 212, time: "10:00", channel: "Manual Call", priority: "High" }],
  // 14: INFROTECH
  [{ dayNum: 215, time: "11:00", channel: "Manual Call", priority: "Critical" }],
];

// ── Version history seed — 2-4 versions per bucket ───────────────────────────
const initialVersionHistory: PolicyVersion[] = [
  // ── B-1 ──
  { id: "VER-bm1-002", bucketId: "bm1", bucketName: "B-1", version: "v1.1",
    cadence: [{ channel: "Push App", time: "08:00", priority: "Low" }, { channel: "WA Msg", time: "10:00", priority: "Low" }],
    publishedBy: "Agent 2 (Policy Lead)", publishedAt: "3 days ago",
    message: "Added WA Msg early nudge at -3 DPD for high-value accounts", state: "Active", totalReminders: 2 },
  { id: "VER-bm1-001", bucketId: "bm1", bucketName: "B-1", version: "v1.0",
    cadence: [{ channel: "Push App", time: "09:00", priority: "Low" }],
    publishedBy: "Agent 1 (Policy Head)", publishedAt: "18 days ago",
    message: "Initial B-1 pre-due baseline — single digital Push nudge", state: "Superseded", totalReminders: 1 },

  // ── B0 ──
  { id: "VER-b0-003", bucketId: "b0", bucketName: "B0", version: "v2.2",
    cadence: [{ channel: "Push App", time: "09:00", priority: "Medium" }],
    publishedBy: "Satya Reddy (COO)", publishedAt: "2 days ago",
    message: "Simplified B0 to single Push App at 09:00 — removed SMS overlap", state: "Active", totalReminders: 1 },
  { id: "VER-b0-002", bucketId: "b0", bucketName: "B0", version: "v2.1",
    cadence: [{ channel: "Push App", time: "09:00", priority: "Medium" }, { channel: "SMS", time: "14:00", priority: "Low" }],
    publishedBy: "V. Kapoor (Risk Lead)", publishedAt: "20 days ago",
    message: "Added SMS fallback at 14:00 for low-engagement accounts", state: "Superseded", totalReminders: 2 },
  { id: "VER-b0-001", bucketId: "b0", bucketName: "B0", version: "v2.0",
    cadence: [{ channel: "SMS", time: "09:00", priority: "Low" }],
    publishedBy: "Agent 1 (Policy Head)", publishedAt: "45 days ago",
    message: "B0 initial due-date SMS nudge strategy", state: "Superseded", totalReminders: 1 },

  // ── B1 ──
  { id: "VER-b1-003", bucketId: "b1", bucketName: "B1", version: "v3.2",
    cadence: [{ channel: "Push App", time: "10:00", priority: "Low" }, { channel: "WA Msg", time: "12:00", priority: "Medium" }, { channel: "SMS", time: "16:00", priority: "High" }],
    publishedBy: "Agent 2 (Policy Lead)", publishedAt: "5 days ago",
    message: "Upgraded to 3-touch strategy — added WA Msg at midday for higher engagement", state: "Active", totalReminders: 3 },
  { id: "VER-b1-002", bucketId: "b1", bucketName: "B1", version: "v3.1",
    cadence: [{ channel: "Push App", time: "10:00", priority: "Low" }, { channel: "SMS", time: "14:00", priority: "Medium" }],
    publishedBy: "V. Kapoor (Risk Lead)", publishedAt: "30 days ago",
    message: "2-touch grace period — digital push + SMS end-of-day fallback", state: "Superseded", totalReminders: 2 },
  { id: "VER-b1-001", bucketId: "b1", bucketName: "B1", version: "v3.0",
    cadence: [{ channel: "SMS", time: "10:00", priority: "Low" }, { channel: "OBD Call", time: "15:00", priority: "Medium" }],
    publishedBy: "Agent 1 (Policy Head)", publishedAt: "60 days ago",
    message: "Initial B1 baseline — SMS morning + OBD afternoon", state: "Superseded", totalReminders: 2 },

  // ── B2 ──
  { id: "VER-b2-002", bucketId: "b2", bucketName: "B2", version: "v4.1",
    cadence: [{ channel: "WA Msg", time: "09:30", priority: "Medium" }, { channel: "OBD Call", time: "14:00", priority: "High" }],
    publishedBy: "Satya Reddy (COO)", publishedAt: "7 days ago",
    message: "Replaced SMS with WA Msg for higher open rates at soft escalation", state: "Active", totalReminders: 2 },
  { id: "VER-b2-001", bucketId: "b2", bucketName: "B2", version: "v4.0",
    cadence: [{ channel: "SMS", time: "10:00", priority: "Medium" }, { channel: "OBD Call", time: "14:00", priority: "High" }, { channel: "Manual Call", time: "17:00", priority: "Medium" }],
    publishedBy: "Agent 1 (Policy Head)", publishedAt: "35 days ago",
    message: "3-touch soft escalation — SMS, OBD, end-of-day manual call", state: "Superseded", totalReminders: 3 },

  // ── B3 ──
  { id: "VER-b3-003", bucketId: "b3", bucketName: "B3", version: "v3.3",
    cadence: [{ channel: "OBD Call", time: "10:00", priority: "High" }, { channel: "WA Call", time: "11:30", priority: "High" }, { channel: "Manual Call", time: "16:00", priority: "Critical" }],
    publishedBy: "Satya Reddy (COO)", publishedAt: "4 days ago",
    message: "Added WA Call escalation path between OBD and manual assignment", state: "Active", totalReminders: 3 },
  { id: "VER-b3-002", bucketId: "b3", bucketName: "B3", version: "v3.2",
    cadence: [{ channel: "SMS", time: "09:00", priority: "High" }, { channel: "OBD Call", time: "12:00", priority: "High" }, { channel: "Manual Call", time: "16:00", priority: "Critical" }],
    publishedBy: "V. Kapoor (Risk Lead)", publishedAt: "22 days ago",
    message: "Revised medium-risk sequence — added SMS opener at 09:00", state: "Superseded", totalReminders: 3 },
  { id: "VER-b3-001", bucketId: "b3", bucketName: "B3", version: "v3.1",
    cadence: [{ channel: "OBD Call", time: "10:00", priority: "High" }, { channel: "Manual Call", time: "16:00", priority: "Critical" }],
    publishedBy: "Agent 1 (Policy Head)", publishedAt: "55 days ago",
    message: "Initial B3 medium risk — 2-touch OBD + critical manual", state: "Superseded", totalReminders: 2 },

  // ── B1 (M1) ──
  { id: "VER-b1m1-003", bucketId: "b1m1", bucketName: "B1 (M1)", version: "v2.2",
    cadence: [{ channel: "Push App", time: "09:00", priority: "Low" }, { channel: "WA Msg", time: "12:30", priority: "Medium" }, { channel: "OBD Call", time: "10:15", priority: "Medium" }, { channel: "WA Call", time: "17:00", priority: "High" }],
    publishedBy: "Agent 2 (CEO Office)", publishedAt: "2 days ago",
    message: "CEO sign-off: B1 M1 WA Call & OBD elevated to primary priority touchpoints", state: "Active", totalReminders: 4 },
  { id: "VER-b1m1-002", bucketId: "b1m1", bucketName: "B1 (M1)", version: "v2.1",
    cadence: [{ channel: "WA Msg", time: "09:00", priority: "Medium" }, { channel: "OBD Call", time: "14:00", priority: "High" }, { channel: "WA Call", time: "17:00", priority: "High" }],
    publishedBy: "V. Kapoor (Risk Lead)", publishedAt: "18 days ago",
    message: "3-touch WA-first strategy for M1 early delinquency engagement", state: "Superseded", totalReminders: 3 },
  { id: "VER-b1m1-001", bucketId: "b1m1", bucketName: "B1 (M1)", version: "v2.0",
    cadence: [{ channel: "SMS", time: "10:00", priority: "Medium" }, { channel: "Manual Call", time: "16:00", priority: "High" }],
    publishedBy: "Agent 1 (Policy Head)", publishedAt: "50 days ago",
    message: "Initial M1 baseline — SMS digital + late-day manual escalation", state: "Superseded", totalReminders: 2 },

  // ── B2 (M1) ──
  { id: "VER-b2m1-002", bucketId: "b2m1", bucketName: "B2 (M1)", version: "v3.1",
    cadence: [{ channel: "Manual Call", time: "10:00", priority: "High" }, { channel: "SMS", time: "14:30", priority: "High" }],
    publishedBy: "Satya Reddy (COO)", publishedAt: "10 days ago",
    message: "Streamlined to Manual + SMS — removed redundant WA Call overlap", state: "Active", totalReminders: 2 },
  { id: "VER-b2m1-001", bucketId: "b2m1", bucketName: "B2 (M1)", version: "v3.0",
    cadence: [{ channel: "WA Call", time: "09:00", priority: "High" }, { channel: "Manual Call", time: "14:00", priority: "High" }, { channel: "SMS", time: "17:00", priority: "Medium" }],
    publishedBy: "Agent 1 (Policy Head)", publishedAt: "40 days ago",
    message: "3-touch advanced telecalling allocation for B2 M1", state: "Superseded", totalReminders: 3 },

  // ── B3 (M1) ──
  { id: "VER-b3m1-002", bucketId: "b3m1", bucketName: "B3 (M1)", version: "v2.1",
    cadence: [{ channel: "Manual Call", time: "11:00", priority: "Critical" }, { channel: "Email", time: "15:00", priority: "High" }],
    publishedBy: "Satya Reddy (COO)", publishedAt: "6 days ago",
    message: "Added formal Email notice alongside critical manual call for supervisor escalation", state: "Active", totalReminders: 2 },
  { id: "VER-b3m1-001", bucketId: "b3m1", bucketName: "B3 (M1)", version: "v2.0",
    cadence: [{ channel: "Manual Call", time: "10:00", priority: "Critical" }, { channel: "Manual Call", time: "15:00", priority: "High" }],
    publishedBy: "Agent 1 (Policy Head)", publishedAt: "28 days ago",
    message: "Dual manual call protocol for supervisor escalation control", state: "Superseded", totalReminders: 2 },

  // ── M2 ──
  { id: "VER-m2-002", bucketId: "m2", bucketName: "M2", version: "v2.0",
    cadence: [{ channel: "Email", time: "09:30", priority: "High" }, { channel: "Manual Call", time: "14:00", priority: "Critical" }],
    publishedBy: "Satya Reddy (COO)", publishedAt: "12 days ago",
    message: "Replaced OBD with formal Email notice at M2 pre-arbitration stage", state: "Active", totalReminders: 2 },
  { id: "VER-m2-001", bucketId: "m2", bucketName: "M2", version: "v1.1",
    cadence: [{ channel: "OBD Call", time: "10:00", priority: "High" }, { channel: "Manual Call", time: "14:00", priority: "Critical" }],
    publishedBy: "V. Kapoor (Risk Lead)", publishedAt: "42 days ago",
    message: "OBD + critical manual call for pre-arbitration legal warning", state: "Superseded", totalReminders: 2 },

  // ── M3 ──
  { id: "VER-m3-002", bucketId: "m3", bucketName: "M3", version: "v1.2",
    cadence: [{ channel: "Manual Call", time: "10:00", priority: "Critical" }],
    publishedBy: "Agent 2 (Policy Lead)", publishedAt: "8 days ago",
    message: "Consolidated M3 to single critical manual — field agent personal handoff", state: "Active", totalReminders: 1 },
  { id: "VER-m3-001", bucketId: "m3", bucketName: "M3", version: "v1.1",
    cadence: [{ channel: "OBD Call", time: "11:00", priority: "High" }, { channel: "Manual Call", time: "15:00", priority: "Critical" }],
    publishedBy: "Agent 1 (Policy Head)", publishedAt: "35 days ago",
    message: "2-touch M3 field escalation — OBD warm-up + critical manual", state: "Superseded", totalReminders: 2 },

  // ── M4 ──
  { id: "VER-m4-002", bucketId: "m4", bucketName: "M4", version: "v1.1",
    cadence: [{ channel: "Manual Call", time: "11:00", priority: "High" }],
    publishedBy: "Satya Reddy (COO)", publishedAt: "14 days ago",
    message: "M4 pre-litigation — critical manual call for dossier assembly stage", state: "Active", totalReminders: 1 },
  { id: "VER-m4-001", bucketId: "m4", bucketName: "M4", version: "v1.0",
    cadence: [{ channel: "Manual Call", time: "10:00", priority: "High" }, { channel: "Email", time: "15:00", priority: "Medium" }],
    publishedBy: "Agent 1 (Policy Head)", publishedAt: "48 days ago",
    message: "Initial M4 — manual call + formal email notice", state: "Superseded", totalReminders: 2 },

  // ── M5 ──
  { id: "VER-m5-003", bucketId: "m5", bucketName: "M5", version: "v1.2",
    cadence: [{ channel: "Email", time: "10:00", priority: "Critical" }],
    publishedBy: "Satya Reddy (COO)", publishedAt: "9 days ago",
    message: "M5 arbitration notice — Email-only formal dispatch protocol", state: "Active", totalReminders: 1 },
  { id: "VER-m5-002", bucketId: "m5", bucketName: "M5", version: "v1.1",
    cadence: [{ channel: "Manual Call", time: "10:00", priority: "High" }, { channel: "Email", time: "15:00", priority: "Critical" }],
    publishedBy: "V. Kapoor (Risk Lead)", publishedAt: "30 days ago",
    message: "Added Email formal notice alongside M5 manual call protocol", state: "Superseded", totalReminders: 2 },
  { id: "VER-m5-001", bucketId: "m5", bucketName: "M5", version: "v1.0",
    cadence: [{ channel: "Manual Call", time: "11:00", priority: "Critical" }],
    publishedBy: "Agent 1 (Policy Head)", publishedAt: "60 days ago",
    message: "Initial M5 arbitration manual call baseline", state: "Superseded", totalReminders: 1 },

  // ── M6 (INFROTECH) ──
  { id: "VER-m6-002", bucketId: "m6", bucketName: "M6 (INFROTECH)", version: "v1.1",
    cadence: [{ channel: "Manual Call", time: "12:00", priority: "High" }],
    publishedBy: "Satya Reddy (COO)", publishedAt: "11 days ago",
    message: "Standardized M6 write-off warning to single critical manual call", state: "Active", totalReminders: 1 },
  { id: "VER-m6-001", bucketId: "m6", bucketName: "M6 (INFROTECH)", version: "v1.0",
    cadence: [{ channel: "Email", time: "10:00", priority: "High" }, { channel: "Manual Call", time: "14:00", priority: "Critical" }],
    publishedBy: "Agent 1 (Policy Head)", publishedAt: "38 days ago",
    message: "Initial M6 — formal email + manual call write-off protocol", state: "Superseded", totalReminders: 2 },

  // ── FROSIGHT ──
  { id: "VER-frosight-002", bucketId: "frosight", bucketName: "FROSIGHT", version: "v1.1",
    cadence: [{ channel: "Manual Call", time: "10:00", priority: "High" }],
    publishedBy: "Agent 2 (Policy Lead)", publishedAt: "5 days ago",
    message: "FROSIGHT Bucket X — partner recovery manual handoff protocol", state: "Active", totalReminders: 1 },
  { id: "VER-frosight-001", bucketId: "frosight", bucketName: "FROSIGHT", version: "v1.0",
    cadence: [{ channel: "WA Call", time: "09:00", priority: "High" }, { channel: "Manual Call", time: "14:00", priority: "Critical" }],
    publishedBy: "Agent 1 (Policy Head)", publishedAt: "25 days ago",
    message: "Initial FROSIGHT dual-touch recovery strategy", state: "Superseded", totalReminders: 2 },

  // ── INFROTECH ──
  { id: "VER-infrotech-002", bucketId: "infrotech", bucketName: "INFROTECH", version: "v1.1",
    cadence: [{ channel: "Manual Call", time: "11:00", priority: "Critical" }],
    publishedBy: "Satya Reddy (COO)", publishedAt: "7 days ago",
    message: "INFROTECH external legal — critical manual handoff to arbitration agency", state: "Active", totalReminders: 1 },
  { id: "VER-infrotech-001", bucketId: "infrotech", bucketName: "INFROTECH", version: "v1.0",
    cadence: [{ channel: "Manual Call", time: "10:00", priority: "High" }, { channel: "Email", time: "15:00", priority: "Critical" }],
    publishedBy: "Agent 1 (Policy Head)", publishedAt: "32 days ago",
    message: "Initial INFROTECH legal & arbitration baseline", state: "Superseded", totalReminders: 2 },
];

// ── Governance requests seed ──────────────────────────────────────────────────
const initialRequests: GovernanceRequest[] = [
  {
    id: "REQ-101",
    type: "DELETE_BUCKET",
    bucketId: "b3m1",
    bucketName: "B3 (M1)",
    proposedBy: "Satya Reddy (COO Request)",
    reason: "Bucket ineffective under current policy matrix — consolidate into M2 stage.",
    timestamp: "10 mins ago",
    status: "Pending COO Review",
  },
  {
    id: "REQ-102",
    type: "ADD_BUCKET",
    bucketName: "Pre-Collection (-3 DPD)",
    dpdRange: "-3 to -1 DPD",
    proposedBy: "Agent 2 (Policy Lead)",
    reason: "Introduce early digital nudge bucket for high-value accounts.",
    timestamp: "1 hour ago",
    status: "Pending COO Review",
  },
];

// ── Store type ────────────────────────────────────────────────────────────────
type PolicyStoreType = {
  buckets: DpdBucket[];
  pendingRequests: GovernanceRequest[];
  policyVersions: PolicyVersion[];
  toastMessage: string | null;
  setToastMessage: (msg: string | null) => void;
  proposeDeleteBucket: (bucketId: string, reason?: string) => void;
  proposeAddBucket: (name: string, range: string, reason?: string) => void;
  proposeRollback: (versionId: string, reason?: string) => void;
  approveRequest: (requestId: string) => void;
  rejectRequest: (requestId: string) => void;
};

export const PolicyStoreContext = createContext<PolicyStoreType | null>(null);

const STORE_VERSION = "v16"; // bump this whenever bucket structure changes

export function PolicyStoreProvider({ children }: { children: ReactNode }) {
  const [buckets, setBuckets] = useState<DpdBucket[]>(() => {
    try {
      const ver = localStorage.getItem("cpe_buckets_version");
      if (ver !== STORE_VERSION) {
        localStorage.removeItem("cpe_buckets");
        localStorage.removeItem("cpe_requests");
        localStorage.setItem("cpe_buckets_version", STORE_VERSION);
        return initialBuckets;
      }
      const saved = localStorage.getItem("cpe_buckets");
      return saved ? JSON.parse(saved) : initialBuckets;
    } catch {
      return initialBuckets;
    }
  });

  const [pendingRequests, setPendingRequests] = useState<GovernanceRequest[]>(() => {
    try {
      const saved = localStorage.getItem("cpe_requests");
      return saved ? JSON.parse(saved) : initialRequests;
    } catch {
      return initialRequests;
    }
  });

  const [policyVersions, setPolicyVersions] = useState<PolicyVersion[]>(() => {
    try {
      const saved = localStorage.getItem("cpe_versions");
      return saved ? JSON.parse(saved) : initialVersionHistory;
    } catch {
      return initialVersionHistory;
    }
  });

  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    try { localStorage.setItem("cpe_buckets", JSON.stringify(buckets)); } catch (e) {}
  }, [buckets]);

  useEffect(() => {
    try { localStorage.setItem("cpe_requests", JSON.stringify(pendingRequests)); } catch (e) {}
  }, [pendingRequests]);

  useEffect(() => {
    try { localStorage.setItem("cpe_versions", JSON.stringify(policyVersions)); } catch (e) {}
  }, [policyVersions]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 5000);
  };

  const proposeDeleteBucket = (bucketId: string, reason = "COO policy revision") => {
    const target = buckets.find((b) => b.id === bucketId);
    if (!target) return;
    setBuckets((prev) => prev.map((b) => (b.id === bucketId ? { ...b, status: "Pending Deletion" } : b)));
    const newReq: GovernanceRequest = {
      id: `REQ-${Date.now().toString().slice(-4)}`,
      type: "DELETE_BUCKET",
      bucketId: target.id,
      bucketName: target.name,
      proposedBy: "COO Office",
      reason,
      timestamp: "Just now",
      status: "Pending COO Review",
    };
    setPendingRequests((prev) => [newReq, ...prev]);
    showToast(`Bucket deletion proposed for '${target.name}'. Sent to Approvals queue for COO Sign-Off.`);
  };

  const proposeAddBucket = (name: string, range: string, reason = "Lifecycle policy expansion") => {
    const newReq: GovernanceRequest = {
      id: `REQ-${Date.now().toString().slice(-4)}`,
      type: "ADD_BUCKET",
      bucketName: name,
      dpdRange: range,
      proposedBy: "COO Office",
      reason,
      timestamp: "Just now",
      status: "Pending COO Review",
    };
    setPendingRequests((prev) => [newReq, ...prev]);
    showToast(`New Bucket '${name}' proposed. Awaiting COO Sign-off in Approvals.`);
  };

  const proposeRollback = (versionId: string, reason = "Policy rollback requested") => {
    const version = policyVersions.find((v) => v.id === versionId);
    if (!version) return;
    const newReq: GovernanceRequest = {
      id: `REQ-${Date.now().toString().slice(-4)}`,
      type: "ROLLBACK_VERSION",
      bucketId: version.bucketId,
      bucketName: version.bucketName,
      versionId: version.id,
      versionLabel: version.version,
      proposedBy: "Policy Team",
      reason,
      timestamp: "Just now",
      status: "Pending COO Review",
    };
    setPendingRequests((prev) => [newReq, ...prev]);
    showToast(`Rollback to ${version.bucketName} ${version.version} submitted for COO approval.`);
  };

  const approveRequest = (requestId: string) => {
    const req = pendingRequests.find((r) => r.id === requestId);
    if (!req) return;

    if (req.type === "DELETE_BUCKET" && req.bucketId) {
      setBuckets((prev) => prev.filter((b) => b.id !== req.bucketId));
      showToast(`COO APPROVED: Bucket '${req.bucketName}' has been REMOVED from the Master Rulebook & Timetable.`);
    } else if (req.type === "ADD_BUCKET") {
      const newBucket: DpdBucket = {
        id: `b-${Date.now().toString().slice(-4)}`,
        name: req.bucketName,
        range: req.dpdRange || "Custom DPD",
        status: "Active",
        policyCount: 0,
      };
      setBuckets((prev) => [...prev, newBucket]);
      showToast(`COO APPROVED: New Bucket '${req.bucketName}' is now LIVE in the Master Rulebook & Timetable.`);
    } else if (req.type === "ROLLBACK_VERSION" && req.versionId) {
      // Supersede the current active version, activate the rolled-back version
      setPolicyVersions((prev) =>
        prev.map((v) => {
          if (v.bucketId === req.bucketId) {
            if (v.state === "Active") return { ...v, state: "Superseded" as const };
            if (v.id === req.versionId) return { ...v, state: "Active" as const };
          }
          return v;
        })
      );
      showToast(`COO APPROVED: ${req.bucketName} rolled back to ${req.versionLabel}. Now LIVE in Master Rulebook.`);
    }

    setPendingRequests((prev) =>
      prev.map((r) => (r.id === requestId ? { ...r, status: "Approved & Published" } : r))
    );
  };

  const rejectRequest = (requestId: string) => {
    const req = pendingRequests.find((r) => r.id === requestId);
    if (!req) return;

    if (req.type === "DELETE_BUCKET" && req.bucketId) {
      setBuckets((prev) => prev.map((b) => (b.id === req.bucketId ? { ...b, status: "Active" } : b)));
    }

    setPendingRequests((prev) =>
      prev.map((r) => (r.id === requestId ? { ...r, status: "Rejected" } : r))
    );
    showToast(`COO REJECTED: Proposal '${req.bucketName}' rejected. No changes applied.`);
  };

  return (
    <PolicyStoreContext.Provider
      value={{
        buckets,
        pendingRequests,
        policyVersions,
        toastMessage,
        setToastMessage,
        proposeDeleteBucket,
        proposeAddBucket,
        proposeRollback,
        approveRequest,
        rejectRequest,
      }}
    >
      {children}
    </PolicyStoreContext.Provider>
  );
}

export function usePolicyStore() {
  const context = useContext(PolicyStoreContext);
  if (!context) {
    throw new Error("usePolicyStore must be used within a PolicyStoreProvider");
  }
  return context;
}
