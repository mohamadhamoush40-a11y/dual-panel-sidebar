import { createContext, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { APPEARANCE_STORAGE_KEY, createSnapshot } from './boot';
import { decodePreset, normalize, resolveAppearance } from './codec';
import { appearanceToAttributes, appearanceToCssVars } from './tokens';
import { fontFamily } from './palettes';
import type { Scheme, SchemePreference, SidebarAppearance } from './types';
type AppearanceContextValue = { appearance: SidebarAppearance; setAppearance: (a: SidebarAppearance) => void; patch: (a: Partial<SidebarAppearance>) => void; reset: () => void; scheme: Scheme; setScheme: (scheme: SchemePreference) => void };
const AppearanceContext = createContext<AppearanceContextValue | null>(null);
export function SidebarAppearanceProvider({ initial, scope = 'document', defaultScheme = 'dark', onAppearanceChange, children }: { initial?: string | Partial<SidebarAppearance> | undefined; scope?: 'document' | 'local'; defaultScheme?: SchemePreference; onAppearanceChange?: ((a: SidebarAppearance) => void) | undefined; children: ReactNode }) {
  const defaults = useMemo(() => resolveAppearance(initial), [initial]);
  const [appearance, setState] = useState(defaults);
  const [preference, setPreference] = useState(defaultScheme);
  const [systemDark, setSystemDark] = useState(true);
  const [ready, setReady] = useState(scope === 'local');
  const frame = useRef<HTMLDivElement>(null);
  const scheme: Scheme = preference === 'system' ? (systemDark ? 'dark' : 'light') : preference;
  useEffect(() => {
    const fonts = [...new Set([appearance.font, appearance.fontHeading].filter(name => name !== 'inherit'))];
    // The app head already loads Inter. Load only the selected alternatives, never the entire registry.
    for (const font of fonts) {
      if (font === 'inter' || document.querySelector(`link[data-sidebar-font="${font}"]`)) continue;
      const family = fontFamily(font).split('"')[1] ?? font;
      const link = document.createElement('link');
      link.rel = 'stylesheet';
      link.dataset['sidebarFont'] = font;
      link.href = `https://fonts.googleapis.com/css2?family=${encodeURIComponent(family)}:wght@400;500;600;700&display=swap`;
      document.head.appendChild(link);
    }
  }, [appearance.font, appearance.fontHeading]);
  useEffect(() => {
    const media = matchMedia('(prefers-color-scheme: dark)');
    setSystemDark(media.matches);
    const update = () => setSystemDark(media.matches);
    media.addEventListener('change', update);
    if (scope === 'document') {
      try {
        const raw = localStorage.getItem(APPEARANCE_STORAGE_KEY);
        if (raw) {
          const stored: unknown = JSON.parse(raw);
          if (stored && typeof stored === 'object' && 'version' in stored && stored.version === 1 && 'code' in stored && typeof stored.code === 'string') {
            setState(decodePreset(stored.code));
            if ('scheme' in stored && (stored.scheme === 'dark' || stored.scheme === 'light' || stored.scheme === 'system')) setPreference(stored.scheme);
          }
        }
      } catch { /* defaults repair storage below */ }
    }
    setReady(true);
    return () => media.removeEventListener('change', update);
  }, [scope]);
  useEffect(() => {
    if (!ready) return;
    const root = scope === 'document' ? document.documentElement : frame.current;
    if (!root) return;
    for (const [key, value] of Object.entries(appearanceToCssVars(appearance, scheme))) root.style.setProperty(key, value);
    for (const [key, value] of Object.entries(appearanceToAttributes(appearance))) root.setAttribute(`data-${key}`, value);
    root.classList.toggle('dark', scheme === 'dark');
    root.dataset['scheme'] = scheme;
    if (scope === 'document') try { localStorage.setItem(APPEARANCE_STORAGE_KEY, JSON.stringify(createSnapshot(appearance, preference))); } catch { /* blocked storage */ }
  }, [appearance, preference, ready, scheme, scope]);
  const value = useMemo<AppearanceContextValue>(() => {
    const setAppearance = (next: SidebarAppearance) => { const a = normalize(next); setState(a); onAppearanceChange?.(a); };
    return { appearance, setAppearance, patch: next => setAppearance(normalize({ ...appearance, ...next })), reset: () => setAppearance(defaults), scheme, setScheme: setPreference };
  }, [appearance, defaults, onAppearanceChange, scheme]);
  return <AppearanceContext.Provider value={value}>{scope === 'local' ? <div ref={frame} data-appearance-scope className="sidebar-local-scope">{children}</div> : children}</AppearanceContext.Provider>;
}
export function useSidebarAppearance() {
  const value = useContext(AppearanceContext);
  if (!value) throw new Error('useSidebarAppearance requires SidebarAppearanceProvider');
  return value;
}
