import { PageHeader, Section, Panel, StatusDot } from "@/components/app/primitives";
import { Plus, MessageSquare, Phone, Bell, PhoneCall, Mail, Smartphone, ArrowRight } from "lucide-react";

const strategies = [
  {
    name: "Strategy Alpha · Due Date Nudge",
    who: "B0 Stage",
    steps: [
      { time: "09:00", ch: "Push App", icon: Bell, tone: "info" },
      { time: "18:00", ch: "WhatsApp Msg", icon: MessageSquare, tone: "success" },
    ],
    usage: "12 DPD Rules",
  },
  {
    name: "Strategy Beta · Early DPD Cadence",
    who: "B1 & B2 & B3 Buckets",
    steps: [
      { time: "10:00", ch: "OBD Call", icon: Phone, tone: "warning" },
      { time: "14:00", ch: "WhatsApp Msg", icon: MessageSquare, tone: "success" },
      { time: "17:30", ch: "SMS Nudge", icon: MessageSquare, tone: "info" },
    ],
    usage: "49 DPD Rules",
  },
  {
    name: "Strategy Gamma · Intensive Cadence",
    who: "B1(M1) & B2(M1) & B3(M1) Buckets",
    steps: [
      { time: "09:30", ch: "WhatsApp Call", icon: PhoneCall, tone: "success" },
      { time: "13:00", ch: "OBD Call", icon: Phone, tone: "warning" },
      { time: "16:30", ch: "Manual Call", icon: Smartphone, tone: "destructive" },
    ],
    usage: "32 DPD Rules",
  },
  {
    name: "Strategy Delta · External Partner Recovery",
    who: "M2 - M6 & Frosight / Infrotech",
    steps: [
      { time: "10:00", ch: "Manual Call", icon: Smartphone, tone: "destructive" },
      { time: "15:00", ch: "Legal Email & Notice", icon: Mail, tone: "destructive" },
    ],
    usage: "44 DPD Rules",
  },
];

export default function Strategies() {
  return (
    <div>
      <PageHeader
        eyebrow="Communication Strategy Rulebook"
        title="Official Communication Strategies Power Every DPD Policy."
        description="Define structured communication sequences once. Assign them across DPD buckets, portfolio types, and regional governance policies with executive sign-off."
        actions={
          <button className="inline-flex items-center gap-2 rounded-lg bg-gradient-to-b from-primary to-primary/85 px-3.5 py-2 text-[12.5px] font-semibold text-primary-foreground shadow-[0_10px_30px_-10px_var(--color-primary)]">
            <Plus className="h-3.5 w-3.5" /> Define Strategy Plan
          </button>
        }
      />

      <Section>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-2">
          {strategies.map((s) => (
            <Panel key={s.name} className="p-5">
              <div className="mb-4 flex items-start justify-between">
                <div>
                  <div className="text-[11px] font-semibold uppercase tracking-[0.18em] text-primary/90">
                    {s.who}
                  </div>
                  <div className="mt-1 text-[18px] font-semibold tracking-tight">{s.name}</div>
                </div>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-surface-2/60 px-2.5 py-0.5 text-[10.5px] font-medium text-muted-foreground">
                  Governs {s.usage}
                </span>
              </div>

              <ol className="flex flex-wrap items-center gap-2">
                {s.steps.map((step, i) => (
                  <li key={`${s.name}-${i}`} className="flex items-center gap-2">
                    <div className="flex items-center gap-2 rounded-lg border border-border bg-surface-2/60 px-3 py-2">
                      <StatusDot tone={step.tone as "info"} />
                      <step.icon className="h-3.5 w-3.5 text-muted-foreground" />
                      <div className="leading-tight">
                        <div className="font-mono text-[11px] text-muted-foreground">{step.time}</div>
                        <div className="text-[12px] font-medium">{step.ch}</div>
                      </div>
                    </div>
                    {i < s.steps.length - 1 && (
                      <ArrowRight className="h-3.5 w-3.5 text-muted-foreground/60" />
                    )}
                  </li>
                ))}
              </ol>

              <div className="mt-4 flex items-center justify-between border-t border-border pt-4 text-[11.5px] text-muted-foreground">
                <span>Rulebook v{Math.floor(Math.random() * 5) + 1}.0 · Published</span>
                <button className="rounded-md border border-border bg-surface-2/60 px-2.5 py-1 text-[11.5px] font-medium hover:bg-surface-2">
                  Inspect Strategy
                </button>
              </div>
            </Panel>
          ))}
        </div>
      </Section>
      <div className="h-10" />
    </div>
  );
}
