import {
  Banknote,
  BarChart3,
  BookOpen,
  Boxes,
  CircleCheck,
  Factory,
  FileText,
  LayoutGrid,
  ListTree,
  Lock,
  Scale,
  ScrollText,
  Settings,
  ShoppingCart,
  TrendingDown,
  Truck,
  Users,
} from "lucide-react";

import { tanstackRouterAdapter } from "./router-adapter";
import type { NavItem, SidebarConfig } from "./types";

function CountaLogo() {
  return (
    <svg viewBox="0 0 24 24" className="size-6 text-sidebar-primary" aria-hidden>
      <path
        d="M19 7.5A8 8 0 1 0 19 16.5"
        fill="none"
        stroke="currentColor"
        strokeWidth="3.2"
        strokeLinecap="round"
      />
      <path d="M15 9.5a3.5 3.5 0 1 0 0 5" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
    </svg>
  );
}

const a = (id: string, label: string, icon: NavItem["icon"], extra: Partial<NavItem> = {}): NavItem => ({
  id,
  label,
  icon,
  href: `/accounting/${id}`,
  ...extra,
});

/** The only file to edit when reusing the block in another app. */
export const sidebarConfig: SidebarConfig = {
  brand: { name: "Counta", logo: <CountaLogo />, href: "/" },
  router: tanstackRouterAdapter,
  defaultMode: "expanded",
  modules: [
    { id: "dashboard", label: "Dashboard", icon: LayoutGrid, href: "/", section: "Overview", groups: [] },
    {
      id: "accounting",
      label: "Accounting",
      icon: BookOpen,
      href: "/accounting/chart-of-accounts",
      matchPrefix: "/accounting",
      section: "Finance",
      groups: [
        {
          id: "general-ledger",
          label: "General Ledger",
          items: [
            a("chart-of-accounts", "Chart of accounts", ListTree, { keywords: ["coa", "ledger"] }),
            a("vouchers", "Vouchers", FileText),
            a("receipt-vouchers", "Receipt vouchers", FileText, { keywords: ["income"] }),
            a("payment-vouchers", "Payment vouchers", FileText, { keywords: ["expense"] }),
            a("employees", "Employees", Users, { keywords: ["staff", "payroll"] }),
            a("fixed-assets", "Fixed assets", Truck),
            a("cash-daybook", "Cash daybook", Banknote),
            a("annual-depreciation", "Annual depreciation", TrendingDown),
            a("closing-entries", "Closing entries", Lock),
            a("journal-entries", "Journal entries", FileText),
          ],
        },
        {
          id: "statements",
          label: "Statements",
          items: [
            a("trial-balance", "Trial balance", Scale, { external: true }),
            a("account-statement", "Account statement", ScrollText),
          ],
        },
      ],
    },
    { id: "sales", label: "Sales", icon: ShoppingCart, href: "/sales", section: "Operations", groups: [] },
    { id: "purchases", label: "Purchases", icon: Truck, href: "/purchases", section: "Operations", groups: [] },
    { id: "inventory", label: "Inventory", icon: Boxes, href: "/inventory", section: "Operations", groups: [] },
    { id: "manufacturing", label: "Manufacturing", icon: Factory, href: "/manufacturing", section: "Operations", groups: [] },
    { id: "reports", label: "Reports", icon: BarChart3, href: "/reports", section: "Analysis", groups: [] },
    { id: "approvals", label: "Approvals", icon: CircleCheck, href: "/approvals", section: "Workflow", groups: [] },
  ],
  footer: {
    label: "System & preferences",
    items: [{ id: "settings", label: "Settings", href: "/settings", icon: Settings }],
  },
};
