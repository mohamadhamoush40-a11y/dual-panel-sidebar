import { ArrowUpRight } from "lucide-react";

import { cn } from "@/lib/utils";

import { safeHref } from "./safe-href";
import { NavIcon } from "./appearance/icon-provider";
import { useSidebarMode } from "./sidebar-mode-context";
import type { NavItem } from "./types";

/** Item row used by the secondary panel and mobile nav: label always visible, inner active bar. */
export function NavLinkRow({
  item,
  active,
  onNavigate,
}: {
  item: NavItem;
  active: boolean;
  onNavigate?: (() => void) | undefined;
}) {
  const { Link } = useSidebarMode().config.router;
  const Icon = item.icon;
  const className = cn(
    "sidebar-nav-row group/row relative flex h-8 items-center gap-2.5 rounded-lg px-2 text-sm text-sidebar-foreground/80 outline-hidden transition-colors motion-reduce:transition-none",
    "hover:bg-sidebar-accent hover:text-sidebar-foreground focus-visible:ring-2 focus-visible:ring-sidebar-ring",
    active && "sidebar-active bg-sidebar-primary-soft text-sidebar-primary hover:bg-sidebar-primary-soft hover:text-sidebar-primary",
    item.disabled && "pointer-events-none opacity-50",
  );
  const body = (
    <>
      {active && (
        <span aria-hidden className="sidebar-indicator absolute inset-y-1 start-0 w-0.5 rounded-full bg-sidebar-indicator" />
      )}
      {Icon && <NavIcon icon={Icon} />}
      <span className="min-w-0 flex-1 truncate">{item.label}</span>
      {item.badge !== undefined && (
        <span className="font-mono text-[11px] text-sidebar-foreground/60">{item.badge}</span>
      )}
      {item.external && (
        <ArrowUpRight className="sidebar-external-arrow size-3.5 shrink-0 text-sidebar-foreground/50 rtl:-scale-x-100" strokeWidth={1.5} />
      )}
    </>
  );
  if (item.external) {
    return (
      <a href={safeHref(item.href)} target="_blank" rel="noopener noreferrer" className={className} onClick={onNavigate} aria-current={active ? "page" : undefined}>
        {body}
      </a>
    );
  }
  return (
    <Link
      to={safeHref(item.href)}
      className={className}
      aria-current={active ? "page" : undefined}
      onClick={onNavigate}
    >
      {body}
    </Link>
  );
}
