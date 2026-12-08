import { createContext, useContext, type ReactNode } from 'react';
import { Banknote, BarChart3, BookOpen, Boxes, CircleCheck, Factory, FileText, LayoutGrid, ListTree, Lock, Scale, ScrollText, Settings, ShoppingCart, TrendingDown, Truck, Users, CircleHelp } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { IconRef, NavIconComponent } from '../types';
import { useSidebarAppearance } from './appearance-context';
export const LUCIDE_ICONS: Record<string, NavIconComponent> = { dashboard: LayoutGrid, ledger: BookOpen, cart: ShoppingCart, truck: Truck, boxes: Boxes, factory: Factory, reports: BarChart3, approvals: CircleCheck, settings: Settings, tree: ListTree, document: FileText, users: Users, cash: Banknote, depreciation: TrendingDown, lock: Lock, scale: Scale, statement: ScrollText };
const IconContext = createContext<Record<string, NavIconComponent>>(LUCIDE_ICONS);
export function IconProvider({ icons = LUCIDE_ICONS, children }: { icons?: Record<string, NavIconComponent>; children: ReactNode }) { return <IconContext.Provider value={icons}>{children}</IconContext.Provider>; }
const warned = new Set<string>();
export function NavIcon({ icon, className }: { icon: IconRef; className?: string }) {
  const icons = useContext(IconContext);
  const { appearance } = useSidebarAppearance();
  const Component = typeof icon === 'string' ? icons[icon] ?? LUCIDE_ICONS[icon] ?? CircleHelp : icon;
  if (typeof icon === 'string' && !icons[icon] && import.meta.env.DEV && !warned.has(icon)) { warned.add(icon); console.warn(`[dual-sidebar] icon "${icon}" unavailable; using Lucide fallback`); }
  return <Component aria-hidden strokeWidth={appearance.iconStroke} className={cn('sidebar-nav-icon shrink-0', className)} />;
}
