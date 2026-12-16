"use client";

import {
  formatStoreHours,
  isStore24h,
  type OrderlyInstanceConfig,
} from "@orderly/core";
import { BundleSuggestionCard } from "@/components/BundleSuggestionCard";

/** Parâmetros espelhados do backend (`PcBuilderPricingStrategy` e `PcBuilderCapacityPolicy`). */
const ASSEMBLY_FEE_PER_MACHINE = 250;
const INSURANCE_RATE = 0.015;
const HOURS_PER_MACHINE = 4; // app.pcbuilder.capacity.hours-per-machine
const SHIFT_HOURS_PER_BENCH = 8; // app.pcbuilder.capacity.shift-hours-per-bench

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
      "Cada bancada disponibiliza 8h por turno (capacidade cheia 24h quando abertura = fechamento; metade nas últimas 2h se houver horário fixo de fechamento). Cada pedido em andamento consome 4h.",
    automaticPauseHelp:
      "Quando ativa, pausa novos pedidos ao atingir 100% da capacidade em horas-homem das bancadas até a liberação da fila.",
    automaticModeDescription:
      "Em modo 24h (00:00–00:00), a loja recebe pedidos continuamente sem janelas fixas de pausa e só entra em Pausada se a pausa automática estiver ativa e a fila atingir 100% das horas de bancada.",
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
    formatStoreHeaderHours: (store) => {
      if (store.manualStatus === "PAUSADA") return "Pausa manual";
      if (store.manualStatus === "FECHADA") return "Fechada manualmente";
      if (isStore24h(store.openingTime, store.closingTime)) {
        return "Pedidos 24h";
      }
      return formatStoreHours(store.openingTime, store.closingTime);
    },
    formatStoreScheduleSummary: (store) => {
      if (isStore24h(store.openingTime, store.closingTime)) {
        return "Modo 24 horas (recebimento contínuo)";
      }
      return `${formatStoreHours(store.openingTime, store.closingTime)} (50% de capacidade nas 2h finais)`;
    },
    describeStoreUnavailable: (store) => {
      if (store.status === "PAUSADA") {
        if (store.manualStatus === "PAUSADA") {
          return {
            title: "Recebimento de pedidos pausado manualmente",
            detail:
              "O laboratório de montagem pausou temporariamente novos pedidos. Você pode navegar pelos setups e voltar em instantes.",
          };
        }
        return {
          title: "Bancadas ESD em capacidade máxima",
          detail:
            "Recebemos pedidos 24h, mas 100% das horas de bancada estão ocupadas pelas montagens em andamento (4h por máquina). Assim que a fila liberar, novos pedidos voltam automaticamente.",
        };
      }
      return null;
    },
    effectiveCapacity: (benches, context) => {
      const fullHours = Math.max(1, benches * SHIFT_HOURS_PER_BENCH);
      const pauseAtOrders = Math.max(
        1,
        Math.ceil(fullHours / HOURS_PER_MACHINE),
      );
      const maxOpenOrders = pauseAtOrders - 1;
      const cutoffSuffix =
        context && !context.is24hMode
          ? `; nas últimas 2h antes do fechamento cai para ${Math.max(1, benches * (SHIFT_HOURS_PER_BENCH / 2))}h (pausa ao atingir ${Math.max(1, Math.ceil(Math.max(1, benches * (SHIFT_HOURS_PER_BENCH / 2)) / HOURS_PER_MACHINE))} pedidos)`
          : "";
      return {
        value: fullHours,
        label: `Capacidade efetiva: ${fullHours}h de bancada (${HOURS_PER_MACHINE}h/pedido) — comporta até ${maxOpenOrders} simultâneos e pausa ao atingir ${pauseAtOrders} pedidos${cutoffSuffix}.`,
      };
    },
    storeOperatingNotice: (
      <div className="border-info/30 bg-info/5 rounded-xl border p-3.5 text-xs">
        <p className="text-foreground mb-1 text-sm font-semibold">
          Recebimento de pedidos 24h (PcBuilderCapacityPolicy)
        </p>
        <p className="text-muted-foreground leading-relaxed">
          Em modo 24h (<span className="tabular">00:00–00:00</span>), a loja
          recebe pedidos a qualquer hora, sem janelas fixas de pausa. Quando a
          pausa automática por capacidade está ativa, cada pedido em andamento
          consome <strong className="text-foreground">4h de bancada</strong> e
          cada bancada disponibiliza{" "}
          <strong className="text-foreground">8h de capacidade</strong> (com
          redução pela metade nas últimas 2h antes do fechamento caso um horário
          fixo seja definido). Ao atingir 100% da capacidade das bancadas, novos
          pedidos são pausados automaticamente até a liberação da fila.
        </p>
      </div>
    ),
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
