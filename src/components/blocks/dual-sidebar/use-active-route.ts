import { useMemo } from "react";

import type { NavItem, NavModule } from "./types";

/** Segment-aware prefix match. "/" only matches "/" itself so it never swallows other routes. */
export function matchesPrefix(pathname: string, prefix: string): boolean {
  if (prefix === "/") return pathname === "/";
  const p = prefix.endsWith("/") ? prefix.slice(0, -1) : prefix;
  return pathname === p || pathname.startsWith(p + "/");
}

function longest<T>(list: T[], key: (t: T) => string, pathname: string): T | undefined {
  let best: T | undefined;
  let bestLen = -1;
  for (const entry of list) {
    const k = key(entry);
    if (matchesPrefix(pathname, k) && k.length > bestLen) {
      best = entry;
      bestLen = k.length;
    }
  }
  return best;
}

export function findActiveRoute(modules: NavModule[], pathname: string) {
  const activeModule = longest(modules, (m) => m.matchPrefix ?? m.href, pathname);
  const items: NavItem[] = activeModule
    ? activeModule.groups.flatMap((g) => g.items).filter((i) => !i.external)
    : [];
  const activeItem = longest(items, (i) => i.href, pathname);
  return { activeModule, activeItem };
}

export function useActiveRoute(modules: NavModule[], pathname: string) {
  return useMemo(() => findActiveRoute(modules, pathname), [modules, pathname]);
}
