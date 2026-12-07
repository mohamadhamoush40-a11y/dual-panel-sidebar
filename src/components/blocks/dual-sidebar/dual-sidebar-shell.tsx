import type { ReactNode } from "react";

import { TooltipProvider } from "@/components/ui/tooltip";

import { AppSidebar } from "./app-sidebar";
import { SidebarAppearanceProvider } from "./appearance/appearance-context";
import { IconProvider } from "./appearance/icon-provider";
import { SidebarModeProvider } from "./sidebar-mode-context";
import { SiteHeader } from "./site-header";
import type { SidebarConfig } from "./types";

/** Drop-in app shell: header on top, rail + panel + scrolling main below. */
export function DualSidebarShell({
  config,
  switcher,
  actions,
  children,
}: {
  config: SidebarConfig;
  switcher?: ReactNode;
  actions?: ReactNode;
  children: ReactNode;
}) {
  return (
    <SidebarAppearanceProvider initial={config.appearance} defaultScheme={config.scheme ?? "dark"} onAppearanceChange={config.onAppearanceChange}>
    <IconProvider>
    <SidebarModeProvider config={config}>
      <TooltipProvider delayDuration={200}>
        <div className="flex h-svh flex-col bg-background text-foreground">
          <SiteHeader switcher={switcher} actions={actions} />
          <div className="flex min-h-0 flex-1">
            <AppSidebar />
            <main id="main-content" tabIndex={-1} className="min-w-0 flex-1 overflow-y-auto outline-hidden">{children}</main>
          </div>
        </div>
      </TooltipProvider>
    </SidebarModeProvider>
    </IconProvider>
    </SidebarAppearanceProvider>
  );
}
