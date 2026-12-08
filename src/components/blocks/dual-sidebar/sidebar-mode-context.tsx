import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useReducer,
  useRef,
  useState,
  type ReactNode,
} from "react";

import { DEFAULT_STORAGE_KEY, isSidebarMode } from "./boot";
import { sidebarModeReducer } from "./sidebar-mode-reducer";
import type { SidebarConfig, SidebarMode } from "./types";
import { useSidebarAppearance } from "./appearance/appearance-context";

type ModeCtx = {
  config: SidebarConfig;
  /** Stored preference. */
  mode: SidebarMode;
  /** What the UI shows: hover becomes collapsed on touch-only devices. */
  effectiveMode: SidebarMode;
  setMode: (m: SidebarMode) => void;
};

type HoverCtx = {
  hoverOpen: boolean;
  railOpen: boolean;
  pointerEnter: () => void;
  pointerLeave: () => void;
  pointerDown: () => void;
  focusIn: () => void;
  focusOut: () => void;
  escape: () => void;
  lock: () => void;
  unlock: () => void;
};

const ModeContext = createContext<ModeCtx | null>(null);
const HoverContext = createContext<HoverCtx | null>(null);

function readInitialMode(fallback: SidebarMode): SidebarMode {
  if (typeof document === "undefined") return fallback;
  const v = document.documentElement.dataset["mode"];
  return isSidebarMode(v) ? v : fallback;
}

