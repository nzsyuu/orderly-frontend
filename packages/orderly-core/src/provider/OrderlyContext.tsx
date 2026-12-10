"use client";

import { createContext, useContext, type ReactNode } from "react";
import type {
  DailyInsights,
  ExpiringLot,
  PromotionSuggestion,
} from "../modules/insights/types/insights";
import type { Product } from "../modules/products/types/product";
import type { SaleStatus } from "../modules/sales/types/sale";

export interface CatalogCategoryGroup {
  category: {
    id: string;
    label: string;
  };
  products: Product[];
}

export interface CriticalLotEvaluation {
  expiringLots: ExpiringLot[];
  promotionSuggestions: PromotionSuggestion[];
  insights: DailyInsights;
}

export interface OrderlyDomainLabels {
  brandName: string;
  brandSubtitle: string;
  productSingular: string;
  productPlural: string;
  recipeTitle: string;
  stockItemSingular: string;
  stockItemPlural?: string;
  productionStageLabel: string;
  productionStageSubtitle?: string;
  productionAreaName?: string;
  catalogHeroTitle?: string;
  catalogHeroSubtitle?: string;
  catalogSearchPlaceholder?: string;
  itemObservationLabel?: string;
  itemObservationPlaceholder?: string;
  checkoutObservationPlaceholder?: string;
  orderDeliveredMessage?: string;
  emailPlaceholder?: string;
  stockLocationPlaceholder?: string;
  ordersBoardDescription?: string;
  inventoryDescription?: string;
  demandPanelTitle?: string;
  demandPanelDescription?: string;
  storefrontLinkLabel?: string;
}

export interface AddressValidationInput {
  city: string;
  neighborhood: string;
  state: string;
  zipCode: string;
}

export interface OrderlyUiPolicies {
  /** Define em quais status a UI habilita a ação de cancelamento pelo usuário/operador */
  canCancelSale: (status: SaleStatus | string) => boolean;
  /** Define se o formulário e a tabela de lotes destacam validade perecível */
  usesPerishableExpiry: boolean;
  /** Validação de endereço específica da instância (retorna mensagem de erro ou null) */
  validateAddress?: (input: AddressValidationInput) => string | null;
  /** Aviso opcional exibido no topo do formulário de cadastro de endereço */
  addressRestrictionNotice?: ReactNode;
  /** Agrupamento de produtos em categorias na vitrine */
  categorizeProducts?: (products: Product[]) => CatalogCategoryGroup[];
}

export interface CheckoutPricingContext {
  subTotal: number;
  deliveryFee: number;
  total: number;
}

export interface OrderlyComponentSlots {
  /** Bloco extra ou customizado de endereço/frete no Checkout */
  renderAddressExtras?: () => ReactNode;
  /** Linhas ou avisos extras no resumo financeiro do Checkout */
  renderPricingExtras?: (context: CheckoutPricingContext) => ReactNode;
  /** Renderização especializada dos alertas de lotes críticos no painel de Insights */
  renderCriticalLotsPanel: (evaluation: CriticalLotEvaluation) => ReactNode;
}

export interface OrderlyInstanceConfig {
  instanceId: "burguer" | "pharma" | "pcbuilder" | (string & {});
  apiBaseUrl: string;
  labels: OrderlyDomainLabels;
  policies: OrderlyUiPolicies;
  slots: OrderlyComponentSlots;
}

export const OrderlyContext = createContext<OrderlyInstanceConfig | null>(null);

export function useOrderlyConfig(): OrderlyInstanceConfig {
  const ctx = useContext(OrderlyContext);
  if (!ctx) {
    throw new Error(
      "useOrderlyConfig must be used inside an <OrderlyProvider>.",
    );
  }
  return ctx;
}
