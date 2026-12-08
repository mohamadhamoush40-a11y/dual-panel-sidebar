import { useState } from "react";

import { NavFilter, NavFilterEmpty, useNavFilter } from "./nav-filter";
import { NavLinkRow } from "./nav-link-row";
import { NavModuleCard } from "./nav-module-card";
import type { NavItem, NavModule } from "./types";

/** Module card, filter and grouped items for the active module. Shared by desktop panel and mobile sheet. */
export function NavPanelBody({
  module,
  activeItem,
  onNavigate,
}: {
  module: NavModule;
  activeItem?: NavItem | undefined;
  onNavigate?: (() => void) | undefined;
}) {
  const [query, setQuery] = useState("");
  const groups = useNavFilter(module.groups, query);
  return (
    <div className="sidebar-panel-body flex min-h-0 flex-1 flex-col animate-in fade-in-0 duration-150 motion-reduce:animate-none">
      <div className="sidebar-module-header border-b border-sidebar-border px-3 pb-3 pt-3">
        <div className="sidebar-module-caption sidebar-section-label mb-2 text-[11px] font-semibold uppercase tracking-wider text-sidebar-foreground/60">
          Active module
        </div>
        <NavModuleCard module={module} />
      </div>
      <div className="px-2 pt-3">
        <NavFilter value={query} onChange={setQuery} />
      </div>
      <nav
        aria-label={`${module.label} navigation`}
        className="min-h-0 flex-1 overflow-y-auto px-2 pb-3 [scrollbar-width:thin]"
      >
        {groups.length === 0 ? (
          <NavFilterEmpty query={query} onClear={() => setQuery("")} />
        ) : (
          groups.map((g) => (
            <div key={g.id}>
              <div className="sidebar-section-label px-2 pb-1 pt-4 text-[11px] font-semibold uppercase tracking-wider text-sidebar-foreground/60">
                {g.label}
              </div>
              <ul className="flex flex-col gap-0.5">
                {g.items.map((item) => (
                  <li key={item.id}>
                    <NavLinkRow item={item} active={activeItem?.id === item.id} onNavigate={onNavigate} />
                  </li>
                ))}
              </ul>
            </div>
          ))
        )}
      </nav>
    </div>
  );
}

export function NavPanel({ module, activeItem }: { module?: NavModule | undefined; activeItem?: NavItem | undefined }) {
  if (!module || module.groups.length === 0) return null;
  return (
    <aside className="sidebar-panel sidebar-surface hidden w-(--panel-width) shrink-0 flex-col border-e border-sidebar-border bg-sidebar text-sidebar-foreground md:flex">
      {/* keyed so the filter resets and content crossfades on module change */}
      <NavPanelBody key={module.id} module={module} activeItem={activeItem} />
    </aside>
  );
}