export function SidebarModeProvider({
  config,
  children,
}: {
  config: SidebarConfig;
  children: ReactNode;
}) {
  const { appearance } = useSidebarAppearance();
  const defaultMode = config.defaultMode ?? appearance.defaultMode;
  const storageKey = config.storageKey ?? DEFAULT_STORAGE_KEY;

  // Initial state mirrors <html data-mode> set by the boot script, so no mode swap after paint.
  // Note the boot script stores the *effective* mode; the stored preference is re-read below.
  const [state, dispatch] = useReducer(sidebarModeReducer, undefined, () => ({
    mode: readInitialMode(defaultMode),
    hoverOpen: false,
    locks: 0,
  }));
  const [noHover, setNoHover] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const pointerInside = useRef(false);
  const behavior = useRef(appearance);
  behavior.current = appearance;
  const pathname = config.router.usePathname();
  const previousPath = useRef(pathname);
  useEffect(() => {
    if (previousPath.current !== pathname && behavior.current.closeOnNavigate) {
      clearTimer();
      dispatch({ type: "ESC" });
    }
    previousPath.current = pathname;
  }, [pathname]);

  const clearTimer = () => {
    if (timer.current) clearTimeout(timer.current);
    timer.current = null;
  };

  // Validate after mount: restore a stored "hover" preference the boot script mapped to collapsed on touch.
  useEffect(() => {
    const mq = window.matchMedia("(hover: none)");
    setNoHover(mq.matches);
    const onChange = () => setNoHover(mq.matches);
    mq.addEventListener("change", onChange);
    try {
      const stored = localStorage.getItem(storageKey);
      if (stored !== null && !isSidebarMode(stored)) {
        if (import.meta.env.DEV) console.warn("[dual-sidebar] invalid stored mode, resetting");
        localStorage.setItem(storageKey, defaultMode);
      } else if (stored === "hover" && state.mode !== "hover") {
        dispatch({ type: "SET_MODE", mode: "hover" });
      }
    } catch {
      /* storage unavailable */
    }
    const raf = requestAnimationFrame(() => {
      document.documentElement.dataset["ready"] = "true";
    });
    return () => {
      mq.removeEventListener("change", onChange);
      cancelAnimationFrame(raf);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const effectiveMode: SidebarMode = state.mode === "hover" && noHover ? "collapsed" : state.mode;

  useEffect(() => {
    document.documentElement.dataset["mode"] = effectiveMode;
  }, [effectiveMode]);

  const setMode = useCallback(
    (m: SidebarMode) => {
      clearTimer();
      dispatch({ type: "SET_MODE", mode: m });
      try {
        localStorage.setItem(storageKey, m);
      } catch {
        /* ignore */
      }
    },
    [storageKey],
  );

  // Ctrl/Cmd+B: expanded ↔ collapsed; from hover → expanded.
  const modeRef = useRef(state.mode);
  modeRef.current = state.mode;
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "b") {
        e.preventDefault();
        setMode(modeRef.current === "expanded" ? "collapsed" : "expanded");
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [setMode]);

  useEffect(() => clearTimer, []);

  const hoverEnabledRef = useRef(false);
  hoverEnabledRef.current = effectiveMode === "hover";
  const locksRef = useRef(0);
  locksRef.current = state.locks;

  // Handlers are stable (read refs) so lock holders never release on re-render.
  const handlers = useMemo(
    () => ({
      pointerEnter: () => {
        pointerInside.current = true;
        if (!hoverEnabledRef.current) return;
        clearTimer();
        timer.current = setTimeout(() => dispatch({ type: "TIMER_OPEN" }), behavior.current.hoverOpenDelay);
      },
      pointerLeave: () => {
        pointerInside.current = false;
        if (!hoverEnabledRef.current || locksRef.current > 0) return;
        clearTimer();
        timer.current = setTimeout(() => dispatch({ type: "TIMER_CLOSE" }), behavior.current.hoverCloseDelay);
      },
      // A click on the resting rail must land where it started, so cancel a pending open.
      pointerDown: () => {
        if (timer.current) clearTimer();
      },
      focusIn: () => {
        if (hoverEnabledRef.current) dispatch({ type: "FOCUS_IN" });
      },
      focusOut: () => {
        if (hoverEnabledRef.current && !pointerInside.current) dispatch({ type: "FOCUS_OUT" });
      },
      escape: () => {
        clearTimer();
        dispatch({ type: "ESC" });
      },
      lock: () => {
        clearTimer();
        dispatch({ type: "LOCK" });
      },
      unlock: () => {
        dispatch({ type: "UNLOCK" });
        if (locksRef.current <= 1 && !pointerInside.current) {
          clearTimer();
          timer.current = setTimeout(() => dispatch({ type: "TIMER_CLOSE" }), behavior.current.hoverCloseDelay);
        }
      },
    }),
    [],
  );

  const hover = useMemo<HoverCtx>(
    () => ({
      hoverOpen: state.hoverOpen,
      railOpen: effectiveMode === "expanded" || state.hoverOpen,
      ...handlers,
    }),
    [state.hoverOpen, effectiveMode, handlers],
  );

  const mode = useMemo<ModeCtx>(
    () => ({ config, mode: state.mode, effectiveMode, setMode }),
    [config, state.mode, effectiveMode, setMode],
  );

  return (
    <ModeContext.Provider value={mode}>
      <HoverContext.Provider value={hover}>{children}</HoverContext.Provider>
    </ModeContext.Provider>
  );
}

export function useSidebarMode() {
  const ctx = useContext(ModeContext);
  if (!ctx) throw new Error("useSidebarMode must be used inside <SidebarModeProvider>");
  return ctx;
}

export function useSidebarHover() {
  const ctx = useContext(HoverContext);
  if (!ctx) throw new Error("useSidebarHover must be used inside <SidebarModeProvider>");
  return ctx;
}

/** Ref-counted lock for portal'd children of the rail (popovers, menus, dialogs). */
export function useOverlayLock() {
  const { lock, unlock } = useSidebarHover();
  const held = useRef(false);
  const set = useCallback(
    (on: boolean) => {
      if (on && !held.current) {
        held.current = true;
        lock();
      } else if (!on && held.current) {
        held.current = false;
        unlock();
      }
    },
    [lock, unlock],
  );
  useEffect(() => () => set(false), [set]);
  return set;
}

export function useSidebarPathname() {
  return useSidebarMode().config.router.usePathname();
}
