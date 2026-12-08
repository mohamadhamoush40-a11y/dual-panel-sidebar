import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { SidebarAppearanceProvider, useSidebarAppearance } from "@/components/blocks/dual-sidebar/appearance/appearance-context";
import { SidebarModeProvider, useSidebarHover } from "@/components/blocks/dual-sidebar/sidebar-mode-context";
import { COUNTA_PRESET } from "@/components/blocks/dual-sidebar/appearance/types";
import { createSnapshot, APPEARANCE_STORAGE_KEY } from "@/components/blocks/dual-sidebar/appearance/boot";
import type { SidebarConfig } from "@/components/blocks/dual-sidebar/types";

afterEach(() => { cleanup(); vi.useRealTimers(); localStorage.clear(); document.documentElement.removeAttribute("data-mode"); });

function AppearanceControls() {
  const { appearance, patch, reset, scheme } = useSidebarAppearance();
  return <><output>{appearance.railWidth}:{scheme}</output><button onClick={() => patch({ railWidth: 18 })}>Resize</button><button onClick={reset}>Reset</button></>;
}

describe("appearance provider", () => {
  it("keeps local previews isolated from document tokens and storage", () => {
    document.documentElement.style.setProperty("--sidebar-width", "14rem");
    const { container } = render(<SidebarAppearanceProvider scope="local" initial={{ railWidth: 16 }}><AppearanceControls /></SidebarAppearanceProvider>);
    const frame = container.querySelector<HTMLElement>("[data-appearance-scope]")!;
    expect(frame.style.getPropertyValue("--sidebar-width")).toBe("16rem");
    fireEvent.click(screen.getByRole("button", { name: "Resize" }));
    expect(frame.style.getPropertyValue("--sidebar-width")).toBe("18rem");
    expect(document.documentElement.style.getPropertyValue("--sidebar-width")).toBe("14rem");
    expect(localStorage.getItem(APPEARANCE_STORAGE_KEY)).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Reset" }));
    expect(frame.style.getPropertyValue("--sidebar-width")).toBe("16rem");
  });
  it("restores document settings and persists normalized updates", () => {
    localStorage.setItem(APPEARANCE_STORAGE_KEY, JSON.stringify(createSnapshot({ ...COUNTA_PRESET, railWidth: 16 }, "light")));
    render(<SidebarAppearanceProvider><AppearanceControls /></SidebarAppearanceProvider>);
    expect(screen.getByText("16:light")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Resize" }));
    expect(JSON.parse(localStorage.getItem(APPEARANCE_STORAGE_KEY)!).light["--sidebar-width"]).toBe("18rem");
  });
});

function HoverControls() {
  const hover = useSidebarHover();
  return <><output>{hover.hoverOpen ? "Open" : "Closed"}</output><button onClick={hover.pointerEnter}>Enter rail</button><button onClick={hover.pointerLeave}>Leave rail</button></>;
}
let pathname = "/";
const config: SidebarConfig = { brand: { name: "Test", logo: null }, modules: [], footer: { items: [] }, defaultMode: "hover", router: { Link: ({ children }) => <span>{children}</span>, usePathname: () => pathname } };
function BehaviorFixture({ closeOnNavigate = false }: { closeOnNavigate?: boolean }) {
  return <SidebarAppearanceProvider scope="local" initial={{ hoverOpenDelay: 300, hoverCloseDelay: 400, closeOnNavigate }}><SidebarModeProvider config={config}><HoverControls /></SidebarModeProvider></SidebarAppearanceProvider>;
}
describe("appearance-controlled hover behavior", () => {
  it("honors configured open and close delays", () => {
    vi.useFakeTimers(); pathname = "/";
    render(<BehaviorFixture />);
    fireEvent.click(screen.getByRole("button", { name: "Enter rail" }));
    act(() => vi.advanceTimersByTime(299));
    expect(screen.getByText("Closed")).toBeInTheDocument();
    act(() => vi.advanceTimersByTime(1));
    expect(screen.getByText("Open")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Leave rail" }));
    act(() => vi.advanceTimersByTime(399));
    expect(screen.getByText("Open")).toBeInTheDocument();
    act(() => vi.advanceTimersByTime(1));
    expect(screen.getByText("Closed")).toBeInTheDocument();
  });
  it.each([false, true])("closes on navigation only when enabled (%s)", closeOnNavigate => {
    vi.useFakeTimers(); pathname = "/";
    const { rerender } = render(<BehaviorFixture closeOnNavigate={closeOnNavigate} />);
    fireEvent.click(screen.getByRole("button", { name: "Enter rail" }));
    act(() => vi.advanceTimersByTime(300));
    expect(screen.getByText("Open")).toBeInTheDocument();
    pathname = "/accounting";
    rerender(<BehaviorFixture closeOnNavigate={closeOnNavigate} />);
    expect(screen.getByText(closeOnNavigate ? "Closed" : "Open")).toBeInTheDocument();
  });
});