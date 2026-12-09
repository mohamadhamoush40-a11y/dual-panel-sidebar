import { Copy, RotateCcw, SlidersHorizontal } from "lucide-react";
import { useState } from "react";

import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Sheet, SheetContent, SheetDescription, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import {
  BASE_COLORS,
  CURATED_PRESETS,
  ENUM_FIELDS,
  PRESET_THEMES,
  SLIDER_FIELDS,
  encodePreset,
  useSidebarAppearance,
  type SidebarAppearance,
} from "@/components/blocks/dual-sidebar";

/** Icon sets bundled in the demo; the remaining shadcn libraries fall back to Lucide. */
const ICON_SETS = ["lucide", "tabler", "phosphor"] as const;

const label = (v: string) => (v.charAt(0).toUpperCase() + v.slice(1)).replace(/-/g, " ");

type EnumKey = keyof typeof ENUM_FIELDS;
const CHOICES: { key: EnumKey; title: string; options?: readonly string[] }[] = [
  { key: "baseColor", title: "Base color", options: BASE_COLORS },
  { key: "theme", title: "Accent", options: PRESET_THEMES },
  { key: "iconLibrary", title: "Icon set", options: ICON_SETS },
  { key: "menuColor", title: "Menu color" },
  { key: "menuAccent", title: "Active style" },
  { key: "indicator", title: "Active indicator" },
  { key: "density", title: "Density" },
  { key: "radius", title: "Corner radius" },
  { key: "itemRadius", title: "Item radius" },
  { key: "variant", title: "Layout" },
  { key: "sectionLabels", title: "Section labels" },
  { key: "moduleCard", title: "Module card" },
  { key: "border", title: "Borders" },
  { key: "overlayShadow", title: "Overlay shadow" },
  { key: "motion", title: "Motion" },
];
const SLIDERS: { key: keyof typeof SLIDER_FIELDS; title: string; unit: string }[] = [
  { key: "railWidth", title: "Menu width", unit: "rem" },
  { key: "panelWidth", title: "Panel width", unit: "rem" },
  { key: "iconStroke", title: "Icon stroke", unit: "" },
  { key: "hoverOpenDelay", title: "Hover open delay", unit: "ms" },
];

function Row({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="grid grid-cols-[minmax(0,1fr)_10rem] items-center gap-3">
      <span className="min-w-0 truncate text-sm text-muted-foreground">{title}</span>
      {children}
    </div>
  );
}

export function AppearanceCustomizer() {
  const { appearance, patch, setAppearance, reset, scheme, setScheme } = useSidebarAppearance();
  const [copied, setCopied] = useState(false);
  const code = encodePreset(appearance);
  const record = appearance as unknown as Record<string, unknown>;

  return (
    <Sheet>
      <SheetTrigger className="inline-flex h-8 items-center gap-1.5 rounded-md border border-sidebar-border px-2.5 text-sm text-sidebar-foreground hover:bg-sidebar-accent focus-visible:ring-2 focus-visible:ring-sidebar-ring outline-hidden">
        <SlidersHorizontal className="size-4" strokeWidth={1.5} />
        <span className="hidden sm:inline">Customize</span>
      </SheetTrigger>
      <SheetContent side="right" className="flex w-96 max-w-full flex-col gap-0 p-0 sm:max-w-96">
        <div className="border-b border-border p-4 pe-10">
          <SheetTitle className="text-base">Sidebar appearance</SheetTitle>
          <SheetDescription className="mt-1 text-sm">Changes apply live and are saved in this browser.</SheetDescription>
        </div>
        <div className="flex-1 space-y-5 overflow-y-auto p-4">
          <section className="space-y-3">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Presets</h3>
            <div className="grid grid-cols-3 gap-2">
              {Object.entries(CURATED_PRESETS).map(([name, preset]) => (
                <button
                  key={name}
                  type="button"
                  onClick={() => setAppearance(preset)}
                  aria-pressed={encodePreset(preset) === code}
                  className="h-8 rounded-md border border-border text-sm hover:bg-accent aria-pressed:border-primary aria-pressed:text-primary"
                >
                  {name}
                </button>
              ))}
            </div>
          </section>
          <section className="space-y-3">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Options</h3>
            <Row title="Color scheme">
              <Select value={scheme} onValueChange={(v) => setScheme(v === "light" ? "light" : "dark")}>
                <SelectTrigger aria-label="Color scheme" className="h-8"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="dark">Dark</SelectItem>
                  <SelectItem value="light">Light</SelectItem>
                </SelectContent>
              </Select>
            </Row>
            {CHOICES.map(({ key, title, options }) => {
              const list = (options ?? ENUM_FIELDS[key]).map(String);
              const current = typeof record[key] === "string" ? String(record[key]) : list[0] ?? "";
              return (
                <Row key={key} title={title}>
                  <Select value={current} onValueChange={(v) => patch({ [key]: v } as Partial<SidebarAppearance>)}>
                    <SelectTrigger aria-label={title} className="h-8"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {list.map((o) => (
                        <SelectItem key={o} value={o}>{label(o)}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </Row>
              );
            })}
            <Row title="External link arrow">
              <Switch aria-label="External link arrow" checked={appearance.externalArrow} onCheckedChange={(v) => patch({ externalArrow: v })} />
            </Row>
            <Row title="Show secondary panel">
              <Switch aria-label="Show secondary panel" checked={appearance.panel === "auto"} onCheckedChange={(v) => patch({ panel: v ? "auto" : "off" })} />
            </Row>
            {SLIDERS.map(({ key, title, unit }) => {
              const [min, max, step] = SLIDER_FIELDS[key];
              const value = appearance[key];
              return (
                <div key={key} className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">{title}</span>
                    <span className="font-mono text-xs">{value}{unit}</span>
                  </div>
                  <Slider aria-label={title} min={min} max={max} step={step} value={[value]} onValueChange={([v]) => v !== undefined && patch({ [key]: v })} />
                </div>
              );
            })}
          </section>
        </div>
        <div className="space-y-2 border-t border-border p-4">
          <div className="flex items-center gap-2">
            <code className="min-w-0 flex-1 truncate rounded bg-muted px-2 py-1.5 font-mono text-xs" aria-label="Preset code">{code}</code>
            <button
              type="button"
              aria-label="Copy preset code"
              onClick={() => { void navigator.clipboard?.writeText(code).then(() => { setCopied(true); setTimeout(() => setCopied(false), 1500); }); }}
              className="inline-flex h-8 items-center gap-1 rounded-md border border-border px-2 text-sm hover:bg-accent"
            >
              <Copy className="size-3.5" />{copied ? "Copied" : "Copy"}
            </button>
          </div>
          <button type="button" onClick={reset} className="inline-flex h-8 w-full items-center justify-center gap-1.5 rounded-md border border-border text-sm hover:bg-accent">
            <RotateCcw className="size-3.5" /> Reset to Counta
          </button>
        </div>
      </SheetContent>
    </Sheet>
  );
}
