import { useState, useEffect } from "react";
import { PageHeader, Section, Panel, StatusDot } from "@/components/app/primitives";
import {
  MessageSquare,
  Phone,
  Bell,
  Smartphone,
  PhoneCall,
  Mail,
  Save,
  Play,
  Trash2,
  Grip,
  Clock,
  Info,
  X,
} from "lucide-react";
import { usePolicyStore, BUCKET_CADENCES } from "@/lib/policy-store";

const channels = [
  { icon: Bell, label: "Push App", tone: "info" },
  { icon: MessageSquare, label: "SMS", tone: "info" },
  { icon: Mail, label: "Email", tone: "info" },
  { icon: Phone, label: "OBD Call", tone: "warning" },
  { icon: Smartphone, label: "Manual Call", tone: "destructive" },
  { icon: MessageSquare, label: "WA Msg", tone: "success" },
  { icon: PhoneCall, label: "WA Call", tone: "success" },
];

const bucketDetails = [
  { name: "B0",       from: "0",   to: "0",   desc: "B0 · Due Date Official Alert" },
  { name: "B1",       from: "1",   to: "7",   desc: "B1 · Early Stage Grace Period" },
  { name: "B2",       from: "8",   to: "15",  desc: "B2 · Soft Escalation Governance" },
  { name: "B3",       from: "16",  to: "30",  desc: "B3 · Medium Risk Contact Protocol" },
  { name: "B1 (M1)", from: "31",  to: "37",  desc: "B1 (M1) · Medium Risk Governance" },
  { name: "B2 (M1)", from: "38",  to: "45",  desc: "B2 (M1) · Advanced Telecalling Allocation" },
  { name: "B3 (M1)", from: "46",  to: "60",  desc: "B3 (M1) · Supervisor Escalation Control" },
  { name: "M2",       from: "61",  to: "90",  desc: "M2 · Pre-Arbitration Legal Warning" },
  { name: "M3",       from: "91",  to: "120", desc: "M3 · Field Agent Personal Handoff" },
  { name: "M4",       from: "121", to: "150", desc: "M4 · Pre-Litigation Dossier Assembly" },
  { name: "M5",       from: "151", to: "180", desc: "M5 · Arbitration Notice Official Dispatch" },
  { name: "M6",       from: "181", to: "210", desc: "M6 (INFROTECH) · Write-Off Warning Stage" },
  { name: "FROSIGHT",  from: "211", to: "220", desc: "FROSIGHT · Bucket X Partner Recovery" },
  { name: "INFROTECH", from: "221", to: "230", desc: "INFROTECH · External Legal & Arbitration" },
];

// Use BUCKET_CADENCES from store as the single source of truth
const defaultCadences: Record<number, Array<{ dayNum: number; time: string; channel: string; priority: string }>> =
  Object.fromEntries(BUCKET_CADENCES.map((arr, i) => [i, arr]));

type Reminder = {
  id: string;
  channel: string;
  time: string;
  priority: string;
  dltId?: string;
  templateBody?: string;
};

// Build the initial state across all DPD days
// Enforce that all default cadences in a bucket apply to EVERY day in that bucket
const buildInitialSchedule = () => {
  const map: Record<number, Array<Reminder>> = {};
  for (let i = -1; i <= 220; i++) {
    map[i] = [];
  }
  bucketDetails.forEach((bucket, bIdx) => {
    const from = parseInt(bucket.from, 10);
    const to = parseInt(bucket.to, 10);
    if (!isNaN(from) && !isNaN(to)) {
      const steps = defaultCadences[bIdx] || [];
      const bucketReminders = steps.map((step, idx) => ({
        id: `init-${bIdx}-${idx}`,
        channel: step.channel,
        time: step.time,
        priority: step.priority
      })).sort((a, b) => a.time.localeCompare(b.time));

      for (let day = from; day <= to; day++) {
        map[day] = bucketReminders.map(rem => ({ ...rem, id: `${day}-${rem.id}` }));
      }
    }
  });
  return map;
};

