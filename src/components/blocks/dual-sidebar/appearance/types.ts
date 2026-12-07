import type { SidebarMode } from '../types';
import { PRESET_BASE_COLORS, PRESET_THEMES, PRESET_CHART_COLORS, PRESET_FONTS, PRESET_ICON_LIBRARIES, PRESET_RADII, PRESET_MENU_COLORS } from './options';
export * from './options';
export const BASE_COLORS = ['counta', ...PRESET_BASE_COLORS] as const;
export const THEMES = [...PRESET_THEMES, 'custom'] as const;
export const FONTS = [...PRESET_FONTS, 'ibm-plex-sans-arabic', 'cairo', 'tajawal'] as const;
export type CustomAccent = { l: number; c: number; h: number };
export type Scheme = 'light' | 'dark';
export type SchemePreference = Scheme | 'system';
export type SidebarAppearance = {
  baseColor: typeof BASE_COLORS[number]; theme: typeof PRESET_THEMES[number] | CustomAccent;
  chartColor: 'theme' | typeof PRESET_CHART_COLORS[number]; font: typeof FONTS[number]; fontHeading: 'inherit' | typeof FONTS[number];
  radius: typeof PRESET_RADII[number]; iconLibrary: typeof PRESET_ICON_LIBRARIES[number]; menuColor: typeof PRESET_MENU_COLORS[number]; menuAccent: 'subtle' | 'bold' | 'tinted';
  variant: 'sidebar' | 'floating' | 'inset'; defaultMode: SidebarMode; panel: 'auto' | 'off'; railWidth: number; collapsedWidth: number; panelWidth: number; density: 'compact' | 'default' | 'comfortable'; headerHeight: number;
  indicator: 'auto' | 'bar-inner' | 'bar-edge' | 'pill' | 'dot' | 'none'; indicatorWidth: 2 | 3 | 4; itemRadius: 'inherit' | 'none' | 'sm' | 'md' | 'lg' | 'full'; iconSize: 14 | 16 | 18 | 20; iconStroke: number; sectionLabels: 'uppercase' | 'sentence' | 'hidden'; moduleCard: 'tile' | 'compact' | 'hidden'; externalArrow: boolean;
  border: 'none' | 'hairline' | 'strong'; overlayShadow: 'none' | 'sm' | 'md' | 'lg'; blur: number; motion: 'off' | 'fast' | 'default' | 'slow'; hoverOpenDelay: number; hoverCloseDelay: number; closeOnNavigate: boolean;
};
export const COUNTA_PRESET: SidebarAppearance = {
  baseColor: 'counta', theme: 'emerald', chartColor: 'theme', font: 'inter', fontHeading: 'inherit', radius: 'default', iconLibrary: 'lucide', menuColor: 'default', menuAccent: 'tinted',
  variant: 'sidebar', defaultMode: 'expanded', panel: 'auto', railWidth: 14, collapsedWidth: 3.5, panelWidth: 14, density: 'default', headerHeight: 46,
  indicator: 'auto', indicatorWidth: 2, itemRadius: 'inherit', iconSize: 16, iconStroke: 1.5, sectionLabels: 'uppercase', moduleCard: 'tile', externalArrow: true,
  border: 'hairline', overlayShadow: 'md', blur: 0, motion: 'default', hoverOpenDelay: 120, hoverCloseDelay: 200, closeOnNavigate: false,
};
// Append-only order: codec field positions must never be reordered.
export const ENUM_FIELDS = {
  baseColor: BASE_COLORS, theme: THEMES, chartColor: ['theme', ...PRESET_CHART_COLORS], font: FONTS, fontHeading: ['inherit', ...FONTS], radius: PRESET_RADII, iconLibrary: PRESET_ICON_LIBRARIES, menuColor: PRESET_MENU_COLORS, menuAccent: ['subtle', 'bold', 'tinted'],
  variant: ['sidebar', 'floating', 'inset'], defaultMode: ['expanded', 'hover', 'collapsed'], panel: ['auto', 'off'], density: ['compact', 'default', 'comfortable'], indicator: ['auto', 'bar-inner', 'bar-edge', 'pill', 'dot', 'none'], indicatorWidth: [2, 3, 4], itemRadius: ['inherit', 'none', 'sm', 'md', 'lg', 'full'], iconSize: [14, 16, 18, 20], sectionLabels: ['uppercase', 'sentence', 'hidden'], moduleCard: ['tile', 'compact', 'hidden'], externalArrow: [false, true], border: ['none', 'hairline', 'strong'], overlayShadow: ['none', 'sm', 'md', 'lg'], motion: ['off', 'fast', 'default', 'slow'], closeOnNavigate: [false, true],
} as const;
export const SLIDER_FIELDS = {
  railWidth: [12, 18, .5], collapsedWidth: [3, 4.5, .25], panelWidth: [12, 20, .5], headerHeight: [40, 56, 1], iconStroke: [1, 2.5, .25], blur: [0, 24, 1], hoverOpenDelay: [0, 400, 10], hoverCloseDelay: [0, 600, 10],
} as const;
export const CURATED_PRESETS: Record<string, SidebarAppearance> = {
  Counta: COUNTA_PRESET,
  Classic: { ...COUNTA_PRESET, baseColor: 'neutral', menuAccent: 'subtle', indicator: 'none' },
  Minimal: { ...COUNTA_PRESET, menuAccent: 'subtle', indicator: 'dot', border: 'none', density: 'compact' },
  Bold: { ...COUNTA_PRESET, menuAccent: 'bold', indicator: 'pill', density: 'comfortable' },
  Floating: { ...COUNTA_PRESET, variant: 'floating', overlayShadow: 'lg' },
  Inverted: { ...COUNTA_PRESET, menuColor: 'inverted' },
};
