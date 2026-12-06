import { Link, createFileRoute } from "@tanstack/react-router";
import { Construction } from "lucide-react";

import { findActiveRoute, sidebarConfig } from "@/components/blocks/dual-sidebar";
import { PageHeader } from "@/components/demo/page-scaffold";

// Placeholder for every menu link that has no page yet; real 404 otherwise.
export const Route = createFileRoute("/$")({
  head: () => ({ meta: [{ title: "Counta" }] }),
  component: Placeholder,
});

function Placeholder() {
  const { _splat } = Route.useParams();
  const pathname = `/${_splat ?? ""}`;
  const { activeModule, activeItem } = findActiveRoute(sidebarConfig.modules, pathname);
  const footer = sidebarConfig.footer.items.find((i) => i.href === pathname);
  const title = activeItem?.label ?? footer?.label ?? (activeModule?.href === pathname ? activeModule.label : null);

  if (!title) {
    return (
      <div className="p-10 text-center">
        <h1 className="text-5xl font-bold">404</h1>
        <p className="mt-3 text-muted-foreground">This page doesn't exist.</p>
        <Link to="/" className="mt-6 inline-block text-primary hover:underline">
          Go to Dashboard
        </Link>
      </div>
    );
  }
  return (
    <div className="p-6">
      <PageHeader icon={Construction} title={title} description="This page is coming soon." />
    </div>
  );
}
