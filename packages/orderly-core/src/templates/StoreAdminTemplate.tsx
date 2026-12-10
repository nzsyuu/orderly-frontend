import { StorePanel } from "../modules/stores/components/store-panel";
import { AppShell } from "../modules/shell/components/app-shell";

export function StoreAdminTemplate() {
  return (
    <AppShell>
      <StorePanel />
    </AppShell>
  );
}
