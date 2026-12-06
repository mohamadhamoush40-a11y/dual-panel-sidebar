import { createFileRoute } from "@tanstack/react-router";
import { LayoutGrid, Plus } from "lucide-react";

import { ActionButton, PageActions, PageHeader, StatCard } from "@/components/demo/page-scaffold";

export const Route = createFileRoute("/")({
  head: () => ({ meta: [{ title: "Dashboard · Counta" }] }),
  component: Dashboard,
});

function Dashboard() {
  return (
    <>
      <PageActions>
        <ActionButton icon={Plus}>New entry</ActionButton>
      </PageActions>
      <div className="space-y-6 p-6">
        <PageHeader icon={LayoutGrid} title="Dashboard" description="Overview of your company's books and operations." />
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard label="Cash on hand" value="$84,210" hint="+4.2% vs last month" />
          <StatCard label="Receivables" value="$31,900" hint="18 open invoices" />
          <StatCard label="Payables" value="$12,450" hint="7 bills due this week" />
          <StatCard label="Pending approvals" value="5" hint="2 vouchers · 3 purchases" />
        </div>
      </div>
    </>
  );
}
