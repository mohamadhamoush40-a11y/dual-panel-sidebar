import { normalize } from './codec';
import { COUNTA_DARK, GRAY, fontFamily, palette, RADII } from './palettes';
import type { CustomAccent, Scheme, SidebarAppearance } from './types';
export function parseOklch(value: string): CustomAccent {
  const match = /oklch\(([\d.]+)\s+([\d.]+)\s+([\d.]+)/.exec(value);
  return { l: Number(match?.[1] ?? .5), c: Number(match?.[2] ?? 0), h: Number(match?.[3] ?? 0) };
}
export function oklchToRgb(color: CustomAccent): [number, number, number] {
  const a = color.c * Math.cos(color.h * Math.PI / 180), b = color.c * Math.sin(color.h * Math.PI / 180);
  const l = (color.l + .3963377774 * a + .2158037573 * b) ** 3;
  const m = (color.l - .1055613458 * a - .0638541728 * b) ** 3;
  const s = (color.l - .0894841775 * a - 1.291485548 * b) ** 3;
  return [4.0767416621 * l - 3.3077115913 * m + .2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - .3413193965 * s, -.0041960863 * l - .7034186147 * m + 1.707614701 * s].map(v => Math.max(0, Math.min(1, v))) as [number, number, number];
}
function luminance(value: string | CustomAccent) {
  const [r, g, b] = oklchToRgb(typeof value === 'string' ? parseOklch(value) : value);
  return .2126 * r + .7152 * g + .0722 * b;
}
export function contrastRatio(a: string | CustomAccent, b: string | CustomAccent): number {
  const x = luminance(a), y = luminance(b);
  return (Math.max(x, y) + .05) / (Math.min(x, y) + .05);
}
const cssColor = (v: CustomAccent) => `oklch(${v.l.toFixed(3)} ${v.c.toFixed(3)} ${v.h.toFixed(1)})`;
export function softColor(accent: CustomAccent, surface: CustomAccent, scheme: Scheme): CustomAccent {
  const weight = scheme === 'dark' ? .12 : .1;
  // Mix Cartesian OKLab coordinates, not hue angles (matches CSS color-mix).
  const ax = accent.c * Math.cos(accent.h * Math.PI / 180), ay = accent.c * Math.sin(accent.h * Math.PI / 180);
  const bx = surface.c * Math.cos(surface.h * Math.PI / 180), by = surface.c * Math.sin(surface.h * Math.PI / 180);
  const x = ax * weight + bx * (1 - weight), y = ay * weight + by * (1 - weight);
  return { l: accent.l * weight + surface.l * (1 - weight), c: Math.hypot(x, y), h: (Math.atan2(y, x) * 180 / Math.PI + 360) % 360 };
}
export function guardAccent(before: CustomAccent, surface: string, scheme: Scheme) {
  const background = parseOklch(surface);
  let after = { ...before };
  const pass = (color: CustomAccent) => contrastRatio(color, background) >= 4.5 && contrastRatio(color, softColor(color, background, scheme)) >= 4.5;
  for (let i = 0; i <= 200 && !pass(after); i++) {
    after = { ...after, l: Math.max(0, Math.min(1, after.l + (scheme === 'dark' ? .005 : -.005))) };
  }
  if (!pass(after)) after = { l: scheme === 'dark' ? 1 : 0, c: 0, h: 0 };
  return { before, after, adjusted: cssColor(before) !== cssColor(after) };
}
export function appearanceToCssVars(input: SidebarAppearance, scheme: Scheme): Record<string, string> {
  const a = normalize(input);
  const base = (s: Scheme) => ({ ...palette(a.baseColor === 'counta' || a.baseColor === 'gray' ? 'neutral' : a.baseColor, s), ...(a.baseColor === 'counta' && s === 'dark' ? COUNTA_DARK : {}), ...(a.baseColor === 'gray' ? GRAY[s] : {}) });
  const values = base(scheme);
  const menuScheme = a.menuColor.startsWith('inverted') ? (scheme === 'dark' ? 'light' : 'dark') : scheme;
  const menu = base(menuScheme);
  const surface = menu['sidebar'] ?? menu['background'] ?? 'oklch(1 0 0)';
  const theme = typeof a.theme === 'object' ? a.theme : parseOklch(a.theme === 'emerald' && a.baseColor === 'counta' ? (menuScheme === 'dark' ? 'oklch(0.724 0.178 155)' : 'oklch(0.550 0.154 149)') : palette(a.theme, menuScheme)['primary'] ?? 'oklch(0.5 0 0)');
  const primary = guardAccent(theme, surface, menuScheme).after;
  const appPrimary = guardAccent(typeof a.theme === 'object' ? a.theme : parseOklch(palette(a.theme, scheme)['primary'] ?? cssColor(theme)), values['background'] ?? surface, scheme).after;
  const primaryForeground = contrastRatio(primary, 'oklch(1 0 0)') >= 4.5 ? 'oklch(1 0 0)' : 'oklch(0 0 0)';
  const vars: Record<string, string> = {};
  for (const [key, value] of Object.entries(values)) if (!key.startsWith('sidebar')) vars[`--${key}`] = value;
  for (const [key, value] of Object.entries(menu)) if (key.startsWith('sidebar')) vars[`--${key}`] = value;
  const alpha = a.border === 'none' ? 0 : a.border === 'strong' ? 16 : 8;
  const translucent = a.menuColor.includes('translucent');
  Object.assign(vars, {
    '--primary': cssColor(appPrimary), '--primary-foreground': contrastRatio(appPrimary, 'oklch(1 0 0)') >= 4.5 ? 'oklch(1 0 0)' : 'oklch(0 0 0)', '--ring': cssColor(appPrimary),
    '--sidebar': translucent ? surface.replace(')', ' / 80%)') : surface,
    '--sidebar-primary': cssColor(primary), '--sidebar-primary-foreground': primaryForeground,
    '--sidebar-primary-soft': a.baseColor === 'counta' && a.theme === 'emerald' && menuScheme === 'dark' ? 'oklch(0.257 0.024 159)' : `color-mix(in oklch, var(--sidebar-primary) ${menuScheme === 'dark' ? 12 : 10}%, var(--sidebar))`,
    '--sidebar-primary-border': 'color-mix(in oklch, var(--sidebar-primary) 25%, transparent)',
    '--sidebar-indicator': a.baseColor === 'counta' && a.theme === 'emerald' && menuScheme === 'dark' ? 'oklch(0.760 0.150 158)' : cssColor(primary), '--sidebar-ring': cssColor(primary),
    '--sidebar-border': `oklch(${menuScheme === 'dark' ? 1 : 0} 0 0 / ${alpha}%)`,
    '--sidebar-width': `${a.railWidth}rem`, '--sidebar-width-icon': `${a.collapsedWidth}rem`, '--sidebar-panel-width': `${a.panelWidth}rem`,
    '--sidebar-item-h': `${{ compact: 28, default: 32, comfortable: 36 }[a.density]}px`, '--header-height': `${a.headerHeight}px`, '--radius': `${RADII[a.radius]}rem`,
    '--sidebar-item-radius': a.itemRadius === 'inherit' ? 'max(0px, calc(var(--radius) - 2px))' : { none: '0px', sm: '2px', md: '6px', lg: '8px', full: '999px' }[a.itemRadius],
    '--sidebar-indicator-w': `${a.indicatorWidth}px`, '--sidebar-icon-size': `${a.iconSize}px`, '--sidebar-icon-stroke': String(a.iconStroke),
    '--sidebar-font-family': fontFamily(a.font), '--font-heading': a.fontHeading === 'inherit' ? 'var(--font-sans)' : fontFamily(a.fontHeading),
    '--sidebar-blur': `${translucent ? a.blur : 0}px`, '--sidebar-duration': `${{ off: 0, fast: 120, default: 200, slow: 300 }[a.motion]}ms`,
    '--sidebar-overlay-shadow': a.overlayShadow === 'none' ? 'none' : `0 8px ${{ sm: 8, md: 18, lg: 30 }[a.overlayShadow]}px oklch(0 0 0 / 30%)`,
  });
  const charts = palette(a.chartColor === 'theme' ? (typeof a.theme === 'string' ? a.theme : 'neutral') : a.chartColor, scheme);
  for (let i = 1; i <= 5; i++) vars[`--chart-${i}`] = charts[`chart-${i}`] ?? cssColor(appPrimary);
  return vars;
}
export function appearanceToAttributes(a: SidebarAppearance): Record<string, string> {
  return { variant: a.variant, density: a.density, indicator: a.indicator, 'menu-accent': a.menuAccent, 'menu-color': a.menuColor, labels: a.sectionLabels, 'module-card': a.moduleCard, border: a.border, translucent: String(a.menuColor.includes('translucent')), 'external-arrow': String(a.externalArrow), panel: a.panel, motion: a.motion };
}
