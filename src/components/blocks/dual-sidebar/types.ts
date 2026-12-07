import type { ComponentType, ReactNode } from "react";
import type { SchemePreference, SidebarAppearance } from "./appearance/types";

export type SidebarMode = "expanded" | "hover" | "collapsed";
export const SIDEBAR_MODES: readonly SidebarMode[] = ["expanded", "hover", "collapsed"];

export type NavIconComponent = ComponentType<{ className?: string; strokeWidth?: number }>;
export type IconKey = string;
export type IconRef = IconKey | NavIconComponent;

export type NavItem = {
  id: string;
  label: string;
  href: string;
  icon?: IconRef | undefined;
  external?: boolean | undefined;
  badge?: string | number | undefined;
  keywords?: string[] | undefined;
  disabled?: boolean | undefined;
};

export type NavGroup = { id: string; label: string; items: NavItem[] };

export type NavModule = {
  id: string;
  label: string;
  icon: IconRef;
  href: string;
  /** Rendered uppercase as the rail section label. */
  section: string;
  /** Defaults to href. */
  matchPrefix?: string | undefined;
  /** [] → no secondary panel. */
  groups: NavGroup[];
  /** Where the module card's ↗ points. */
  cardHref?: string | undefined;
};

export type SidebarLinkProps = {
  to: string;
  className?: string | undefined;
  target?: string | undefined;
  rel?: string | undefined;
  "aria-current"?: "page" | undefined;
  "aria-label"?: string | undefined;
  onClick?: (() => void) | undefined;
  children: ReactNode;
};

/** Routing adapter: the only place the block touches a router. */
export type SidebarRouter = {
  Link: ComponentType<SidebarLinkProps>;
  usePathname: () => string;
};

export type SidebarConfig = {
  brand: { name: string; logo: ReactNode; href?: string | undefined };
  modules: NavModule[];
  footer: { label?: string | undefined; items: NavItem[] };
  /** default "expanded" */
  defaultMode?: SidebarMode | undefined;
  /** default "dual-sidebar:mode:v1" */
  storageKey?: string | undefined;
  router: SidebarRouter;
  appearance?: string | Partial<SidebarAppearance> | undefined;
  scheme?: SchemePreference | undefined;
  onAppearanceChange?: ((appearance: SidebarAppearance) => void) | undefined;
};
