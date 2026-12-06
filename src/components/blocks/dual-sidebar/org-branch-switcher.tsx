import { Building2, ChevronsUpDown, GitBranch } from "lucide-react";

/** Demo org / branch switcher for the header slot (no menu yet). */
export function OrgBranchSwitcher({ org, branch }: { org: string; branch: string }) {
  return (
    <button
      type="button"
      className="flex h-8 max-w-80 items-center gap-2 rounded-lg border border-sidebar-border bg-sidebar-accent/40 px-2.5 text-sm outline-hidden hover:bg-sidebar-accent focus-visible:ring-2 focus-visible:ring-sidebar-ring"
    >
      <Building2 className="size-4 shrink-0 text-sidebar-primary" strokeWidth={1.5} />
      <span className="min-w-0 max-w-36 truncate font-medium">{org}</span>
      <span className="text-sidebar-foreground/40">/</span>
      <GitBranch className="size-3.5 shrink-0 text-sidebar-foreground/70" strokeWidth={1.5} />
      <span className="min-w-0 max-w-24 truncate">{branch}</span>
      <ChevronsUpDown className="size-3.5 shrink-0 text-sidebar-foreground/60" strokeWidth={1.5} />
    </button>
  );
}
