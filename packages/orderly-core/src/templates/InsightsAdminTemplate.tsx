import { DashboardPanel } from "../modules/insights/components/dashboard-panel";
import { AppShell } from "../modules/shell/components/app-shell";

export function InsightsAdminTemplate() {
  return (
    <AppShell>
      <DashboardPanel />
    </AppShell>
  );
}
