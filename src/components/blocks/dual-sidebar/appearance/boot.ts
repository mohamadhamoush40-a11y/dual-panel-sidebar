import { DEFAULT_STORAGE_KEY, isSidebarMode } from '../boot';
import { encodePreset, resolveAppearance } from './codec';
import { appearanceToAttributes, appearanceToCssVars } from './tokens';
import type { SchemePreference, SidebarAppearance } from './types';
export const APPEARANCE_STORAGE_KEY = 'dual-sidebar:appearance:v1';
export type AppearanceSnapshot = { version: 1; code: string; scheme: SchemePreference; attributes: Record<string, string>; light: Record<string, string>; dark: Record<string, string> };
export function createSnapshot(appearance: SidebarAppearance, scheme: SchemePreference): AppearanceSnapshot {
  return { version: 1, code: encodePreset(appearance), scheme, attributes: appearanceToAttributes(appearance), light: appearanceToCssVars(appearance, 'light'), dark: appearanceToCssVars(appearance, 'dark') };
}
// Standalone runtime is used verbatim by both SSR's inline script and SPA boot.
// Persist a complete validated token snapshot so first paint needs no application bundle.
function bootRuntime(defaults: AppearanceSnapshot, appearanceKey: string, modeKey: string, defaultMode: string) {
  const root = document.documentElement;
  let snapshot = defaults;
  const valid = (value: unknown): value is AppearanceSnapshot => {
    if (!value || typeof value !== 'object') return false;
    const x = value as AppearanceSnapshot;
    if (x.version !== 1 || typeof x.code !== 'string' || !/^1[0-9A-Za-z]{1,80}$/.test(x.code) || !['light', 'dark', 'system'].includes(x.scheme)) return false;
    for (const key of ['attributes', 'light', 'dark'] as const) {
      if (!x[key] || typeof x[key] !== 'object') return false;
      for (const name of Object.keys(defaults[key])) if (typeof x[key][name] !== 'string' || x[key][name].length > 300) return false;
      if (Object.keys(x[key]).length !== Object.keys(defaults[key]).length) return false;
    }
    return true;
  };
  try {
    const raw = localStorage.getItem(appearanceKey);
    if (raw) { const parsed: unknown = JSON.parse(raw); if (valid(parsed)) snapshot = parsed; else localStorage.setItem(appearanceKey, JSON.stringify(defaults)); }
  } catch { try { localStorage.setItem(appearanceKey, JSON.stringify(defaults)); } catch { /* blocked storage */ } }
  const scheme = snapshot.scheme === 'system' ? (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light') : snapshot.scheme;
  root.classList.toggle('dark', scheme === 'dark');
  root.dataset['scheme'] = scheme;
  for (const [name, value] of Object.entries(snapshot[scheme])) root.style.setProperty(name, value);
  for (const [name, value] of Object.entries(snapshot.attributes)) root.setAttribute(`data-${name}`, value);
  let mode = defaultMode;
  try { const stored = localStorage.getItem(modeKey); if (stored && ['expanded', 'hover', 'collapsed'].includes(stored)) mode = stored; else if (stored) localStorage.setItem(modeKey, mode); } catch { /* blocked storage */ }
  if (mode === 'hover' && matchMedia('(hover: none)').matches) mode = 'collapsed';
  root.dataset['mode'] = mode;
  return snapshot;
}
export function applyStoredAppearance(value?: string | Partial<SidebarAppearance>, scheme: SchemePreference = 'dark', modeKey = DEFAULT_STORAGE_KEY, defaultMode?: string) {
  const appearance = resolveAppearance(value);
  return bootRuntime(createSnapshot(appearance, scheme), APPEARANCE_STORAGE_KEY, modeKey, isSidebarMode(defaultMode) ? defaultMode : appearance.defaultMode);
}
export function getAppearanceBootScript(value?: string | Partial<SidebarAppearance>, scheme: SchemePreference = 'dark', modeKey = DEFAULT_STORAGE_KEY, defaultMode?: string): string {
  const appearance = resolveAppearance(value);
  const script = `(${bootRuntime.toString()})(${JSON.stringify(createSnapshot(appearance, scheme))},${JSON.stringify(APPEARANCE_STORAGE_KEY)},${JSON.stringify(modeKey)},${JSON.stringify(isSidebarMode(defaultMode) ? defaultMode : appearance.defaultMode)});`;
  return script.replace(/</g, '\\u003c');
}
