import { OrdersBoard } from "../modules/sales/components/orders-board";
import { AppShell } from "../modules/shell/components/app-shell";

export function OrdersAdminTemplate() {
  return (
    <AppShell>
      <OrdersBoard />
    </AppShell>
  );
}
