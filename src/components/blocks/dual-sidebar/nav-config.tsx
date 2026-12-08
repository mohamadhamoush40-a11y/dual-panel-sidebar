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
    { id: "dashboard", label: "Dashboard", icon: "dashboard", href: "/", section: "Overview", groups: [] },
    {
      id: "accounting",
      label: "Accounting",
      icon: "ledger",
      href: "/accounting/chart-of-accounts",
      matchPrefix: "/accounting",
      section: "Finance",
      groups: [
        {
          id: "general-ledger",
          label: "General Ledger",
          items: [
            a("chart-of-accounts", "Chart of accounts", "tree", { keywords: ["coa", "ledger"] }),
            a("vouchers", "Vouchers", "document"),
            a("receipt-vouchers", "Receipt vouchers", "document", { keywords: ["income"] }),
            a("payment-vouchers", "Payment vouchers", "document", { keywords: ["expense"] }),
            a("employees", "Employees", "users", { keywords: ["staff", "payroll"] }),
            a("fixed-assets", "Fixed assets", "truck"),
            a("cash-daybook", "Cash daybook", "cash"),
            a("annual-depreciation", "Annual depreciation", "depreciation"),
            a("closing-entries", "Closing entries", "lock"),
            a("journal-entries", "Journal entries", "document"),
          ],
        },
        {
          id: "statements",
          label: "Statements",
          items: [
            a("trial-balance", "Trial balance", "scale", { external: true }),
            a("account-statement", "Account statement", "statement"),
          ],
        },
      ],
    },
    { id: "sales", label: "Sales", icon: "cart", href: "/sales", section: "Operations", groups: [] },
    { id: "purchases", label: "Purchases", icon: "truck", href: "/purchases", section: "Operations", groups: [] },
    { id: "inventory", label: "Inventory", icon: "boxes", href: "/inventory", section: "Operations", groups: [] },
    { id: "manufacturing", label: "Manufacturing", icon: "factory", href: "/manufacturing", section: "Operations", groups: [] },
    { id: "reports", label: "Reports", icon: "reports", href: "/reports", section: "Analysis", groups: [] },
    { id: "approvals", label: "Approvals", icon: "approvals", href: "/approvals", section: "Workflow", groups: [] },
  ],
  footer: {
    label: "System & preferences",
    items: [{ id: "settings", label: "Settings", href: "/settings", icon: "settings" }],
  },
};
