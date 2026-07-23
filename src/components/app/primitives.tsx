import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { ArrowUpRight, ArrowDownRight } from "lucide-react";

export function PageHeader({
  eyebrow,
  title,
  description,
  actions,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  actions?: ReactNode;
}) {
  return (
    <div className="flex flex-col gap-4 border-b border-border px-4 py-8 md:flex-row md:items-end md:justify-between md:px-8 md:py-10">
      <div className="min-w-0 max-w-3xl">
        {eyebrow && (
          <div className="mb-2 text-[11px] font-semibold uppercase tracking-[0.22em] text-muted-foreground">
            {eyebrow}
          </div>
        )}
        <h1 className="text-[26px] font-semibold leading-tight tracking-tight text-foreground md:text-[32px]">
          {title}
        </h1>
        {description && (
          <p className="mt-2 max-w-2xl text-[13.5px] leading-relaxed text-muted-foreground">
            {description}
          </p>
        )}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </div>
  );
}

export function Section({
  title,
  description,
  right,
  children,
  className,
}: {
  title?: string;
  description?: string;
  right?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section className={cn("px-4 py-6 md:px-8", className)}>
      {(title || right) && (
        <div className="mb-4 flex items-end justify-between gap-4">
          <div>
            {title && (
              <h2 className="text-[13px] font-semibold uppercase tracking-[0.18em] text-muted-foreground">
                {title}
              </h2>
            )}
            {description && (
              <p className="mt-1 text-[13px] text-muted-foreground/80">{description}</p>
            )}
          </div>
          {right}
        </div>
      )}
      {children}
    </section>
  );
}

export function Panel({
  children,
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement> & {
  children: ReactNode;
  className?: string;
}) {
  return <div className={cn("panel", className)} {...props}>{children}</div>;
}

export function Stat({
  label,
  value,
  delta,
  trend,
  hint,
}: {
  label: string;
  value: string;
  delta?: string;
  trend?: "up" | "down" | "flat";
  hint?: string;
}) {
  return (
    <Panel className="flex flex-col gap-3 p-5">
      <div className="flex items-center justify-between">
        <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-muted-foreground">
          {label}
        </span>
        {delta && (
          <span
            className={cn(
              "inline-flex items-center gap-1 rounded-full border px-1.5 py-0.5 text-[10.5px] font-semibold",
              trend === "up" &&
                "border-success/30 bg-success/10 text-success",
              trend === "down" &&
                "border-destructive/30 bg-destructive/10 text-destructive",
              trend === "flat" &&
                "border-border bg-muted/40 text-muted-foreground"
            )}
          >
            {trend === "up" && <ArrowUpRight className="h-3 w-3" />}
            {trend === "down" && <ArrowDownRight className="h-3 w-3" />}
            {delta}
          </span>
        )}
      </div>
      <div className="text-[28px] font-semibold leading-none tracking-tight tabular-nums">
        {value}
      </div>
      {hint && <div className="text-[11.5px] text-muted-foreground">{hint}</div>}
    </Panel>
  );
}

export function StatusDot({
  tone = "success",
}: {
  tone?: "success" | "warning" | "destructive" | "info" | "muted";
}) {
  const map: Record<string, string> = {
    success: "bg-success shadow-[0_0_8px_var(--color-success)]",
    warning: "bg-warning shadow-[0_0_8px_var(--color-warning)]",
    destructive: "bg-destructive shadow-[0_0_8px_var(--color-destructive)]",
    info: "bg-info shadow-[0_0_8px_var(--color-info)]",
    muted: "bg-muted-foreground/50",
  };
  return <span className={cn("inline-block h-1.5 w-1.5 rounded-full", map[tone])} />;
}

export function Kbd({ children }: { children: ReactNode }) {
  return (
    <kbd className="rounded border border-border bg-surface-2/70 px-1.5 py-0.5 font-mono text-[10.5px] text-muted-foreground">
      {children}
    </kbd>
  );
}