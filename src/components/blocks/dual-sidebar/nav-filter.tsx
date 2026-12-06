import { X } from "lucide-react";
import { useMemo, type KeyboardEvent } from "react";

import type { NavGroup } from "./types";

export function useNavFilter(groups: NavGroup[], query: string) {
  return useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return groups;
    return groups
      .map((g) => ({
        ...g,
        items: g.items.filter(
          (i) =>
            i.label.toLowerCase().includes(q) ||
            (i.keywords ?? []).some((k) => k.toLowerCase().includes(q)),
        ),
      }))
      .filter((g) => g.items.length > 0);
  }, [groups, query]);
}

export function NavFilter({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const onKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key !== "Escape") return;
    e.stopPropagation();
    if (value) onChange("");
    else e.currentTarget.blur();
  };
  return (
    <div className="relative">
      <input
        type="search"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={onKeyDown}
        placeholder="Filter menu..."
        aria-label="Filter menu"
        className="h-8 w-full rounded-md border border-sidebar-border bg-sidebar-accent px-2.5 pe-7 text-[13px] text-sidebar-foreground outline-hidden placeholder:text-sidebar-foreground/50 focus-visible:ring-2 focus-visible:ring-sidebar-ring [&::-webkit-search-cancel-button]:hidden"
      />
      {value && (
        <button
          type="button"
          aria-label="Clear filter"
          onClick={() => onChange("")}
          className="absolute inset-y-0 end-1.5 my-auto flex size-5 items-center justify-center rounded text-sidebar-foreground/60 hover:text-sidebar-foreground"
        >
          <X className="size-3.5" />
        </button>
      )}
    </div>
  );
}

export function NavFilterEmpty({ query, onClear }: { query: string; onClear: () => void }) {
  return (
    <div className="px-2 py-6 text-center text-sm text-sidebar-foreground/60">
      <p>No results for "{query}"</p>
      <button type="button" onClick={onClear} className="mt-2 text-sidebar-primary hover:underline">
        Clear filter
      </button>
    </div>
  );
}
