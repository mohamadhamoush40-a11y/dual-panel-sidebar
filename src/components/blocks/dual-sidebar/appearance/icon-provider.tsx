import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { Banknote, BarChart3, BookOpen, Boxes, CircleCheck, Factory, FileText, LayoutGrid, ListTree, Lock, Scale, ScrollText, Settings, ShoppingCart, TrendingDown, Truck, Users, CircleHelp } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { IconRef, NavIconComponent } from '../types';
import { useSidebarAppearance } from './appearance-context';
export const LUCIDE_ICONS: Record<string, NavIconComponent> = { dashboard: LayoutGrid, ledger: BookOpen, cart: ShoppingCart, truck: Truck, boxes: Boxes, factory: Factory, reports: BarChart3, approvals: CircleCheck, settings: Settings, tree: ListTree, document: FileText, users: Users, cash: Banknote, depreciation: TrendingDown, lock: Lock, scale: Scale, statement: ScrollText };
const IconContext = createContext<Record<string, NavIconComponent>>(LUCIDE_ICONS);
const LOADERS: Record<string, () => Promise<Record<string, NavIconComponent>>> = {
  tabler: () => import('./icon-sets/tabler').then(m => m.TABLER_ICONS),
  phosphor: () => import('./icon-sets/phosphor').then(m => m.PHOSPHOR_ICONS),
};
/** Explicit `icons` wins; otherwise the appearance's icon library loads lazily, Lucide meanwhile and as fallback. */
export function IconProvider({ icons, children }: { icons?: Record<string, NavIconComponent>; children: ReactNode }) {
  const { appearance } = useSidebarAppearance();
  const [loaded, setLoaded] = useState<{ library: string; icons: Record<string, NavIconComponent> } | null>(null);
  const library = appearance.iconLibrary;
  useEffect(() => {
    const load = LOADERS[library];
    if (!load) return;
    let live = true;
    void load().then(set => { if (live) setLoaded({ library, icons: set }); });
    return () => { live = false; };
  }, [library]);
  const value = icons ?? (loaded && loaded.library === library ? loaded.icons : LUCIDE_ICONS);
  return <IconContext.Provider value={value}>{children}</IconContext.Provider>;
}
const warned = new Set<string>();
export function NavIcon({ icon, className }: { icon: IconRef; className?: string }) {
  const icons = useContext(IconContext);
  const { appearance } = useSidebarAppearance();
  const Component = typeof icon === 'string' ? icons[icon] ?? LUCIDE_ICONS[icon] ?? CircleHelp : icon;
  if (typeof icon === 'string' && !icons[icon] && import.meta.env.DEV && !warned.has(icon)) { warned.add(icon); console.warn(`[dual-sidebar] icon "${icon}" unavailable; using Lucide fallback`); }
  return <Component aria-hidden strokeWidth={appearance.iconStroke} className={cn('sidebar-nav-icon shrink-0', className)} />;
}
