import { COUNTA_PRESET, ENUM_FIELDS, SLIDER_FIELDS, type SidebarAppearance } from './types';
const ALPHABET = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz';
const enumEntries = Object.entries(ENUM_FIELDS);
const sliderEntries = Object.entries(SLIDER_FIELDS);
const clampStep = (n: number, min: number, max: number, step: number) => Number((min + Math.round((Math.max(min, Math.min(max, n)) - min) / step) * step).toFixed(4));
export function normalize(input: Partial<SidebarAppearance> = {}): SidebarAppearance {
  const result: Record<string, unknown> = { ...COUNTA_PRESET };
  const values = input as Record<string, unknown>;
  for (const [key, options] of enumEntries) {
    const value = values[key];
    if ((options as readonly unknown[]).includes(value) && !(key === 'theme' && value === 'custom')) result[key] = value;
  }
  for (const [key, [min, max, step]] of sliderEntries) {
    const value = values[key];
    if (typeof value === 'number' && Number.isFinite(value)) result[key] = clampStep(value, min, max, step);
  }
  const t = input.theme;
  if (t && typeof t === 'object' && [t.l, t.c, t.h].every(n => typeof n === 'number' && Number.isFinite(n))) {
    result['theme'] = { l: clampStep(t.l, 0, 1, .001), c: clampStep(t.c, 0, .4, .001), h: clampStep(t.h, 0, 360, 1) };
  }
  if (String(result['menuColor']).includes('translucent')) result['menuAccent'] = 'subtle';
  return result as SidebarAppearance;
}
function width(count: number) { return Math.ceil(Math.log2(count + 1)); }
export function encodePreset(input: Partial<SidebarAppearance>): string {
  const appearance = normalize(input);
  const record = appearance as unknown as Record<string, unknown>;
  let packed = 0n, offset = 0n;
  const put = (value: number, bits: number) => { packed |= BigInt(value) << offset; offset += BigInt(bits); };
  for (const [key, options] of enumEntries) {
    const value = key === 'theme' && typeof appearance.theme === 'object' ? 'custom' : record[key];
    put((options as readonly unknown[]).indexOf(value) + 1, width(options.length));
  }
  for (const [key, [min, max, step]] of sliderEntries) put(Math.round((Number(record[key]) - min) / step) + 1, width(Math.round((max - min) / step) + 1));
  if (typeof appearance.theme === 'object') { put(Math.round(appearance.theme.l * 1000), 10); put(Math.round(appearance.theme.c * 1000), 9); put(appearance.theme.h, 9); }
  let code = '';
  do { code = ALPHABET[Number(packed % 62n)] + code; packed /= 62n; } while (packed > 0n);
  return '1' + code;
}
export function decodePreset(code: string): SidebarAppearance {
  if (!/^1[0-9A-Za-z]{1,80}$/.test(code)) return { ...COUNTA_PRESET };
  let packed = 0n;
  for (const c of code.slice(1)) packed = packed * 62n + BigInt(ALPHABET.indexOf(c));
  const take = (bits: number) => { const value = Number(packed & ((1n << BigInt(bits)) - 1n)); packed >>= BigInt(bits); return value; };
  const result: Record<string, unknown> = {};
  let custom = false;
  for (const [key, options] of enumEntries) {
    const value = (options as readonly unknown[])[take(width(options.length)) - 1];
    if (key === 'theme' && value === 'custom') custom = true;
    else if (value !== undefined) result[key] = value;
  }
  for (const [key, [min, max, step]] of sliderEntries) {
    const value = take(width(Math.round((max - min) / step) + 1));
    if (value > 0 && value <= Math.round((max - min) / step) + 1) result[key] = min + (value - 1) * step;
  }
  if (custom) result['theme'] = { l: take(10) / 1000, c: take(9) / 1000, h: take(9) };
  return normalize(result as Partial<SidebarAppearance>);
}
export function resolveAppearance(value?: string | Partial<SidebarAppearance>): SidebarAppearance {
  return typeof value === 'string' ? decodePreset(value) : normalize(value);
}
