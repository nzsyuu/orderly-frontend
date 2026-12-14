"use client";

import {
  formatDate,
  Panel,
  type CriticalLotEvaluation,
} from "@orderly/core";

const MS_PER_DAY = 86_400_000;

function daysBetween(from: string | null, to: string) {
  if (!from) return null;
  const start = new Date(from).getTime();
  const end = new Date(to).getTime();
  if (Number.isNaN(start) || Number.isNaN(end)) return null;
  return Math.max(0, Math.floor((end - start) / MS_PER_DAY));
}

/**
 * Lotes retidos em estoque (Aging Stock). Hardware não tem validade:
 * `expiringLots` vem vazio e o alerta real está em `lotActions`.
 */
export function BundleSuggestionCard({
  evaluation,
}: {
  evaluation: CriticalLotEvaluation;
}) {
  const { lotActions, insights } = evaluation;

  // O payload de lote só traz o id do componente; os nomes vêm das outras listas.
  const names = new Map<number, string>();
  for (const row of insights.purchaseSuggestions) {
    names.set(row.stockItemId, row.name);
  }
  for (const row of insights.criticalStock) {
    names.set(row.stockItemId, row.name);
  }

  const agingLots = [...lotActions].sort((a, b) => {
    const ta = a.receivedAt ? new Date(a.receivedAt).getTime() : Infinity;
    const tb = b.receivedAt ? new Date(b.receivedAt).getTime() : Infinity;
    return ta - tb || b.quantityInLot - a.quantityInLot || a.lotId - b.lotId;
  });

  return (
    <Panel
      title="Aging stock e kits de upgrade"
      description={`Peças paradas há mais de ${insights.expiryWindowDays} dias e máquinas do catálogo que as utilizam.`}
    >
      {agingLots.length === 0 ? (
        <p className="text-muted-foreground text-sm">
          Nenhum lote retido além de {insights.expiryWindowDays} dias. O capital
          em peças está girando.
        </p>
      ) : (
        <ul className="flex flex-col gap-2.5">
          {agingLots.map((lot) => {
            const stored = daysBetween(lot.receivedAt, insights.targetDate);
            const componentName =
              names.get(lot.stockItemId) ?? `Componente #${lot.stockItemId}`;
            return (
              <li
                key={`${lot.lotId}-${lot.stockItemId}`}
                className="bg-muted/60 border-warning/20 rounded-xl border p-3 text-sm"
              >
                <div className="flex items-baseline justify-between gap-3">
                  <p className="text-foreground min-w-0 truncate font-medium">
                    {componentName}{" "}
                    <span className="text-muted-foreground text-xs font-normal">
                      · lote #{lot.lotId}
                    </span>
                  </p>
                  <span className="bg-warning/15 text-warning tabular shrink-0 rounded-full px-2.5 py-0.5 text-xs font-semibold">
                    {stored !== null ? `${stored}d em estoque` : "Em estoque"}
                  </span>
                </div>
                <p className="text-muted-foreground mt-1 text-xs">
                  {lot.reason || "Lote retido em estoque"} ·{" "}
                  {lot.quantityInLot} un
                  {lot.receivedAt
                    ? ` · entrada em ${formatDate(lot.receivedAt)}`
                    : ""}
                  {lot.expiresAt
                    ? ` · validade ${formatDate(lot.expiresAt)}`
                    : ""}
                </p>
                <p className="text-muted-foreground mt-1.5 text-xs">
                  Kit / upgrade sugerido:{" "}
                  <strong className="text-foreground font-semibold">
                    {lot.suggestedProducts
                      .map((product) => product.productName)
                      .join(", ") || "Sem máquina do catálogo usando esta peça"}
                  </strong>
                </p>
              </li>
            );
          })}
        </ul>
      )}
    </Panel>
  );
}
