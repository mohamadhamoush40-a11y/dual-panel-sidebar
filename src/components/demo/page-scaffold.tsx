import type { ReactNode } from "react";

import type { NavIconComponent } from "@/components/blocks/dual-sidebar";

export function PageActions({ children }: { children: ReactNode }) {
  return (
    <div className="sticky top-0 z-10 flex h-12 items-center gap-2 border-b border-border bg-background/90 px-3 backdrop-blur">
      {children}
    </div>
  );
}

export function ActionButton({ icon: Icon, children }: { icon: NavIconComponent; children: ReactNode }) {
  return (
    <button
      type="button"
      className="inline-flex h-8 items-center gap-1.5 rounded-md border border-sidebar-primary-border bg-sidebar-primary-soft px-3 text-sm font-medium text-primary hover:brightness-125"
    >
      <Icon className="size-4" strokeWidth={1.5} />
      {children}
    </button>
  );
}

export function PageHeader({
  icon: Icon,
  title,
  description,
  badges = [],
}: {
  icon: NavIconComponent;
  title: string;
  description: string;
  badges?: string[];
}) {
  return (
    <div className="flex items-start gap-3">
      <span className="flex size-10 shrink-0 items-center justify-center rounded-lg border border-border bg-card text-primary">
        <Icon className="size-5" strokeWidth={1.5} />
      </span>
      <div className="min-w-0">
        <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">{title}</h1>
        <p className="mt-1 text-muted-foreground">{description}</p>
        {badges.length > 0 && (
          <div className="mt-2 flex flex-wrap gap-2">
            {badges.map((b) => (
              <span key={b} className="rounded-full border border-border bg-card px-2.5 py-0.5 font-mono text-xs">
                {b}
              </span>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export function StatCard({ label, value, hint }: { label: string; value: string; hint: string }) {
  return (
    <div className="relative overflow-hidden rounded-xl border border-border bg-card p-5">
      <div aria-hidden className="absolute inset-x-0 top-0 h-px bg-linear-to-r from-primary/70 via-primary/20 to-transparent" />
      <div className="text-sm font-medium">{label}</div>
      <div className="mt-2 text-3xl font-bold tabular-nums">{value}</div>
      <div className="mt-2 text-sm text-muted-foreground">{hint}</div>
    </div>
  );
}
