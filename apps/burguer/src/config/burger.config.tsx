"use client";

import type {
  CatalogCategoryGroup,
  OrderlyInstanceConfig,
  Product,
} from "@orderly/core";
import { ExpiryPromoCard } from "@/components/ExpiryPromoCard";

const BURGER_CATEGORIES = [
  { id: "hamburgueres", label: "Hambúrgueres" },
  { id: "batatas", label: "Batatas fritas" },
  { id: "milkshakes", label: "Milkshakes" },
  { id: "bebidas", label: "Bebidas" },
] as const;

function getBurgerCategoryId(productId: number) {
  if (productId <= 5) return "hamburgueres";
  if (productId <= 7) return "batatas";
  if (productId <= 10) return "milkshakes";
  return "bebidas";
}

function categorizeBurgerProducts(products: Product[]): CatalogCategoryGroup[] {
  return BURGER_CATEGORIES.map((category) => ({
    category,
    products: products.filter((p) => getBurgerCategoryId(p.id) === category.id),
  })).filter((group) => group.products.length > 0);
}

export const burgerConfig: OrderlyInstanceConfig = {
  instanceId: "burguer",
  apiBaseUrl: process.env.NEXT_PUBLIC_API_URL ?? "",
  labels: {
    brandName: "Orderly",
    brandSubtitle: "Hamburgueria Delivery",
    productSingular: "Lanche",
    productPlural: "Cardápio",
    recipeTitle: "Ficha Técnica",
    stockItemSingular: "Ingrediente",
    stockItemPlural: "Ingredientes",
    productionStageLabel: "Na chapa",
    productionStageSubtitle: "Cozinha preparando",
    productionAreaName: "Cozinha",
    catalogHeroTitle: "Da chapa quente direto para a sua porta.",
    catalogHeroSubtitle:
      "Hambúrgueres artesanais, batatas crocantes e shakes batidos na hora. Escolha seus favoritos e acompanhe o preparo ao vivo.",
    catalogSearchPlaceholder: "Buscar lanche ou ingrediente...",
    itemObservationLabel: "Alguma observação para a cozinha?",
    itemObservationPlaceholder: "Ex: Tirar cebola, ponto da carne...",
    checkoutObservationPlaceholder: "Ex: Troco para R$ 100, sem cebola...",
    orderDeliveredMessage: "Bom apetite!",
    emailPlaceholder: "voce@lanchonete.com",
    stockLocationPlaceholder: "Ex.: Cozinha",
    ordersBoardDescription:
      "Fila ao vivo da cozinha e expedição. Atualiza automaticamente a cada 10 segundos.",
    inventoryDescription:
      "Controle saldos, lotes com validade (FEFO) e entradas ou baixas da cozinha com busca e paginação em tempo real.",
    demandPanelTitle: "Previsão de saída de pratos",
    demandPanelDescription:
      "Estimativa de unidades para preparar a praça do turno.",
    storefrontLinkLabel: "Ver cardápio do cliente",
  },
  policies: {
    canCancelSale: (status) => status === "PENDENTE",
    usesPerishableExpiry: true,
    validateAddress: ({ city }) => {
      if (city.trim().toLowerCase() !== "natal") {
        return "No momento, realizamos entregas apenas na cidade de Natal.";
      }
      return null;
    },
    addressRestrictionNotice: (
      <div className="bg-warning/15 text-warning-foreground mb-1 rounded-md p-3 text-sm">
        <strong>Aviso:</strong> No momento, realizamos entregas apenas para a
        cidade de <strong>Natal</strong>.
      </div>
    ),
    categorizeProducts: categorizeBurgerProducts,
  },
  slots: {
    renderCriticalLotsPanel: (evaluation) => (
      <ExpiryPromoCard evaluation={evaluation} />
    ),
  },
};
