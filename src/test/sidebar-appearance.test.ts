import { afterEach, describe, expect, it } from "vitest";
import { decodePreset, encodePreset, normalize } from "@/components/blocks/dual-sidebar/appearance/codec";
import { appearanceToAttributes, appearanceToCssVars, contrastRatio, parseOklch, softColor } from "@/components/blocks/dual-sidebar/appearance/tokens";
import { applyStoredAppearance, APPEARANCE_STORAGE_KEY } from "@/components/blocks/dual-sidebar/appearance/boot";
import { BASE_COLORS, COUNTA_PRESET, ENUM_FIELDS, SLIDER_FIELDS, type SidebarAppearance } from "@/components/blocks/dual-sidebar/appearance/types";

afterEach(() => localStorage.clear());

describe("appearance preset codec", () => {
  for (const [field, values] of Object.entries(ENUM_FIELDS)) {
    for (const value of values) {
      it(`round trips ${field}=${String(value)} after normalization`, () => {
        const input = { ...COUNTA_PRESET, [field]: value } as SidebarAppearance;
        expect(decodePreset(encodePreset(input))).toEqual(normalize(input));
      });
    }
  }
  for (const [field, [min, max, step]] of Object.entries(SLIDER_FIELDS)) {
    it(`quantizes and clamps ${field}`, () => {
      for (const value of [min - 10, min + step * .6, max, max + 10]) {
        const input = { ...COUNTA_PRESET, [field]: value };
        expect(decodePreset(encodePreset(input))).toEqual(normalize(input));
      }
    });
  }
  it("round trips a custom OKLCH accent", () => {
    const input = { ...COUNTA_PRESET, theme: { l: .54321, c: .17654, h: 281.7 } };
    expect(decodePreset(encodePreset(input))).toEqual(normalize(input));
  });
  it("uses Counta defaults for invalid or missing fields", () => {
    expect(decodePreset("invalid!")).toEqual(COUNTA_PRESET);
    expect(decodePreset("10")).toEqual(COUNTA_PRESET);
    expect(normalize({ railWidth: Number.NaN })).toEqual(COUNTA_PRESET);
  });
  it("makes translucent menu accents subtle", () => {
    expect(normalize({ menuColor: "inverted-translucent", menuAccent: "bold" }).menuAccent).toBe("subtle");
  });
});

describe("appearance tokens", () => {
  for (const baseColor of BASE_COLORS) {
    for (const scheme of ["light", "dark"] as const) {
      it(`guards accent contrast on ${baseColor} ${scheme}`, () => {
        const vars = appearanceToCssVars({ ...COUNTA_PRESET, baseColor }, scheme);
        const accent = vars["--sidebar-primary"]!;
        const surface = vars["--sidebar"]!;
        expect(contrastRatio(accent, surface)).toBeGreaterThanOrEqual(4.5);
        expect(contrastRatio(accent, softColor(parseOklch(accent), parseOklch(surface), scheme))).toBeGreaterThanOrEqual(4.5);
      });
    }
  }
  it("maps size and motion choices to CSS variables", () => {
    const vars = appearanceToCssVars({ ...COUNTA_PRESET, railWidth: 16, panelWidth: 18, density: "compact", motion: "off" }, "dark");
    expect(vars["--sidebar-width"]).toBe("16rem");
    expect(vars["--sidebar-panel-width"]).toBe("18rem");
    expect(vars["--sidebar-item-h"]).toBe("28px");
    expect(vars["--sidebar-duration"]).toBe("0ms");
    expect(appearanceToAttributes({ ...COUNTA_PRESET, panel: "off" })["panel"]).toBe("off");
  });
});

describe("first-paint boot", () => {
  it("repairs corrupt stored appearance and mode", () => {
    localStorage.setItem(APPEARANCE_STORAGE_KEY, "{broken");
    localStorage.setItem("dual-sidebar:mode:v1", "invalid");
    const snapshot = applyStoredAppearance();
    expect(snapshot.code).toBe(encodePreset(COUNTA_PRESET));
    expect(document.documentElement.dataset["mode"]).toBe("expanded");
    expect(JSON.parse(localStorage.getItem(APPEARANCE_STORAGE_KEY)!)).toEqual(snapshot);
  });
  it("restores a saved light scheme before application rendering", () => {
    const snapshot = applyStoredAppearance({ railWidth: 16 }, "light");
    localStorage.setItem(APPEARANCE_STORAGE_KEY, JSON.stringify(snapshot));
    applyStoredAppearance();
    expect(document.documentElement.dataset["scheme"]).toBe("light");
    expect(document.documentElement.style.getPropertyValue("--sidebar-width")).toBe("16rem");
  });
});