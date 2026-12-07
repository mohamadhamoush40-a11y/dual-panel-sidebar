import { useState } from "react";

import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";

import { safeHref } from "./safe-href";
import { NavIcon } from "./appearance/icon-provider";
import { useSidebarDirection } from "./use-sidebar-direction";
import { useSidebarHover, useSidebarMode } from "./sidebar-mode-context";
import type { IconRef } from "./types";

export const railRowClass = cn(
  "sidebar-nav-row relative flex h-8 items-center rounded-lg text-sm text-sidebar-foreground/80 outline-hidden transition-colors motion-reduce:transition-none",
  "hover:bg-sidebar-accent hover:text-sidebar-foreground focus-visible:ring-2 focus-visible:ring-sidebar-ring",
  "rail-open:mx-2 rail-open:gap-2.5 rail-open:px-2",
  "rail-closed:mx-3 rail-closed:w-8 rail-closed:justify-center",
);

/** Rail entry: inner active bar when labels show, gutter bar beside the 32px tile when collapsed. */
export function NavRailItem({
  label,
  href,
  icon: Icon,
  active,
}: {
  label: string;
  href: string;
  icon?: IconRef | undefined;
  active: boolean;
}) {
  const { Link } = useSidebarMode().config.router;
  const { railOpen } = useSidebarHover();
  const [tip, setTip] = useState(false);
  const direction = useSidebarDirection();

  return (
    <Tooltip open={tip && !railOpen} onOpenChange={setTip}>
      <TooltipTrigger asChild>
        <Link
          to={safeHref(href)}
          aria-current={active ? "page" : undefined}
          aria-label={label}
          className={cn(
            railRowClass,
            active &&
              "sidebar-active bg-sidebar-primary-soft text-sidebar-primary hover:bg-sidebar-primary-soft hover:text-sidebar-primary",
          )}
        >
          {active && (
            <span
              aria-hidden
              className="sidebar-indicator absolute inset-y-1 start-0 w-0.5 rounded-full bg-sidebar-indicator rail-closed:-start-1"
            />
          )}
          {Icon && <NavIcon icon={Icon} />}
          <span className="truncate whitespace-nowrap rail-closed:hidden">{label}</span>
        </Link>
      </TooltipTrigger>
      <TooltipContent side={direction === "rtl" ? "left" : "right"}>{label}</TooltipContent>
    </Tooltip>
  );
}
