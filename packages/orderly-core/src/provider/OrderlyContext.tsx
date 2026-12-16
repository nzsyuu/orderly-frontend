"use client";

import { createContext, useContext, type ReactNode } from "react";
import type {
  DailyInsights,
  ExpiringLot,
  LotAction,
  ProductDemand,
} from "../modules/insights/types/insights";
import type { Product } from "../modules/products/types/product";
import type { SaleStatus } from "../modules/sales/types/sale";
import type { Store } from "../modules/stores/types/store";

export interface CatalogCategoryGroup {
  category: {
    id: string;
    label: string;
  };
  products: Product[];
}

export interface CriticalLotEvaluation {
  expiringLots: ExpiringLot[];
  lotActions: LotAction[];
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
  /** Rótulo do campo `maxOrdersInProgress` nas configurações da loja */
  maxOrdersLabel?: string;
  /** Texto auxiliar do campo `maxOrdersInProgress` */
  maxOrdersHelp?: string;
  /** Texto da pausa automática nas configurações da loja */
  automaticPauseHelp?: string;
  /** Mensagem quando não há demanda prevista no painel de insights */
  demandEmptyMessage?: string;
  /** Descrição do painel de lista de compras sugerida */
  purchaseListDescription?: string;
  /** Observação exibida sob a linha "Taxa de entrega" (checkout e detalhes do pedido) */
  deliveryFeeNote?: string;
  /** Mensagem da vitrine quando a loja está PAUSADA */
  storePausedMessage?: string;
  /** Explicação do modo automático exibida no card de status em `/loja` */
  automaticModeDescription?: string;
  /** Aviso sobre o consumo operacional da ficha técnica (ex.: margem de perda) */
  productionLossNotice?: string;
  /** Placeholder do campo de nome ao cadastrar item de estoque */
  stockItemNamePlaceholder?: string;
  /** Placeholder do campo de nome ao cadastrar/editar produto */
  productNamePlaceholder?: string;
  /** Textos de etapas do pedido específicos da instância */
  orderStatusText?: Partial<
    Record<string, { label?: string; description?: string }>
  >;
}

export interface AddressValidationInput {
  city: string;
  neighborhood: string;
  state: string;
  zipCode: string;
}

export interface OrderChargeLine {
  id: string;
  label: string;
  amount: number;
}

export interface OrderChargesInput {
  subTotal: number;
  /** Soma das quantidades de todos os itens */
  itemCount: number;
  /** Número de linhas/produtos distintos no pedido (`items.length`) */
  lineCount: number;
}

export type LotStatusTone = "expired" | "critical" | "ok";

export interface LotStatusBadge {
  tone: LotStatusTone;
  label: string;
}

export interface EffectiveCapacityInput {
  maxOrdersInProgress: number;
  is24hMode: boolean;
  automaticPause: boolean;
}

export interface EffectiveCapacity {
  value: number;
  label: string;
}

export interface StoreUnavailableCopy {
  title?: string;
  detail: string;
}

export interface InsightsHeadline {
  title: string;
  note?: string;
}

export interface OrderlyUiPolicies {
  /** Define em quais status a UI habilita a ação de cancelamento pelo usuário/operador */
  canCancelSale: (status: SaleStatus | string) => boolean;
  /** Define se o formulário e a tabela de lotes destacam validade perecível */
  usesPerishableExpiry: boolean;
  /** Quando true, a loja recebe pedidos a qualquer hora (não exibe status de fechada nem bloqueia pedidos na vitrine) */
  alwaysOpen?: boolean;
  /** Validação de endereço específica da instância (retorna mensagem de erro ou null) */
  validateAddress?: (input: AddressValidationInput) => string | null;
  /** Aviso opcional exibido no topo do formulário de cadastro de endereço */
  addressRestrictionNotice?: ReactNode;
  /** Encargos adicionais embutidos no total do pedido pelo backend (além do frete) */
  orderCharges?: (input: OrderChargesInput) => OrderChargeLine[];
  /** Aviso extra exibido ao confirmar o cancelamento de um pedido naquele status */
  cancelWarning?: (status: SaleStatus | string) => string | null;
  /** Aviso exibido ao cliente quando o pedido ativo não pode mais ser cancelado */
  cancelBlockedNotice?: (status: SaleStatus | string) => string | null;
  /** Classificação do badge de lotes perecíveis a partir de `daysUntilExpiry` */
  classifyLot?: (daysUntilExpiry: number | null) => LotStatusBadge;
  /** Aviso de regra de consumo de lotes exibido ao registrar uma movimentação */
  movementNotice?: (movementType: string) => string | null;
  /** Capacidade efetiva calculada a partir de `maxOrdersInProgress` */
  effectiveCapacity?: (
    maxOrdersInProgress: number,
    context?: EffectiveCapacityInput,
  ) => EffectiveCapacity | null;
  /** Formata o texto complementar de horário/janela exibido no topo (`StoreHoursPill`) */
  formatStoreHeaderHours?: (store: Store) => string;
  /** Formata o resumo de horário exibido no card de status em `/loja` */
  formatStoreScheduleSummary?: (store: Store) => string;
  /** Mensagem contextual exibida no banner da vitrine quando `store.status !== "ABERTA"` */
  describeStoreUnavailable?: (store: Store) => StoreUnavailableCopy | null;
  /** Aviso fixo exibido nas regras de funcionamento da loja */
  storeOperatingNotice?: ReactNode;
  /** Texto auxiliar da amostra de cada linha de demanda nos insights */
  demandSampleLabel?: (row: ProductDemand) => string | null;
  /** Categorias de insumos disponíveis no filtro e formulários de estoque */
  stockCategories?: readonly string[];
  /** Unidades de medida disponíveis ao cadastrar insumo no estoque */
  stockUnits?: readonly string[];
  /** Nome padrão sugerido ao criar o primeiro depósito de estoque */
  defaultStockName?: string;
  /** Dias em estoque a partir dos quais um lote é considerado envelhecido (FIFO) */
  lotAgingThresholdDays?: number;
  /** Cabeçalho do painel de insights, quando a instância usa outro horizonte de previsão */
  insightsHeadline?: (insights: DailyInsights) => InsightsHeadline | null;
  /** Agrupamento de produtos em categorias na vitrine */
  categorizeProducts?: (products: Product[]) => CatalogCategoryGroup[];
}

export interface CheckoutPricingContext {
  subTotal: number;
  deliveryFee: number;
  total: number;
  charges: OrderChargeLine[];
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
