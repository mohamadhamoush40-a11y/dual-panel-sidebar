import { Check, ChevronDown, PanelLeft, PanelLeftClose, Sparkles } from "lucide-react";
import { useState } from "react";

import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { cn } from "@/lib/utils";

import { useOverlayLock, useSidebarMode } from "./sidebar-mode-context";
import type { SidebarMode } from "./types";

const OPTIONS: { mode: SidebarMode; label: string; icon: typeof Sparkles; show: string }[] = [
  { mode: "expanded", label: "Expanded", icon: PanelLeft, show: "in-data-[mode=expanded]:inline" },
  { mode: "hover", label: "Expand on hover", icon: Sparkles, show: "in-data-[mode=hover]:inline" },
  { mode: "collapsed", label: "Collapsed", icon: PanelLeftClose, show: "in-data-[mode=collapsed]:inline" },
];

/** Trigger look is CSS-driven from html[data-mode] so server and client markup always agree. */
export function SidebarModeSwitcher() {
  const { mode, setMode } = useSidebarMode();
  const [open, setOpen] = useState(false);
  const setLock = useOverlayLock();

  return (
    <Popover
      open={open}
      onOpenChange={(o) => {
        setOpen(o);
        setLock(o);
      }}
    >
      <PopoverTrigger
        aria-label="Sidebar mode"
        className={cn(
          "flex items-center rounded-lg border border-sidebar-border text-sm text-sidebar-foreground outline-hidden transition-colors hover:bg-sidebar-accent focus-visible:ring-2 focus-visible:ring-sidebar-ring",
          "rail-open:h-9 rail-open:w-full rail-open:gap-2 rail-open:px-2.5",
          "rail-closed:mx-auto rail-closed:size-8 rail-closed:justify-center rail-closed:border-sidebar-primary-border rail-closed:bg-sidebar-primary-soft rail-closed:text-sidebar-primary",
        )}
      >
        <Sparkles className="hidden size-4 shrink-0 text-sidebar-primary in-data-[mode=hover]:block" strokeWidth={1.5} />
        <PanelLeftClose className="hidden size-4 shrink-0 rail-closed:in-data-[mode=collapsed]:block" strokeWidth={1.5} />
        <span className="min-w-0 flex-1 truncate text-start rail-closed:hidden">
          {OPTIONS.map((o) => (
            <span key={o.mode} className={cn("hidden", o.show)}>
              {o.label}
            </span>
          ))}
        </span>
        <ChevronDown className="size-4 shrink-0 text-sidebar-foreground/70 rail-closed:hidden" strokeWidth={1.5} />
      </PopoverTrigger>
      <PopoverContent
        side="top"
        align="start"
        className="w-(--radix-popover-trigger-width) min-w-48 border-sidebar-border bg-sidebar p-1 text-sidebar-foreground"
      >
        <div role="menu" aria-label="Sidebar mode" onKeyDown={(e) => {
          const buttons = Array.from(e.currentTarget.querySelectorAll<HTMLButtonElement>('button'));
          const current = buttons.indexOf(document.activeElement as HTMLButtonElement);
          let next: number | undefined;
          if (e.key === "ArrowDown") next = (current + 1) % buttons.length;
          if (e.key === "ArrowUp") next = (current - 1 + buttons.length) % buttons.length;
          if (e.key === "Home") next = 0;
          if (e.key === "End") next = buttons.length - 1;
          if (next !== undefined) { e.preventDefault(); buttons[next]?.focus(); }
        }}>
          {OPTIONS.map((o) => (
            <button
              key={o.mode}
              role="menuitemradio"
              aria-checked={mode === o.mode}
              onClick={() => {
                setMode(o.mode);
                setOpen(false);
                setLock(false);
              }}
              className={cn(
                "flex h-8 w-full items-center gap-2 rounded-md px-2 text-sm outline-hidden hover:bg-sidebar-accent focus-visible:bg-sidebar-accent",
                mode === o.mode && "bg-sidebar-accent",
              )}
            >
              <o.icon className="size-4 shrink-0 text-sidebar-foreground/70" strokeWidth={1.5} />
              <span className="flex-1 text-start">{o.label}</span>
              {mode === o.mode && <Check className="size-4" strokeWidth={1.5} />}
            </button>
          ))}
        </div>
      </PopoverContent>
    </Popover>
  );
}
