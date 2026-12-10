import { ProductsPanel } from "../modules/products/components/products-panel";
import { AppShell } from "../modules/shell/components/app-shell";

export function ProductsAdminTemplate() {
  return (
    <AppShell>
      <ProductsPanel />
    </AppShell>
  );
}
