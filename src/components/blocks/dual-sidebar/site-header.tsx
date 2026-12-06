import { ChevronRight } from "lucide-react";
import type { ReactNode } from "react";

import { MobileNav } from "./mobile-nav";
import { useSidebarMode, useSidebarPathname } from "./sidebar-mode-context";
import { useActiveRoute } from "./use-active-route";

/** Full-width header above both panels: brand, switcher slot, breadcrumb, actions slot. */
export function SiteHeader({ switcher, actions }: { switcher?: ReactNode; actions?: ReactNode }) {
  const { config } = useSidebarMode();
  const { Link } = config.router;
  const pathname = useSidebarPathname();
  const { activeModule, activeItem } = useActiveRoute(config.modules, pathname);

  return (
    <header className="z-40 flex h-(--header-height) shrink-0 items-center gap-2 border-b border-sidebar-border bg-sidebar px-3 text-sidebar-foreground">
      <MobileNav />
      <Link
        to={config.brand.href ?? "/"}
        aria-label={config.brand.name}
        className="flex w-(--brand-width) shrink-0 items-center gap-2 rounded-md outline-hidden focus-visible:ring-2 focus-visible:ring-sidebar-ring"
      >
        {config.brand.logo}
        <span className="truncate text-lg font-semibold tracking-tight">{config.brand.name}</span>
      </Link>
      {switcher && <div className="hidden min-w-0 shrink sm:block">{switcher}</div>}
      {activeModule && (
        <nav aria-label="Breadcrumb" className="hidden min-w-0 items-center gap-1.5 text-sm lg:flex">
          <span className={activeItem ? "truncate text-sidebar-foreground/60" : "truncate font-medium"}>
            {activeModule.label}
          </span>
          {activeItem && (
            <>
              <ChevronRight className="size-3.5 shrink-0 text-sidebar-foreground/60 rtl:-scale-x-100" />
              <span aria-current="page" className="truncate font-medium">
                {activeItem.label}
              </span>
            </>
          )}
        </nav>
      )}
      <div className="ms-auto flex shrink-0 items-center gap-2">{actions}</div>
    </header>
  );
}
