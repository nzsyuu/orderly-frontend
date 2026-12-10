import { Suspense } from "react";
import { SalesReportPanel } from "../modules/reports/components/sales-report-panel";
import { StockReportPanel } from "../modules/reports/components/stock-report-panel";
import { AppShell } from "../modules/shell/components/app-shell";

export function StockReportTemplate() {
  return (
    <AppShell>
      <Suspense fallback={null}>
        <StockReportPanel />
      </Suspense>
    </AppShell>
  );
}

export function SalesReportTemplate() {
  return (
    <AppShell>
      <Suspense fallback={null}>
        <SalesReportPanel />
      </Suspense>
    </AppShell>
  );
}
