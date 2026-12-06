import type { ReactNode } from "react";

import { TooltipProvider } from "@/components/ui/tooltip";

import { AppSidebar } from "./app-sidebar";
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
    <SidebarModeProvider config={config}>
      <TooltipProvider delayDuration={200}>
        <div className="flex h-svh flex-col bg-background text-foreground">
          <SiteHeader switcher={switcher} actions={actions} />
          <div className="flex min-h-0 flex-1">
            <AppSidebar />
            <main className="min-w-0 flex-1 overflow-y-auto">{children}</main>
          </div>
        </div>
      </TooltipProvider>
    </SidebarModeProvider>
  );
}
