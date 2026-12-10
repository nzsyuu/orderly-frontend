import { Suspense } from "react";
import { InventoryPanel } from "../modules/inventory/components/inventory-panel";
import { AppShell } from "../modules/shell/components/app-shell";

export function StockAdminTemplate() {
  return (
    <AppShell>
      <Suspense fallback={null}>
        <InventoryPanel />
      </Suspense>
    </AppShell>
  );
}
