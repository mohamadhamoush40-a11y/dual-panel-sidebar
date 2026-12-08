import type { KeyboardEvent } from "react";

import { cn } from "@/lib/utils";

import { NavRailItem } from "./nav-rail-item";
import { useSidebarHover, useSidebarMode, useSidebarPathname } from "./sidebar-mode-context";
import { SidebarModeSwitcher } from "./sidebar-mode-switcher";
import { matchesPrefix, useActiveRoute } from "./use-active-route";
import type { NavModule } from "./types";

function bySection(modules: NavModule[]) {
  const map = new Map<string, NavModule[]>();
  for (const m of modules) map.set(m.section, [...(map.get(m.section) ?? []), m]);
  return [...map.entries()];
}

const sectionLabel =
  "sidebar-section-label px-4 pb-1 pt-4 text-[11px] font-semibold uppercase tracking-wider whitespace-nowrap text-sidebar-foreground/60 rail-closed:hidden";

/**
 * The layout gap keeps the resting width (html[data-mode]); only the inner container grows when
 * the hover overlay opens, so panel and main never shift.
 */
export function NavRail() {
  const { config } = useSidebarMode();
  const hover = useSidebarHover();
  const pathname = useSidebarPathname();
  const { activeModule } = useActiveRoute(config.modules, pathname);

  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key === "Escape" && hover.hoverOpen) {
      hover.escape();
      (document.activeElement as HTMLElement | null)?.blur();
    }
  };

  return (
    <div
      data-rail
      data-hover-open={hover.hoverOpen ? "true" : "false"}
      className="sidebar-rail-gap relative hidden w-(--rail-width) shrink-0 in-data-[ready=true]:transition-[width] in-data-[ready=true]:duration-200 ease-out motion-reduce:transition-none md:block"
    >
      <div
        data-overlay-open={hover.hoverOpen ? "true" : "false"}
        onPointerEnter={hover.pointerEnter}
        onPointerLeave={hover.pointerLeave}
        onFocus={(e) => {
          // Keyboard focus only: a pointer focus would reflow items between mousedown and mouseup.
          if ((e.target as HTMLElement).matches(":focus-visible")) hover.focusIn();
        }}
        onPointerDown={hover.pointerDown}
        onBlur={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget as Node | null)) hover.focusOut();
        }}
        onKeyDown={onKeyDown}
        className={cn(
          "sidebar-surface sidebar-rail-overlay absolute inset-y-0 start-0 z-30 flex w-(--rail-width) flex-col overflow-hidden border-e border-sidebar-border bg-sidebar text-sidebar-foreground",
          "in-data-[ready=true]:transition-[width] in-data-[ready=true]:duration-200 ease-out motion-reduce:transition-none",
          "rail-open:w-(--rail-width-open)",
        )}
      >
        <nav aria-label="Modules" className="flex-1 overflow-x-hidden overflow-y-auto pb-2 [scrollbar-width:thin]">
          {bySection(config.modules).map(([section, modules], i) => (
            <div key={section}>
              <div className={cn(sectionLabel, i === 0 && "pt-3")}>{section}</div>
              {i === 0 ? (
                <div aria-hidden className="hidden h-3 rail-closed:block" />
              ) : (
                <div aria-hidden className="mx-3 my-2 hidden h-px bg-sidebar-border rail-closed:block" />
              )}
              <ul className="flex flex-col gap-0.5">
                {modules.map((m) => (
                  <li key={m.id}>
                    <NavRailItem label={m.label} href={m.href} icon={m.icon} active={activeModule?.id === m.id} />
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </nav>
        <div className="border-t border-sidebar-border pb-2">
          {config.footer.label && <div className={sectionLabel}>{config.footer.label}</div>}
          <div aria-hidden className="hidden h-2 rail-closed:block" />
          <ul className="flex flex-col gap-0.5">
            {config.footer.items.map((item) => (
              <li key={item.id}>
                <NavRailItem
                  label={item.label}
                  href={item.href}
                  icon={item.icon}
                  active={matchesPrefix(pathname, item.href)}
                />
              </li>
            ))}
          </ul>
          <div className="mt-2 border-t border-sidebar-border px-2 pt-2">
            <SidebarModeSwitcher />
          </div>
        </div>
      </div>
    </div>
  );
}
