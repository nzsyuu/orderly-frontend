"use client";

import type { OrderlyInstanceConfig } from "@orderly/core";
import { BundleSuggestionCard } from "@/components/BundleSuggestionCard";

/** Parâmetros espelhados do backend (`PcBuilderPricingStrategy`). */
const ASSEMBLY_FEE_PER_MACHINE = 250;
const INSURANCE_RATE = 0.015;

/** Arredondamento HALF_UP em 2 casas, como o backend. */
function round2(value: number) {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

export const pcBuilderConfig: OrderlyInstanceConfig = {
  instanceId: "pcbuilder",
  apiBaseUrl: process.env.NEXT_PUBLIC_API_URL ?? "",
  labels: {
    brandName: "Orderly",
    brandSubtitle: "Custom Rigs",
    productSingular: "Máquina",
    productPlural: "Catálogo de Setups",
    recipeTitle: "Lista de Peças (BOM)",
    stockItemSingular: "Componente",
    stockItemPlural: "Componentes",
    productionStageLabel: "Na bancada",
    productionStageSubtitle: "Montagem e burn-in",
    productionAreaName: "Laboratório de montagem",
    catalogHeroTitle: "Seu PC, montado à mão e testado até o limite.",
    catalogHeroSubtitle:
      "Setups sob encomenda montados em bancada ESD, com testes de estabilidade (burn-in / stress test) e envio para todo o Brasil.",
    catalogSearchPlaceholder: "Buscar máquina ou componente...",
    itemObservationLabel: "Alguma observação para a montagem?",
    itemObservationPlaceholder: "Ex: Cabos sleeved, RGB desligado...",
    checkoutObservationPlaceholder:
      "Ex: Instalar Windows, preferência de cor do gabinete...",
    orderDeliveredMessage: "Boas partidas com a sua nova máquina!",
    emailPlaceholder: "voce@email.com",
    stockLocationPlaceholder: "Ex.: Almoxarifado ESD",
    ordersBoardDescription:
      "Fila das bancadas técnicas e expedição. Atualiza automaticamente a cada 10 segundos.",
    inventoryDescription:
      "Controle saldos de componentes, lotes por ordem de recebimento (FIFO) e entradas ou baixas do almoxarifado ESD.",
    demandPanelTitle: "Demanda projetada por máquina",
    demandPanelDescription:
      "Unidades previstas para o ciclo de reposição (lead time) dos fornecedores.",
    demandEmptyMessage:
      "Sem demanda projetada para o ciclo de reposição. Ainda não há vendas suficientes nos últimos 60 dias.",
    purchaseListDescription:
      "Componentes para comprar e cobrir o lead time de reposição.",
    storefrontLinkLabel: "Ver catálogo do cliente",
    maxOrdersLabel: "Número de bancadas técnicas (ESD)",
    maxOrdersHelp:
      "Cada bancada comporta 8h de montagem no turno normal e 4h nas últimas 2h antes do fechamento. Cada pedido ativo consome 4h-homem.",
    automaticPauseHelp:
      "Pausa novos pedidos quando a carga em horas-homem atingir a capacidade das bancadas (considerando a redução nas 2h finais do turno).",
    orderStatusText: {
      PENDENTE: {
        label: "Pedido recebido",
        description:
          "Peças reservadas. Aguardando uma bancada técnica ficar livre.",
      },
      EM_PREPARO: {
        label: "Em montagem e burn-in",
        description:
          "Sua máquina está na bancada ESD, em montagem e testes de estabilidade.",
      },
      EM_ROTA: {
        label: "Em transporte",
        description:
          "Máquina despachada. Confirme o recebimento quando ela chegar!",
      },
      ENTREGUE: {
        label: "Entregue",
        description: "Máquina entregue com sucesso!",
      },
    },
  },
  policies: {
    // Reversível durante a montagem: as peças voltam 100% aos lotes de origem.
    canCancelSale: (status) => status === "PENDENTE" || status === "EM_PREPARO",
    cancelWarning: (status) =>
      status === "EM_PREPARO"
        ? "A montagem em bancada será interrompida e os componentes reservados retornarão integralmente ao estoque."
        : null,
    // Hardware não perece: validade opcional, consumo FIFO por recebimento.
    usesPerishableExpiry: false,
    // Loja de PCs recebe pedidos a qualquer hora, sem bloqueio por expediente.
    alwaysOpen: true,
    lotAgingThresholdDays: 90,
    // Atendimento nacional: exige cidade e CEP com 8 dígitos numéricos.
    validateAddress: ({ city, zipCode }) => {
      if (!city.trim()) {
        return "Informe a cidade de entrega.";
      }
      if (zipCode.replace(/\D/g, "").length !== 8) {
        return "Informe um CEP válido com 8 dígitos.";
      }
      return null;
    },
    addressRestrictionNotice: (
      <div className="bg-info/10 text-foreground mb-1 rounded-md p-3 text-sm">
        <strong>Entregamos em todo o Brasil.</strong> Frota dedicada na Grande
        Natal e transportadora nacional para as demais regiões. O CEP precisa
        ter 8 dígitos.
      </div>
    ),
    orderCharges: ({ subTotal, itemCount }) => [
      {
        id: "assembly",
        label: `Montagem técnica e burn-in (${itemCount} × R$ 250,00)`,
        amount: round2(ASSEMBLY_FEE_PER_MACHINE * itemCount),
      },
      {
        id: "insurance",
        label: "Seguro de transporte (1,5%)",
        amount: round2(subTotal * INSURANCE_RATE),
      },
    ],
    insightsHeadline: (insights) => {
      if (insights.assumptions.forecastMethod !== "LEAD_TIME_PROJECTION") {
        return null;
      }
      const lookback = insights.assumptions.historyLookbackDays ?? 60;
      return {
        title: `Projeção de reposição · próximos ${insights.horizonDays} dias`,
        note: `Demanda projetada para o ciclo de lead time (${insights.horizonDays} dias) com base nos últimos ${lookback} dias de vendas. A confiança considera os dias com venda registrada.`,
      };
    },
  },
  slots: {
    renderCriticalLotsPanel: (evaluation) => (
      <BundleSuggestionCard evaluation={evaluation} />
    ),
  },
};
