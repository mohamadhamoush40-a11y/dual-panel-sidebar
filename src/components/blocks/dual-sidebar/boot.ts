import { SIDEBAR_MODES, type SidebarMode } from "./types";

export const DEFAULT_STORAGE_KEY = "dual-sidebar:mode:v1";

export function isSidebarMode(v: unknown): v is SidebarMode {
  return typeof v === "string" && (SIDEBAR_MODES as readonly string[]).includes(v);
}

/**
 * Inline <head> script for SSR stacks: sets <html data-mode> from localStorage before first paint,
 * so layout widths (keyed on html[data-mode] in CSS) are right on the first frame.
 */
export function getSidebarBootScript(
  storageKey = DEFAULT_STORAGE_KEY,
  defaultMode: SidebarMode = "expanded",
): string {
  return `(function(){try{var d=document.documentElement,v=localStorage.getItem(${JSON.stringify(
    storageKey,
  )}),m=${JSON.stringify(SIDEBAR_MODES)}.indexOf(v)>-1?v:${JSON.stringify(
    defaultMode,
  )};if(m==="hover"&&matchMedia("(hover: none)").matches)m="collapsed";d.dataset.mode=m}catch(e){}})();`;
}
