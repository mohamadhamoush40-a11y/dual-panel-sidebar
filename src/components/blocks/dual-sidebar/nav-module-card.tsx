import { ArrowUpRight } from "lucide-react";

import { safeHref } from "./safe-href";
import { NavIcon } from "./appearance/icon-provider";
import { useSidebarMode } from "./sidebar-mode-context";
import type { NavModule } from "./types";

export function NavModuleCard({ module }: { module: NavModule }) {
  const { Link } = useSidebarMode().config.router;
  const Icon = module.icon;
  return (
    <div className="sidebar-module-card flex items-center gap-2.5">
      <span className="sidebar-module-tile flex size-8 shrink-0 items-center justify-center rounded-lg border border-sidebar-primary-border bg-sidebar-primary-soft text-sidebar-primary">
        <NavIcon icon={Icon} />
      </span>
      <span className="sidebar-heading min-w-0 flex-1 truncate text-sm font-semibold text-sidebar-foreground">{module.label}</span>
      <Link
        to={safeHref(module.cardHref ?? module.href)}
        aria-label={`Open ${module.label}`}
        className="flex size-6 items-center justify-center rounded-md text-sidebar-foreground/60 outline-hidden hover:bg-sidebar-accent hover:text-sidebar-foreground focus-visible:ring-2 focus-visible:ring-sidebar-ring"
      >
        <ArrowUpRight className="size-3.5 rtl:-scale-x-100" strokeWidth={1.5} />
      </Link>
    </div>
  );
}