export default function PolicyDesigner() {
  const { proposeAddBucket } = usePolicyStore();
  const [selectedBucketIndex, setSelectedBucketIndex] = useState(5); // Default B1 (M1) (index 5)
  const [scheduleState, setScheduleState] = useState<Record<number, Array<Reminder>>>(buildInitialSchedule);
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const [isExpanded, setIsExpanded] = useState(false);

  // Modal configuration states
  const [activeConfigTarget, setActiveConfigTarget] = useState<"bulk" | number | null>(null);
  const [editReminderId, setEditReminderId] = useState<string | null>(null);
  const [modalStep, setModalStep] = useState<"select_channel" | "configure_channel">("select_channel");
  const [modalChannel, setModalChannel] = useState<string>("Push App");
  const [modalTime, setModalTime] = useState<string>("10:00");
  const [modalPriority, setModalPriority] = useState<string>("Medium");
  const [modalDltId, setModalDltId] = useState<string>("");
  const [modalTemplateBody, setModalTemplateBody] = useState<string>("");

  // Simulation states
  const [isSimulating, setIsSimulating] = useState(false);
  const [simDayIndex, setSimDayIndex] = useState(-1);

  const getDaysInRange = () => {
    const from = parseInt(bucketDetails[selectedBucketIndex].from, 10);
    const to = parseInt(bucketDetails[selectedBucketIndex].to, 10);
    if (isNaN(from) || isNaN(to)) return [];
    const days: number[] = [];
    for (let i = from; i <= to; i++) {
      days.push(i);
    }
    return days;
  };

  const daysInRange = getDaysInRange();

  const showLocalToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 4000);
  };

  const openConfigModal = (target: "bulk" | number, reminderToEdit?: Reminder) => {
    setActiveConfigTarget(target);
    if (reminderToEdit) {
      setModalStep("configure_channel");
      setModalChannel(reminderToEdit.channel);
      setModalTime(reminderToEdit.time);
      setModalPriority(reminderToEdit.priority);
      setModalDltId(reminderToEdit.dltId || "");
      setModalTemplateBody(reminderToEdit.templateBody || "");
      setEditReminderId(reminderToEdit.id);
    } else {
      setModalStep("select_channel");
      setModalTime("10:00");
      setModalPriority("Medium");
      setModalDltId("");
      setModalTemplateBody("");
      setEditReminderId(null);
    }
  };

  const handleSelectChannelInModal = (channel: string) => {
    setModalChannel(channel);
    setModalStep("configure_channel");
  };

  const handleSaveConfig = () => {
    if (activeConfigTarget === null) return;
    
    if (activeConfigTarget === "bulk") {
      setScheduleState((prev) => {
        const updated = { ...prev };
        daysInRange.forEach(day => {
          let dayReminders = [...(updated[day] || [])];
          if (editReminderId) {
             const baseId = editReminderId.substring(editReminderId.indexOf('-') + 1);
             dayReminders = dayReminders.map(rem => 
               rem.id.endsWith(baseId) 
                 ? { ...rem, channel: modalChannel, time: modalTime, priority: modalPriority, dltId: modalDltId, templateBody: modalTemplateBody }
                 : rem
             );
          } else {
             const newId = Math.random().toString(36).substring(2, 9);
             dayReminders.push({
               id: `${day}-${newId}`,
               channel: modalChannel,
               time: modalTime,
               priority: modalPriority,
               dltId: modalDltId,
               templateBody: modalTemplateBody,
             });
          }
          updated[day] = dayReminders.sort((a, b) => a.time.localeCompare(b.time));
        });
        return updated;
      });
      showLocalToast(`Bulk ${editReminderId ? 'updated' : 'assigned'} ${modalChannel} at ${modalTime}.`);
    } else {
      const day = activeConfigTarget;
      setScheduleState((prev) => {
         let dayReminders = [...(prev[day] || [])];
         if (editReminderId) {
             dayReminders = dayReminders.map(rem => 
               rem.id === editReminderId 
                 ? { ...rem, channel: modalChannel, time: modalTime, priority: modalPriority, dltId: modalDltId, templateBody: modalTemplateBody }
                 : rem
             );
         } else {
             const newId = Math.random().toString(36).substring(2, 9);
             dayReminders.push({
               id: `${day}-${newId}`,
               channel: modalChannel,
               time: modalTime,
               priority: modalPriority,
               dltId: modalDltId,
               templateBody: modalTemplateBody,
             });
         }
         return {
           ...prev,
           [day]: dayReminders.sort((a, b) => a.time.localeCompare(b.time))
         };
      });
      showLocalToast(`${editReminderId ? 'Updated' : 'Added'} ${modalChannel} at ${modalTime} to Day ${day}.`);
    }
    setActiveConfigTarget(null);
    setEditReminderId(null);
  };

  const handleDeleteReminder = (day: number, id: string) => {
    setScheduleState(prev => ({
      ...prev,
      [day]: (prev[day] || []).filter(r => r.id !== id)
    }));
  };

  const clearDayReminders = (day: number) => {
    setScheduleState(prev => ({
      ...prev,
      [day]: []
    }));
  };

  // Simulate Timeline sequence through the range
  const startSimulation = () => {
    const activeDays = daysInRange.filter(d => (scheduleState[d] || []).length > 0);
    if (activeDays.length === 0) {
      showLocalToast("Please configure at least one active channel to simulate.");
      return;
    }
    setIsSimulating(true);
    setSimDayIndex(0);
  };

  useEffect(() => {
    if (isSimulating && simDayIndex >= 0) {
      if (simDayIndex < daysInRange.length) {
        const timer = setTimeout(() => {
          setSimDayIndex((prev) => prev + 1);
        }, 2500);
        return () => clearTimeout(timer);
      } else {
        setIsSimulating(false);
        setSimDayIndex(-1);
        showLocalToast("Simulation completed successfully.");
      }
    }
  }, [isSimulating, simDayIndex, daysInRange]);

  const handleSubmitProposal = () => {
    const bucketName = bucketDetails[selectedBucketIndex].name;
    proposeAddBucket(
      `${bucketName} Revised`, 
      `${bucketDetails[selectedBucketIndex].from}-${bucketDetails[selectedBucketIndex].to} DPD`,
      "Centralized DPD policy restructured successfully via full range timeline designer."
    );
    showLocalToast(`Policy draft for ${bucketName} submitted successfully to Approvals!`);
  };

  const activeDays = daysInRange.filter(d => (scheduleState[d] || []).length > 0);
  const totalReminders = activeDays.reduce((acc, d) => acc + (scheduleState[d]?.length || 0), 0);
  
  // Use the first day of the range as the representative for the Integrated Flow Preview
  const representativeDay = daysInRange[0];
  const representativeReminders = scheduleState[representativeDay] || [];

  return (
    <div>
      {/* Toast Alert Banner */}
      {toastMsg && (
        <div className="fixed top-4 right-4 z-50 rounded-lg bg-primary px-4 py-3 text-[13px] font-semibold text-primary-foreground shadow-lg flex items-center gap-2 transition animate-bounce">
          <Info className="h-4 w-4 shrink-0" />
          <span>{toastMsg}</span>
        </div>
      )}

      <PageHeader
        eyebrow={`Policy Designer · POL-DPD-0${selectedBucketIndex + 1} · Draft`}
        title={`${bucketDetails[selectedBucketIndex].name} · Intensive Multi-Touch Strategy Cadence`}
        description={`Orchestrate channel sequence, timing windows, priorities, and escalation rules for ${bucketDetails[selectedBucketIndex].name} collection stage.`}
        actions={
          <>
            <button 
              onClick={startSimulation}
              disabled={isSimulating}
              className={`inline-flex items-center gap-2 rounded-lg border border-border bg-surface-2/60 px-3.5 py-2 text-[12.5px] font-medium transition hover:bg-surface-2 ${
                isSimulating ? "opacity-55 cursor-not-allowed" : ""
              }`}
            >
              <Play className="h-3.5 w-3.5" /> 
              {isSimulating ? `Simulating (Day ${daysInRange[simDayIndex]})` : "Simulate Policy Rule"}
            </button>
            <button 
              onClick={handleSubmitProposal}
              className="inline-flex items-center gap-2 rounded-lg bg-gradient-to-b from-primary to-primary/85 px-3.5 py-2 text-[12.5px] font-semibold text-primary-foreground shadow-[0_10px_30px_-10px_var(--color-primary)] hover:brightness-110 transition"
            >
              <Save className="h-3.5 w-3.5" /> Submit to Executive Approval
            </button>
          </>
        }
      />

      <div className="grid grid-cols-1 gap-0 xl:grid-cols-[280px_1fr]">
        {/* Left palette */}
        <Section className="xl:border-r xl:border-border">
          <div className="space-y-5">
            <Panel className="p-4 flex flex-col overflow-hidden">
              <div className="mb-3 text-[10.5px] font-semibold uppercase tracking-[0.18em] text-muted-foreground">
                Lifecycle Bucket
              </div>
              <style>{`
                .hide-scrollbar::-webkit-scrollbar {
                  display: none;
                }
              `}</style>
              <div 
                className="overflow-y-auto hide-scrollbar space-y-1" 
                style={{ maxHeight: '180px', scrollbarWidth: 'none', msOverflowStyle: 'none' }}
              >
                {bucketDetails.map((b, i) => (
                  <label key={b.name} className="flex items-center gap-2 py-1.5 text-[13px] cursor-pointer hover:text-primary transition select-none">
                    <input 
                      type="radio" 
                      name="p" 
                      checked={selectedBucketIndex === i} 
                      onChange={() => setSelectedBucketIndex(i)} 
                      className="accent-primary" 
                    />
                    {b.name} {b.name.includes("-") || b.name.includes("FROSIGHT") || b.name.includes("INFROTECH") ? "" : "DPD"}
                  </label>
                ))}
              </div>
            </Panel>

            <Panel className="p-4">
              <div className="mb-3 text-[10.5px] font-semibold uppercase tracking-[0.18em] text-muted-foreground">
                DPD Bucket Stage
              </div>
              <div className="flex items-center gap-2">
                <input value={bucketDetails[selectedBucketIndex].from} readOnly className="w-16 rounded-md border border-border bg-surface-2/60 px-2 py-1.5 text-center text-[13px] font-mono outline-none" />
                <span className="text-muted-foreground">→</span>
                <input value={bucketDetails[selectedBucketIndex].to} readOnly className="w-16 rounded-md border border-border bg-surface-2/60 px-2 py-1.5 text-center text-[13px] font-mono outline-none" />
              </div>
              <div className="mt-3 text-[11px] text-muted-foreground">{bucketDetails[selectedBucketIndex].desc}</div>
            </Panel>
          </div>
        </Section>

        {/* Timeline canvas */}
        <Section>
          <Panel className="p-5 flex flex-col h-full overflow-hidden">
            <div className="mb-4">
              <div className="text-[10.5px] font-semibold uppercase tracking-[0.18em] text-muted-foreground">
                Policy Strategy Timeline
              </div>
              <div className="text-[15px] font-semibold flex items-center justify-between">
                <span>{bucketDetails[selectedBucketIndex].name} Stage · {daysInRange.length} Days Range</span>
                <span className="text-[12.5px] font-medium text-muted-foreground">{totalReminders} Total Reminders</span>
              </div>
            </div>

            {/* Integrated Summary Timeline Card */}
            <div 
              onClick={() => setIsExpanded(!isExpanded)}
              className={`mb-4 rounded-xl border p-4 cursor-pointer transition ${
                isExpanded 
                  ? "border-primary/45 bg-primary/5 shadow-sm" 
                  : "border-border bg-surface-2/30 hover:border-primary/30 hover:bg-surface-2/60"
              }`}
            >
              <div className="flex items-center justify-between mb-3">
                <span className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
                  <button
                    onClick={(e) => { e.stopPropagation(); openConfigModal("bulk"); }}
                    className="p-1 rounded-md bg-surface-2 border border-border hover:border-primary hover:text-primary transition shrink-0 shadow-sm"
                    title="Configure Bulk Channel for Stage"
                  >
                    <Grip className="h-4 w-4 shrink-0" />
                  </button>
                  Integrated Flow Preview
                </span>
                <span className="text-[11px] text-primary font-semibold flex items-center gap-1">
                  {isExpanded ? "Click to collapse detailed view" : "Click to expand day-wise list"}
                  <span className="text-xs">{isExpanded ? "▲" : "▼"}</span>
                </span>
              </div>
              
              {representativeReminders.length === 0 ? (
                <div className="text-[12.5px] text-muted-foreground italic py-2">
                  No reminders configured for this flow. Click the Grip icon to add one.
                </div>
              ) : (
                <div className="flex flex-wrap items-center gap-2.5 py-1">
                  {representativeReminders.map((rem, i) => {
                    const ch = channels.find(c => c.label === rem.channel);
                    const Icon = ch ? ch.icon : Bell;
                    const tone = ch ? ch.tone : "info";
                    
                    let toneClass = "bg-info/15 border-info/30 text-info";
                    if (tone === "warning") toneClass = "bg-warning/15 border-warning/30 text-warning";
                    if (tone === "destructive") toneClass = "bg-destructive/15 border-destructive/30 text-destructive";
                    if (tone === "success") toneClass = "bg-success/15 border-success/30 text-success";

                    return (
                      <div key={rem.id} className="flex items-center gap-2">
                        <div 
                          className={`flex items-center gap-2 px-3 py-2 rounded-lg border cursor-pointer hover:shadow-md transition ${toneClass}`}
                          onClick={(e) => { e.stopPropagation(); openConfigModal("bulk", rem); }}
                          title="Click to view/edit template details"
                        >
                          <span className="font-mono text-[11px]">{rem.time}</span>
                          <span className="w-px h-3 bg-current/25" />
                          <Icon className="h-3.5 w-3.5" />
                          <span className="text-[11.5px] font-bold">{rem.channel}</span>
                        </div>
                        {i < representativeReminders.length - 1 && (
                          <span className="text-muted-foreground/45 text-xs font-bold font-mono">➔</span>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* List of ALL Days in range - Scrollable (Only shown if expanded) */}
            {isExpanded && (
              <ul 
                className="flex-1 overflow-y-auto hide-scrollbar space-y-2.5 pt-1"
                style={{ maxHeight: '400px', scrollbarWidth: 'none', msOverflowStyle: 'none' }}
              >
                {daysInRange.map((dayNum, idx) => {
                  const dayReminders = scheduleState[dayNum] || [];
                  const isCurrentActiveSim = isSimulating && simDayIndex === idx;

                  return (
                    <li
                      key={dayNum}
                      className={`group flex items-center gap-4 rounded-lg border px-4 py-3 transition ${
                        isCurrentActiveSim 
                          ? "border-primary bg-primary/10 shadow-[0_0_12px_rgba(var(--color-primary),0.2)] animate-pulse" 
                          : "border-border bg-surface-2/45 hover:border-primary/45 hover:bg-surface-2/70"
                      }`}
                    >
                      {/* Grip Handle for this specific day */}
                      <button 
                        onClick={() => openConfigModal(dayNum)}
                        className="p-1 rounded-md bg-surface-2 border border-border hover:border-primary hover:text-primary transition shrink-0 shadow-sm"
                        title="Configure Reminder for Day"
                      >
                        <Grip className="h-3.5 w-3.5 shrink-0 cursor-pointer" />
                      </button>

                      {/* Day label */}
                      <span className="text-[11.5px] font-bold uppercase tracking-wide text-muted-foreground shrink-0 w-[60px]">
                        {dayNum < 0 ? `${dayNum} Day` : `Day ${dayNum}`}
                      </span>

                      {/* Timeline (Reminders for this day) */}
                      <div className="flex-1 flex flex-wrap items-center gap-2">
                        {dayReminders.length > 0 ? (
                          dayReminders.map((rem, i) => {
                            const ch = channels.find(c => c.label === rem.channel);
                            const Icon = ch ? ch.icon : Bell;
                            const tone = ch ? ch.tone : "info";

                            let toneClass = "bg-info/15 border-info/40 text-info";
                            if (tone === "warning") toneClass = "bg-warning/15 border-warning/40 text-warning";
                            if (tone === "destructive") toneClass = "bg-destructive/15 border-destructive/40 text-destructive";
                            if (tone === "success") toneClass = "bg-success/15 border-success/40 text-success";

                            return (
                              <div key={rem.id} className="flex items-center gap-1.5">
                                <span 
                                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[11px] font-semibold tracking-wide border cursor-pointer hover:shadow-sm transition ${toneClass}`}
                                  onClick={(e) => { e.stopPropagation(); openConfigModal(dayNum, rem); }}
                                  title="Click to view/edit template details"
                                >
                                  <span className="font-mono opacity-80">{rem.time}</span>
                                  <Icon className="h-3.5 w-3.5 shrink-0" />
                                  {rem.channel}
                                  <button 
                                    onClick={(e) => { e.stopPropagation(); handleDeleteReminder(dayNum, rem.id); }}
                                    className="ml-1 opacity-60 hover:opacity-100 transition"
                                    title="Remove this action"
                                  >
                                    <X className="h-3 w-3" />
                                  </button>
                                </span>
                                {i < dayReminders.length - 1 && (
                                  <span className="text-muted-foreground/30 text-xs font-bold font-mono">➔</span>
                                )}
                              </div>
                            );
                          })
                        ) : (
                          <span className="text-[11px] text-muted-foreground/50 italic font-medium">Rest Day - No actions</span>
                        )}
                      </div>

                      {/* Delete button (Clears entire day) */}
                      <button 
                        onClick={() => clearDayReminders(dayNum)}
                        disabled={dayReminders.length === 0}
                        className="grid h-7 w-7 place-items-center rounded-md border border-transparent text-muted-foreground hover:bg-destructive/10 hover:text-destructive hover:border-destructive/30 transition disabled:opacity-30 disabled:cursor-not-allowed shrink-0"
                        title="Clear all reminders for this day"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </Panel>
        </Section>
      </div>

      {/* Configuration Dialog / Modal */}
      {activeConfigTarget !== null && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-sm p-4">
          <div className="w-full max-w-lg rounded-xl border border-border bg-surface-1 p-6 shadow-2xl animate-in fade-in zoom-in-95 duration-200">
            {/* Header */}
            <div className="mb-5 flex justify-between items-start">
              <div>
                <h3 className="text-[16px] font-bold text-foreground">
                  {editReminderId 
                    ? (activeConfigTarget === "bulk" ? "Edit Bulk Reminder" : `Edit Day ${activeConfigTarget} Reminder`)
                    : (activeConfigTarget === "bulk" ? "Bulk Channel Configuration" : `Configure Day ${activeConfigTarget} Reminder`)
                  }
                </h3>
                <p className="text-[12px] text-muted-foreground mt-1">
                  {editReminderId
                    ? "Update DLT template, delivery timing, and priority settings."
                    : (activeConfigTarget === "bulk"
                      ? `Set scheduling and DLT templates for all days in ${bucketDetails[selectedBucketIndex].name} Stage.`
                      : "Customize DLT template, delivery timing and priority settings.")
                  }
                </p>
              </div>
              <button 
                onClick={() => { setActiveConfigTarget(null); setEditReminderId(null); }}
                className="p-1.5 rounded-md hover:bg-surface-2 text-muted-foreground transition"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {modalStep === "select_channel" ? (
              <div className="mb-5">
                <label className="text-[10.5px] font-semibold uppercase tracking-[0.12em] text-muted-foreground block mb-3">
                  Select Channel to Add
                </label>
                <div className="grid grid-cols-4 gap-2">
                  {channels.map((ch) => {
                    const Icon = ch.icon;
                    return (
                      <button
                        key={ch.label}
                        type="button"
                        onClick={() => handleSelectChannelInModal(ch.label)}
                        className="flex flex-col items-center justify-center gap-2 p-3 rounded-xl border border-border bg-surface-2/40 hover:bg-surface-2 hover:border-primary/40 hover:text-primary transition text-foreground shadow-sm"
                      >
                        <Icon className="h-5 w-5 shrink-0" />
                        <span className="text-[11.5px] font-medium">{ch.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            ) : (
              <div className="animate-in fade-in slide-in-from-right-4 duration-200">
                <div className="flex items-center gap-2 mb-5 p-3 rounded-lg bg-surface-2/60 border border-border">
                  {!editReminderId && (
                    <>
                      <button 
                        onClick={() => setModalStep("select_channel")}
                        className="text-[11px] font-semibold text-primary hover:underline"
                      >
                        ← Back
                      </button>
                      <span className="w-px h-4 bg-border mx-1" />
                    </>
                  )}
                  <span className="text-[12.5px] font-semibold flex items-center gap-1.5">
                    Selected: {modalChannel}
                  </span>
                </div>

                {/* Row fields: Timing & Priority */}
                <div className="grid grid-cols-2 gap-4 mb-5">
                  <div>
                    <label className="text-[10.5px] font-semibold uppercase tracking-[0.12em] text-muted-foreground block mb-2 flex items-center gap-1">
                      <Clock className="h-3 w-3" /> Delivery Timing
                    </label>
                    <input
                      type="text"
                      value={modalTime}
                      onChange={(e) => setModalTime(e.target.value)}
                      placeholder="10:00"
                      className="w-full rounded-lg border border-border bg-surface-2/60 px-3 py-2 text-[13px] font-mono outline-none focus:border-primary focus:bg-background transition"
                    />
                  </div>

                  <div>
                    <label className="text-[10.5px] font-semibold uppercase tracking-[0.12em] text-muted-foreground block mb-2">
                      Priority
                    </label>
                    <select
                      value={modalPriority}
                      onChange={(e) => setModalPriority(e.target.value)}
                      className="w-full rounded-lg border border-border bg-surface-2/60 px-3 py-2 text-[13px] outline-none focus:border-primary focus:bg-background transition cursor-pointer"
                    >
                      <option value="Low">Low Priority</option>
                      <option value="Medium">Medium Priority</option>
                      <option value="High">High Priority</option>
                      <option value="Critical">Critical Priority</option>
                    </select>
                  </div>
                </div>

                {/* DLT Template Metadata */}
                <div className="space-y-4 mb-6">
                  <div>
                    <label className="text-[10.5px] font-semibold uppercase tracking-[0.12em] text-muted-foreground block mb-2">
                      DLT Template ID (Optional)
                    </label>
                    <input
                      type="text"
                      value={modalDltId}
                      onChange={(e) => setModalDltId(e.target.value)}
                      placeholder="e.g. DLT-110716895"
                      className="w-full rounded-lg border border-border bg-surface-2/60 px-3 py-2 text-[13px] font-mono outline-none focus:border-primary focus:bg-background transition"
                    />
                  </div>

                  <div>
                    <label className="text-[10.5px] font-semibold uppercase tracking-[0.12em] text-muted-foreground block mb-2">
                      Template Message Body (Optional)
                    </label>
                    <textarea
                      value={modalTemplateBody}
                      onChange={(e) => setModalTemplateBody(e.target.value)}
                      placeholder="Enter message template text..."
                      rows={3}
                      className="w-full rounded-lg border border-border bg-surface-2/60 px-3 py-2 text-[13px] outline-none focus:border-primary focus:bg-background transition resize-none"
                    />
                  </div>
                </div>

                {/* Actions */}
                <div className="flex items-center justify-end gap-2.5 pt-4 border-t border-border">
                  <button
                    type="button"
                    onClick={() => { setActiveConfigTarget(null); setEditReminderId(null); }}
                    className="px-4 py-2 rounded-lg border border-border hover:bg-surface-2 text-[12.5px] font-semibold transition"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={handleSaveConfig}
                    className="px-4 py-2 rounded-lg bg-primary text-primary-foreground shadow-sm hover:brightness-110 text-[12.5px] font-semibold transition"
                  >
                    {editReminderId ? "Save Changes" : "Save & Apply"}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
      <div className="h-10" />
    </div>
  );
}
