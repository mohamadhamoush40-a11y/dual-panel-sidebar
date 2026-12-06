import { Link, useRouterState } from "@tanstack/react-router";

import type { SidebarLinkProps, SidebarRouter } from "./types";

/**
 * TanStack Router adapter (this project's router). To reuse the block on react-router-dom,
 * write the same two members with its <Link to> and useLocation().pathname.
 */
function TanstackLink({ to, target, rel, className, onClick, children, ...aria }: SidebarLinkProps) {
  return (
    <Link
      to={to as "/"}
      {...(target ? { target } : {})}
      {...(rel ? { rel } : {})}
      {...(className ? { className } : {})}
      {...(onClick ? { onClick } : {})}
      aria-current={aria["aria-current"]}
      aria-label={aria["aria-label"]}
    >
      {children}
    </Link>
  );
}

export const tanstackRouterAdapter: SidebarRouter = {
  Link: TanstackLink,
  usePathname: () => useRouterState({ select: (s) => s.location.pathname }),
};
