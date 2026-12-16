// Provider & IoC contract
export {
  OrderlyContext,
  useOrderlyConfig,
  type AddressValidationInput,
  type CatalogCategoryGroup,
  type CheckoutPricingContext,
  type CriticalLotEvaluation,
  type EffectiveCapacity,
  type EffectiveCapacityInput,
  type InsightsHeadline,
  type LotStatusBadge,
  type LotStatusTone,
  type OrderChargeLine,
  type OrderChargesInput,
  type OrderlyComponentSlots,
  type OrderlyDomainLabels,
  type OrderlyInstanceConfig,
  type OrderlyUiPolicies,
  type StoreUnavailableCopy,
} from "./provider/OrderlyContext";
export {
  OrderlyProvider,
  type OrderlyProviderProps,
} from "./provider/OrderlyProvider";

// Page Templates
export { LoginPageTemplate } from "./templates/LoginPageTemplate";
export { RegisterPageTemplate } from "./templates/RegisterPageTemplate";
export { StorefrontTemplate } from "./templates/StorefrontTemplate";
export { CheckoutPageTemplate } from "./templates/CheckoutPageTemplate";
export { OrdersAdminTemplate } from "./templates/OrdersAdminTemplate";
export { StockAdminTemplate } from "./templates/StockAdminTemplate";
export { InsightsAdminTemplate } from "./templates/InsightsAdminTemplate";
export { ProductsAdminTemplate } from "./templates/ProductsAdminTemplate";
export { StoreAdminTemplate } from "./templates/StoreAdminTemplate";
export {
  SalesReportTemplate,
  StockReportTemplate,
} from "./templates/ReportsAdminTemplate";

// Shared UI & Utilities
export { Button } from "./shared/ui/button";
export { ConfirmDialog } from "./shared/ui/confirm-dialog";
export { Modal, fieldClassName } from "./shared/ui/modal";
export { EmptyState, PageHeader, Panel } from "./shared/ui/page";
export { Skeleton } from "./shared/ui/skeleton";
export {
  formatBRL,
  formatDate,
  formatDateTime,
  formatElapsed,
  formatNumber,
  formatPercent,
} from "./shared/lib/format";
export { cn } from "./shared/lib/utils";
export { apiClient, setApiBaseUrl } from "./shared/http/api-client";
export {
  BEAN_VALIDATION_ERROR,
  getApiErrorMessage,
  LOT_ALLOCATION_POLICY_ERROR,
} from "./shared/http/api-error";
export { ApiSessionSync } from "./shared/http/api-session-sync";

// Shell & Auth Components
export { AppShell } from "./modules/shell/components/app-shell";
export { CustomerHeader } from "./modules/shell/components/customer-header";
export { AuthPage } from "./modules/auth/components/auth-page";
export { AuthGate } from "./modules/auth/components/auth-gate";
export { LoginForm } from "./modules/auth/components/login-form";
export { RegisterForm } from "./modules/auth/components/register-form";
export { VerifyForm } from "./modules/auth/components/verify-form";
export { ForgotPasswordForm } from "./modules/auth/components/forgot-password-form";
export { ResetPasswordForm } from "./modules/auth/components/reset-password-form";
export { useSession, useLogout } from "./modules/auth/hooks/use-auth";
export {
  getHomeRouteByRole,
  type AuthUser,
  type UserRole,
} from "./modules/auth/types/user";

// Customer & Profile Pages
export { AccountPage } from "./modules/profile/components/account-page";
export { OrdersPage } from "./modules/orders/components/orders-page";
export { OrderTrackingPage } from "./modules/orders/components/order-tracking-page";
export { CatalogPage } from "./modules/catalog/components/catalog-page";
export { CheckoutPage } from "./modules/checkout/components/checkout-page";

// Admin Panels
export { DashboardPanel } from "./modules/insights/components/dashboard-panel";
export { InsightsBriefing } from "./modules/insights/components/insights-briefing";
export { InventoryPanel } from "./modules/inventory/components/inventory-panel";
export { ProductsPanel } from "./modules/products/components/products-panel";
export { OrdersBoard } from "./modules/sales/components/orders-board";
export { StorePanel } from "./modules/stores/components/store-panel";
export { StockReportPanel } from "./modules/reports/components/stock-report-panel";
export { SalesReportPanel } from "./modules/reports/components/sales-report-panel";

// Domain Types & Helpers
export type { Product } from "./modules/products/types/product";
export type { Sale, SaleStatus } from "./modules/sales/types/sale";
export type {
  DailyInsights,
  ExpiringLot,
  LotAction,
  ProductDemand,
} from "./modules/insights/types/insights";
export {
  statusOfLot,
  type LotExpiryStatus,
  type StockItem,
} from "./modules/inventory/types/stock-item";
export type { Address } from "./modules/address/types/address";
export type { Store, StoreStatus } from "./modules/stores/types/store";
export {
  formatStoreHours,
  isStore24h,
  toTimeInputValue,
} from "./modules/stores/lib/time";
