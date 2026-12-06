import { describe, expect, it } from "vitest";

import { findActiveRoute, matchesPrefix, safeHref, sidebarConfig, sidebarModeReducer } from "@/components/blocks/dual-sidebar";

const modules = sidebarConfig.modules;
const base = { mode: "hover" as const, hoverOpen: false, locks: 0 };

describe("active route matching", () => {
  it("picks Accounting and Chart of accounts for /accounting/chart-of-accounts", () => {
    const r = findActiveRoute(modules, "/accounting/chart-of-accounts");
    expect(r.activeModule?.id).toBe("accounting");
    expect(r.activeItem?.id).toBe("chart-of-accounts");
  });
  it("matches Dashboard only on /", () => {
    expect(findActiveRoute(modules, "/").activeModule?.id).toBe("dashboard");
    expect(findActiveRoute(modules, "/settings").activeModule).toBeUndefined();
  });
  it("respects segment boundaries", () => {
    expect(matchesPrefix("/salesforce", "/sales")).toBe(false);
    expect(matchesPrefix("/sales/orders", "/sales")).toBe(true);
  });
});

describe("sidebar mode reducer", () => {
  it("opens the overlay only in hover mode", () => {
    expect(sidebarModeReducer(base, { type: "TIMER_OPEN" }).hoverOpen).toBe(true);
    expect(sidebarModeReducer({ ...base, mode: "collapsed" }, { type: "TIMER_OPEN" }).hoverOpen).toBe(false);
  });
  it("stays open while a popover holds a lock", () => {
    let s = sidebarModeReducer({ ...base, hoverOpen: true }, { type: "LOCK" });
    s = sidebarModeReducer(s, { type: "TIMER_CLOSE" });
    expect(s.hoverOpen).toBe(true);
    s = sidebarModeReducer(s, { type: "UNLOCK" });
    expect(sidebarModeReducer(s, { type: "TIMER_CLOSE" }).hoverOpen).toBe(false);
  });
  it("hotkey toggles expanded ↔ collapsed and goes hover → expanded", () => {
    expect(sidebarModeReducer({ ...base, mode: "expanded" }, { type: "HOTKEY" }).mode).toBe("collapsed");
    expect(sidebarModeReducer({ ...base, mode: "collapsed" }, { type: "HOTKEY" }).mode).toBe("expanded");
    expect(sidebarModeReducer(base, { type: "HOTKEY" }).mode).toBe("expanded");
  });
});

describe("safeHref", () => {
  it("blocks script URLs", () => {
    expect(safeHref("javascript:alert(1)")).toBe("#");
    expect(safeHref("/a")).toBe("/a");
    expect(safeHref("https://x.y")).toBe("https://x.y");
  });
});
