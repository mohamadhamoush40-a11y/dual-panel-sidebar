import { ChevronLeft, ChevronRight, Menu } from "lucide-react";
import { useEffect, useState } from "react";

import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { useIsMobile } from "@/hooks/use-mobile";

import { NavLinkRow } from "./nav-link-row";
import { NavPanelBody } from "./nav-panel";
import { useSidebarMode, useSidebarPathname } from "./sidebar-mode-context";
import { matchesPrefix, useActiveRoute } from "./use-active-route";
import type { NavModule } from "./types";
import { NavIcon } from "./appearance/icon-provider";
import { useSidebarDirection } from "./use-sidebar-direction";

/** Phones: a left sheet with modules (level 1) and the chosen module's items (level 2). */
export function MobileNav() {
  const { config } = useSidebarMode();
  const pathname = useSidebarPathname();
  const { activeModule, activeItem } = useActiveRoute(config.modules, pathname);
  const isMobile = useIsMobile();
  const direction = useSidebarDirection();
  const [open, setOpen] = useState(false);
  const [drill, setDrill] = useState<NavModule | null>(null);

  useEffect(() => {
    if (!isMobile) setOpen(false);
  }, [isMobile]);

  const close = () => setOpen(false);
  const sections = [...new Set(config.modules.map((m) => m.section))];

  return (
    <Sheet
      open={open}
      onOpenChange={(o) => {
        setOpen(o);
        if (o) setDrill(activeModule && activeModule.groups.length > 0 ? activeModule : null);
      }}
    >
      <SheetTrigger
        aria-label="Open menu"
        className="flex size-8 items-center justify-center rounded-md text-sidebar-foreground hover:bg-sidebar-accent md:hidden"
      >
        <Menu className="size-5" strokeWidth={1.5} />
      </SheetTrigger>
      <SheetContent side={direction === "rtl" ? "right" : "left"} aria-describedby={undefined} className="flex w-72 flex-col gap-0 border-sidebar-border bg-sidebar p-0 text-sidebar-foreground motion-reduce:animate-none motion-reduce:transition-none">
        <SheetTitle className="sr-only">Menu</SheetTitle>
        {drill ? (
          <>
            <button
              type="button"
              onClick={() => setDrill(null)}
              className="flex h-11 items-center gap-1 border-b border-sidebar-border px-3 text-sm text-sidebar-foreground/80 hover:text-sidebar-foreground"
            >
              <ChevronLeft className="size-4 rtl:-scale-x-100" /> All modules
            </button>
            <NavPanelBody key={drill.id} module={drill} activeItem={activeItem} onNavigate={close} />
          </>
        ) : (
          <nav aria-label="Modules" className="flex-1 overflow-y-auto px-2 pb-4 pt-10">
            {sections.map((s) => (
              <div key={s}>
                <div className="px-2 pb-1 pt-4 text-[11px] font-semibold uppercase tracking-wider text-sidebar-foreground/60">
                  {s}
                </div>
                {config.modules
                  .filter((m) => m.section === s)
                  .map((m) =>
                    m.groups.length > 0 ? (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => setDrill(m)}
                        className="flex h-9 w-full items-center gap-2.5 rounded-lg px-2 text-sm text-sidebar-foreground/80 hover:bg-sidebar-accent"
                      >
                        <NavIcon icon={m.icon} />
                        <span className="flex-1 text-start">{m.label}</span>
                        <ChevronRight className="size-4 text-sidebar-foreground/50 rtl:-scale-x-100" />
                      </button>
                    ) : (
                      <NavLinkRow
                        key={m.id}
                        item={{ id: m.id, label: m.label, href: m.href, icon: m.icon }}
                        active={activeModule?.id === m.id}
                        onNavigate={close}
                      />
                    ),
                  )}
              </div>
            ))}
            {config.footer.label && (
              <div className="px-2 pb-1 pt-4 text-[11px] font-semibold uppercase tracking-wider text-sidebar-foreground/60">
                {config.footer.label}
              </div>
            )}
            {config.footer.items.map((i) => (
              <NavLinkRow key={i.id} item={i} active={matchesPrefix(pathname, i.href)} onNavigate={close} />
            ))}
          </nav>
        )}
      </SheetContent>
    </Sheet>
  );
}
