import { createFileRoute } from "@tanstack/react-router";
import { Download, ListTree, Plus } from "lucide-react";

import { ActionButton, PageActions, PageHeader, StatCard } from "@/components/demo/page-scaffold";

export const Route = createFileRoute("/accounting/chart-of-accounts")({
  head: () => ({ meta: [{ title: "Chart of accounts · Counta" }] }),
  component: ChartOfAccounts,
});

function ChartOfAccounts() {
  return (
    <>
      <PageActions>
        <ActionButton icon={Plus}>New account</ActionButton>
        <ActionButton icon={Download}>Export Excel</ActionButton>
      </PageActions>
      <div className="space-y-6 p-6">
        <PageHeader
          icon={ListTree}
          title="Chart of Accounts"
          description="Enterprise account hierarchy with postable accounts and system roles."
          badges={["152 Accounts", "71 Postable"]}
        />
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard label="Total Accounts" value="152" hint="152 active · 0 inactive" />
          <StatCard label="Balance Sheet" value="100" hint="Assets, liabilities & equity" />
          <StatCard label="Income Statement" value="52" hint="Revenue & expenses" />
          <StatCard label="Postable" value="71" hint="Leaf accounts" />
        </div>
      </div>
    </>
  );
}
