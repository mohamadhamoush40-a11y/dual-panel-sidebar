import type { SidebarMode } from "./types";

export type SidebarModeState = { mode: SidebarMode; hoverOpen: boolean; locks: number };

export type SidebarModeEvent =
  | { type: "FOCUS_IN" }
  | { type: "FOCUS_OUT" }
  | { type: "ESC" }
  | { type: "TIMER_OPEN" }
  | { type: "TIMER_CLOSE" }
  | { type: "HOTKEY" }
  | { type: "SET_MODE"; mode: SidebarMode }
  | { type: "LOCK" }
  | { type: "UNLOCK" };

/** Pure state machine for the rail. Timers live in the provider, which dispatches TIMER_*. */
export function sidebarModeReducer(s: SidebarModeState, e: SidebarModeEvent): SidebarModeState {
  switch (e.type) {
    case "FOCUS_IN":
    case "TIMER_OPEN":
      return s.mode === "hover" && !s.hoverOpen ? { ...s, hoverOpen: true } : s;
    case "FOCUS_OUT":
    case "TIMER_CLOSE":
      return s.hoverOpen && s.locks === 0 ? { ...s, hoverOpen: false } : s;
    case "ESC":
      return s.hoverOpen ? { ...s, hoverOpen: false } : s;
    case "HOTKEY":
      return { ...s, mode: s.mode === "expanded" ? "collapsed" : "expanded", hoverOpen: false };
    case "SET_MODE":
      return { ...s, mode: e.mode, hoverOpen: e.mode === "hover" ? s.hoverOpen : false };
    case "LOCK":
      return { ...s, locks: s.locks + 1 };
    case "UNLOCK":
      return { ...s, locks: Math.max(0, s.locks - 1) };
  }
}
