// MIT theme ramps from https://github.com/shadcn-ui/ui/blob/main/apps/v4/registry/themes.ts
import themeData from './theme-data.json';
import type { Scheme } from './types';
export const FONT_REGISTRY: Record<string, string> = {
  inter: 'Inter', geist: 'Geist', 'geist-mono': 'Geist Mono', 'dm-sans': 'DM Sans', manrope: 'Manrope', 'ibm-plex-sans-arabic': 'IBM Plex Sans Arabic', cairo: 'Cairo', tajawal: 'Tajawal',
};
export const RADII = { default: .625, none: 0, small: .25, medium: .5, large: .75 };
export function fontFamily(key: string): string { return `"${FONT_REGISTRY[key] ?? key.split('-').map(w => w[0]?.toUpperCase() + w.slice(1)).join(' ')}", ui-sans-serif, system-ui, sans-serif`; }
export function palette(name: string, scheme: Scheme): Record<string, string> {
  const row = themeData.find(t => t.name === name) ?? themeData.find(t => t.name === 'neutral');
  return row ? { ...row.cssVars[scheme] } : {};
}
export const COUNTA_DARK: Record<string, string> = {
  background: 'oklch(0.215 0.004 165)', foreground: 'oklch(0.96 0.003 145)', card: 'oklch(0.238 0.002 145)', 'card-foreground': 'oklch(0.96 0.003 145)', popover: 'oklch(0.238 0.002 145)', 'popover-foreground': 'oklch(0.96 0.003 145)', muted: 'oklch(0.27 0.003 145)', 'muted-foreground': 'oklch(0.7 0.005 145)', accent: 'oklch(0.27 0.003 145)', 'accent-foreground': 'oklch(0.96 0.003 145)', secondary: 'oklch(0.27 0.003 145)', 'secondary-foreground': 'oklch(0.96 0.003 145)', border: 'oklch(1 0 0 / 8%)', input: 'oklch(1 0 0 / 10%)', sidebar: 'oklch(0.19 0.003 145)', 'sidebar-foreground': 'oklch(0.94 0.003 145)', 'sidebar-accent': 'oklch(1 0 0 / 5%)', 'sidebar-accent-foreground': 'oklch(0.94 0.003 145)',
};
// Gray is retained in the pinned preset contract but absent from the current theme registry.
// Use the official Tailwind gray ramp rather than inventing a base color.
export const GRAY: Record<Scheme, Record<string, string>> = {
  light: { background: 'oklch(1 0 0)', foreground: 'oklch(0.13 0.028 261.692)', sidebar: 'oklch(0.985 0.002 247.839)', 'sidebar-foreground': 'oklch(0.13 0.028 261.692)', card: 'oklch(1 0 0)', muted: 'oklch(0.967 0.003 264.542)' },
  dark: { background: 'oklch(0.13 0.028 261.692)', foreground: 'oklch(0.985 0.002 247.839)', sidebar: 'oklch(0.21 0.034 264.665)', 'sidebar-foreground': 'oklch(0.985 0.002 247.839)', card: 'oklch(0.21 0.034 264.665)', muted: 'oklch(0.278 0.033 256.848)' },
};
