"use client";

import {
  formatStoreHours,
  isStore24h,
  toTimeInputValue,
  type OrderlyInstanceConfig,
} from "@orderly/core";
import { SanitaryQuarantineCard } from "@/components/SanitaryQuarantineCard";

/** Parâmetros espelhados do backend (`instance-pharmacy`). */
const COMPOUNDING_FEE_PER_FORMULA = 12; // app.pharma.pricing.compounding-fee-per-item
const THERMAL_SHIPPING_SURCHARGE = 8; // app.pharma.pricing.thermal-shipping-surcharge
const PRODUCTION_LOSS_FACTOR = 0.05; // app.pharma.sales.production-loss-factor
const TREATMENT_MARGIN_DAYS = 30; // app.pharma.stock.treatment-margin-days
const SANITARY_CAPACITY_RATIO = 0.8; // app.pharma.capacity.sanitary-safety-margin
const MOVING_AVERAGE_DAYS = 30;
const DELIVERY_CITY = "Natal";

const PHARMA_STOCK_CATEGORIES = [
  "Princípios Ativos",
  "Cápsulas",
  "Embalagens",
  "Excipientes",
  "Veículos",
] as const;

const PHARMA_STOCK_UNITS = ["GRAMA", "MILILITRO", "UNIDADE"] as const;

const EFFECTIVE_WINDOWS = [
  {
    period: "00:00 – 07:59",
    status: "PAUSADA",
    tone: "warning",
    reason: "Fora do turno do Farmacêutico RT (08:00–20:00)",
  },
  {
    period: "08:00 – 11:59",
    status: "ABERTA*",
    tone: "success",
    reason: "Dentro do turno do Farmacêutico RT",
  },
  {
    period: "12:00 – 12:59",
    status: "PAUSADA",
    tone: "warning",
    reason: "Janela obrigatória de sanitização do laboratório",
  },
  {
    period: "13:00 – 19:59",
    status: "ABERTA*",
    tone: "success",
    reason: "Dentro do turno do Farmacêutico RT",
  },
  {
    period: "20:00 – 23:59",
    status: "PAUSADA",
    tone: "warning",
    reason: "Fora do turno do Farmacêutico RT (08:00–20:00)",
  },
] as const;

/** Arredondamento HALF_UP em 2 casas, como o backend. */
function round2(value: number) {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

const brl = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL",
});

