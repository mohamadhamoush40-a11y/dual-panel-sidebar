import { NavPanel } from "./nav-panel";
import { NavRail } from "./nav-rail";
import { useSidebarMode, useSidebarPathname } from "./sidebar-mode-context";
import { useActiveRoute } from "./use-active-route";

/** Desktop rail + optional secondary panel. Phones use MobileNav in the header (CSS-gated). */
export function AppSidebar() {
  const { config } = useSidebarMode();
  const pathname = useSidebarPathname();
  const { activeModule, activeItem } = useActiveRoute(config.modules, pathname);
  return (
    <>
      <NavRail />
      <NavPanel module={activeModule} activeItem={activeItem} />
    </>
  );
}