export const pharmaConfig: OrderlyInstanceConfig = {
  instanceId: "pharma",
  apiBaseUrl: process.env.NEXT_PUBLIC_API_URL ?? "",
  labels: {
    brandName: "Orderly Pharma",
    brandSubtitle: "Farmácia de Manipulação",
    productSingular: "Fórmula",
    productPlural: "Fórmulas Manipuladas",
    recipeTitle: "Ficha de Manipulação",
    stockItemSingular: "Insumo",
    stockItemPlural: "Insumos Farmacêuticos",
    productionStageLabel: "Em manipulação",
    productionStageSubtitle: "Laboratório manipulando",
    productionAreaName: "Laboratório de manipulação",
    catalogHeroTitle:
      "Fórmulas manipuladas com rastreabilidade de ponta a ponta.",
    catalogHeroSubtitle:
      "Manipulação sob supervisão do Farmacêutico Responsável Técnico, lotes com validade controlada e entrega com transporte térmico em Natal.",
    catalogSearchPlaceholder: "Buscar fórmula ou princípio ativo...",
    itemObservationLabel: "Alguma observação para o laboratório?",
    itemObservationPlaceholder: "Ex: Cápsulas vegetais, sem corante...",
    checkoutObservationPlaceholder:
      "Ex: Número da receita, horário preferido para entrega...",
    orderDeliveredMessage: "Siga a posologia indicada. Cuide-se bem!",
    emailPlaceholder: "voce@email.com",
    stockLocationPlaceholder: "Ex.: Estoque Farmacêutico Principal",
    stockItemNamePlaceholder: "Ex.: Melatonina USP",
    productNamePlaceholder: "Ex.: Melatonina 3 mg (60 cápsulas)",
    ordersBoardDescription:
      "Fila do laboratório de manipulação e expedição térmica. Atualiza automaticamente a cada 10 segundos.",
    inventoryDescription: `Controle saldos de insumos farmacêuticos e lotes por validade (FEFO). Só lotes com validade acima de ${TREATMENT_MARGIN_DAYS} dias são dispensados, sempre de um único lote.`,
    demandPanelTitle: "Previsão de manipulação por fórmula",
    demandPanelDescription: `Média móvel contínua dos últimos ${MOVING_AVERAGE_DAYS} dias de vendas.`,
    demandEmptyMessage: `Sem demanda prevista. Ainda não há vendas nos últimos ${MOVING_AVERAGE_DAYS} dias.`,
    purchaseListDescription:
      "Insumos farmacêuticos para repor antes da próxima manipulação (já considerando a margem de perda).",
    storefrontLinkLabel: "Ver vitrine do cliente",
    maxOrdersLabel: "Capacidade do laboratório (pedidos em manipulação)",
    maxOrdersHelp:
      "Capacidade nominal. Com a pausa automática ativa, aplica-se margem de segurança sanitária de 80% sobre este limite.",
    automaticPauseHelp:
      "Pausa novos pedidos ao atingir 80% da capacidade acima. As pausas sanitárias (fora do turno do RT 08:00–20:00 e sanitização 12:00–13:00) ocorrem mesmo com esta opção desligada, exceto quando há override manual ABERTA.",
    automaticModeDescription:
      "Mesmo com a loja em modo 24h (00:00–00:00), o cálculo automático pausa o atendimento fora do turno do Farmacêutico RT (08:00–20:00), na sanitização (12:00–13:00) e, se ativa, ao atingir 80% da capacidade.",
    deliveryFeeNote: `Inclui transporte térmico controlado (+ ${brl.format(THERMAL_SHIPPING_SURCHARGE)}). Entregas restritas a ${DELIVERY_CITY}.`,
    storePausedMessage:
      "Mesmo com a loja em modo 24h, novos pedidos só entram no turno do Farmacêutico RT (08:00–20:00), fora da sanitização (12:00–13:00) e abaixo de 80% da capacidade. Consulte a vitrine e volte entre 08:00–12:00 ou 13:00–20:00.",
    productionLossNotice: `Consumo operacional com margem técnica de perda de +${PRODUCTION_LOSS_FACTOR * 100}% por insumo, arredondada para cima: Math.ceil(base × 1,05) (ex.: 10 g na ficha → 11 g debitados do lote único).`,
    orderStatusText: {
      PENDENTE: {
        label: "Pedido recebido",
        description:
          "Aguardando conferência farmacêutica. Você ainda pode cancelar nesta etapa.",
      },
      EM_PREPARO: {
        label: "Em manipulação",
        description:
          "Sua fórmula está sendo manipulada no laboratório sob supervisão do RT.",
      },
      EM_ROTA: {
        label: "Em transporte térmico",
        description:
          "Fórmula a caminho em transporte com temperatura controlada. Confirme o recebimento quando chegar!",
      },
      ENTREGUE: {
        label: "Entregue",
        description: "Fórmula entregue com sucesso!",
      },
    },
  },
  policies: {
    stockCategories: PHARMA_STOCK_CATEGORIES,
    stockUnits: PHARMA_STOCK_UNITS,
    defaultStockName: "Estoque Farmacêutico Principal",
    // No cabeçalho: a loja opera em base 24h (00:00 == 00:00), sem exibir
    // "00:00–00:00"; mostra as janelas efetivas do RT e sanitização (ou o
    // override manual quando ativo).
    formatStoreHeaderHours: (store) => {
      if (store.manualStatus === "ABERTA") return "Abertura manual";
      if (store.manualStatus === "PAUSADA") return "Pausa manual";
      if (store.manualStatus === "FECHADA") return "Fechada manualmente";
      if (isStore24h(store.openingTime, store.closingTime)) {
        return "RT 08h–20h · Sanitização 12h–13h";
      }
      return `${formatStoreHours(store.openingTime, store.closingTime)} · RT 08h–20h (pausa 12h–13h)`;
    },
    formatStoreScheduleSummary: (store) => {
      if (isStore24h(store.openingTime, store.closingTime)) {
        return "Loja 24h · Janelas efetivas: 08:00–12:00 e 13:00–20:00";
      }
      return `${formatStoreHours(store.openingTime, store.closingTime)} · RT 08h–20h (pausa 12h–13h)`;
    },
    describeStoreUnavailable: (store) => {
      if (store.status === "PAUSADA") {
        if (store.manualStatus === "PAUSADA") {
          return {
            title: "Atendimento pausado manualmente",
            detail:
              "O laboratório pausou temporariamente novos pedidos. Você pode consultar as fórmulas da vitrine e voltar em instantes.",
          };
        }
        return {
          title: "Laboratório em pausa sanitária ou operacional",
          detail:
            "Mesmo em modo 24h, novos pedidos só entram durante o turno do Farmacêutico RT (08:00–20:00), fora da sanitização obrigatória (12:00–13:00) e abaixo de 80% da capacidade de manipulação. Você pode navegar pela vitrine e fazer seu pedido entre 08:00–12:00 ou 13:00–20:00.",
        };
      }
      if (
        store.manualStatus === "FECHADA" ||
        isStore24h(store.openingTime, store.closingTime)
      ) {
        return {
          title: "Farmácia fechada no momento",
          detail:
            "O recebimento de pedidos foi encerrado manualmente pela administração. Você ainda pode consultar as fórmulas da vitrine.",
        };
      }
      return {
        title: "Fora do horário de expediente",
        detail: `Você pode consultar as fórmulas da vitrine. Nosso expediente abre às ${toTimeInputValue(store.openingTime)} (manipulação das 08:00 às 12:00 e das 13:00 às 20:00 sob supervisão do RT).`,
      };
    },
    // Após iniciar a manipulação o pedido não pode mais ser cancelado.
    canCancelSale: (status) => status === "PENDENTE",
    cancelBlockedNotice: (status) => {
      if (status === "EM_PREPARO") {
        return "Fórmulas em manipulação não podem ser canceladas: o preparo já foi iniciado no laboratório.";
      }
      if (status === "EM_ROTA") {
        return "O pedido já saiu em transporte térmico e não pode mais ser cancelado.";
      }
      return null;
    },
    // Validade obrigatória na ENTRADA (400 "Missing lot expiry" se ausente).
    usesPerishableExpiry: true,
    classifyLot: (days) => {
      if (days === null) {
        return {
          tone: "critical",
          label: "Bloqueado para dispensação (sem validade)",
        };
      }
      if (days < 0) {
        return {
          tone: "expired",
          label: "Vencido — Quarentena / Descarte",
        };
      }
      if (days <= TREATMENT_MARGIN_DAYS) {
        return {
          tone: "critical",
          label: `Bloqueado para dispensação (margem < ${TREATMENT_MARGIN_DAYS} dias)`,
        };
      }
      return { tone: "ok", label: "Elegível para manipulação" };
    },
    movementNotice: (type) => {
      if (type === "ENTRADA") {
        return `Validade obrigatória. Lotes que vencem em até ${TREATMENT_MARGIN_DAYS} dias ficam bloqueados para dispensação.`;
      }
      return `Alocação por lote único (FEFO): a quantidade deve caber inteira em um único lote com validade superior a hoje + ${TREATMENT_MARGIN_DAYS} dias. Lotes nunca são misturados.`;
    },
    validateAddress: ({ city }) => {
      if (city.trim().toLowerCase() !== DELIVERY_CITY.toLowerCase()) {
        return `Realizamos entregas apenas na cidade de ${DELIVERY_CITY}.`;
      }
      return null;
    },
    addressRestrictionNotice: (
      <div className="bg-info/10 text-foreground mb-1 rounded-md p-3 text-sm">
        <strong>Entregas restritas à cidade de {DELIVERY_CITY}.</strong> Todas
        as fórmulas seguem em transporte térmico controlado (+{" "}
        {brl.format(THERMAL_SHIPPING_SURCHARGE)} já incluso no frete).
      </div>
    ),
    // Taxa técnica por fórmula distinta (items.length), não pela soma das quantidades.
    orderCharges: ({ lineCount }) =>
      lineCount > 0
        ? [
            {
              id: "compounding",
              label: `Taxa técnica de manipulação (${lineCount} × ${brl.format(COMPOUNDING_FEE_PER_FORMULA)})`,
              amount: round2(COMPOUNDING_FEE_PER_FORMULA * lineCount),
            },
          ]
        : [],
    effectiveCapacity: (maxOrders) => {
      const value = Math.max(
        1,
        Math.floor(maxOrders * SANITARY_CAPACITY_RATIO),
      );
      const maxOpen = value - 1;
      const detail =
        maxOpen > 0
          ? `permanece Aberta até ${maxOpen} em andamento e entra em Pausada ao atingir ${value}`
          : "entra em Pausada ao atingir 1 pedido em andamento";
      return {
        value,
        label: `Capacidade efetiva com margem sanitária de 80%: ${value} ${value === 1 ? "pedido" : "pedidos"} (${detail}).`,
      };
    },
    storeOperatingNotice: (
      <div className="border-info/30 bg-info/5 flex flex-col gap-2.5 rounded-xl border p-3.5 text-xs">
        <div>
          <p className="text-foreground text-sm font-semibold">
            Regras sanitárias e janelas efetivas (PharmaCapacityPolicy)
          </p>
          <p className="text-muted-foreground mt-0.5">
            Mesmo com a loja em modo 24h (
            <span className="tabular">00:00–00:00</span>
            ), as pausas sanitárias abaixo entram em vigor automaticamente
            (inclusive com a pausa automática desligada), exceto quando há
            override manual <strong className="text-foreground">ABERTA</strong>:
          </p>
        </div>

        <div className="border-border bg-card overflow-x-auto rounded-lg border">
          <table className="w-full border-collapse text-left text-xs">
            <thead>
              <tr className="border-border text-muted-foreground border-b">
                <th className="px-2.5 py-1.5 font-semibold">Período</th>
                <th className="px-2.5 py-1.5 font-semibold">Status auto</th>
                <th className="px-2.5 py-1.5 font-semibold">Motivo</th>
              </tr>
            </thead>
            <tbody className="divide-border divide-y">
              {EFFECTIVE_WINDOWS.map((row) => (
                <tr key={row.period}>
                  <td className="text-foreground tabular px-2.5 py-1.5 font-medium whitespace-nowrap">
                    {row.period}
                  </td>
                  <td className="px-2.5 py-1.5 whitespace-nowrap">
                    <span
                      className={`inline-flex rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                        row.tone === "success"
                          ? "bg-success/15 text-success"
                          : "bg-warning/15 text-warning"
                      }`}
                    >
                      {row.status}
                    </span>
                  </td>
                  <td className="text-muted-foreground px-2.5 py-1.5">
                    {row.reason}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <p className="text-muted-foreground text-[11px]">
          *Sujeito à pausa automática por capacidade (80% de{" "}
          <span className="font-medium">maxOrdersInProgress</span>) quando a
          pausa automática de segurança está ativa.
        </p>
      </div>
    ),
    insightsHeadline: (insights) => {
      if (insights.assumptions.forecastMethod !== "CONTINUOUS_MOVING_AVERAGE") {
        return null;
      }
      const lookback =
        insights.assumptions.historyLookbackDays || MOVING_AVERAGE_DAYS;
      return {
        title: `Média Móvel Contínua (${lookback} dias)`,
        note: `Previsão diária = total vendido nos últimos ${lookback} dias ÷ ${lookback}. Confiança alta (≥ 20 dias com venda), média (7–19 dias) e baixa (< 7 dias).`,
      };
    },
    demandSampleLabel: (row) => {
      if (row.method !== "CONTINUOUS_MOVING_AVERAGE") return null;
      return `${row.sampleSize} ${row.sampleSize === 1 ? "dia" : "dias"} com venda nos últimos ${MOVING_AVERAGE_DAYS} dias`;
    },
  },
  slots: {
    renderAddressExtras: () => (
      <p className="text-muted-foreground mt-2 text-xs">
        Entregas restritas a <strong className="text-foreground">Natal</strong>,
        com transporte térmico controlado (+{" "}
        {brl.format(THERMAL_SHIPPING_SURCHARGE)} incluso no frete).
      </p>
    ),
    renderCriticalLotsPanel: (evaluation) => (
      <SanitaryQuarantineCard evaluation={evaluation} />
    ),
  },
};
