"use client";

import {
  formatDate,
  Panel,
  statusOfLot,
  type CriticalLotEvaluation,
  type LotExpiryStatus,
} from "@orderly/core";

const lotStatusClass: Record<LotExpiryStatus, string> = {
  expired: "bg-destructive/12 text-destructive",
  critical: "bg-warning/15 text-warning",
  ok: "bg-success/12 text-success",
};

const actionTypeLabels: Record<string, string> = {
  EXPIRY_PROMOTION: "Promoção de giro",
};

export function ExpiryPromoCard({
  evaluation,
}: {
  evaluation: CriticalLotEvaluation;
}) {
  const { expiringLots, lotActions, insights } = evaluation;

  const stockNames = new Map<number, string>();
  for (const lot of expiringLots) {
    stockNames.set(lot.stockItemId, lot.stockItemName);
  }
  for (const row of insights.purchaseSuggestions) {
    stockNames.set(row.stockItemId, row.name);
  }
  for (const row of insights.criticalStock) {
    stockNames.set(row.stockItemId, row.name);
  }

  return (
    <Panel
      title="Validade e giro rápido"
      description="Lotes próximos do vencimento e pratos sugeridos para promoção."
    >
      {expiringLots.length === 0 && lotActions.length === 0 ? (
        <p className="text-muted-foreground text-sm">
          Nenhum lote na janela crítica de validade.
        </p>
      ) : (
        <div className="flex flex-col gap-4">
          {expiringLots.length > 0 ? (
            <ul className="divide-border divide-y">
              {expiringLots.map((lot) => {
                const status = statusOfLot(lot.daysUntilExpiry);
                return (
                  <li
                    key={lot.lotId}
                    className="flex items-baseline justify-between gap-3 py-2 text-sm first:pt-0 last:pb-0"
                  >
                    <span className="text-foreground min-w-0 truncate font-medium">
                      {lot.stockItemName}{" "}
                      <span className="text-muted-foreground text-xs font-normal">
                        · vence {formatDate(lot.expiresAt)}
                      </span>
                    </span>
                    <span
                      className={`tabular shrink-0 rounded-full px-2.5 py-0.5 text-xs font-semibold ${lotStatusClass[status]}`}
                    >
                      {lot.quantity} un · {lot.daysUntilExpiry}d
                    </span>
                  </li>
                );
              })}
            </ul>
          ) : null}

          {lotActions.length > 0 ? (
            <div className="border-border border-t pt-3">
              <p className="text-foreground mb-2 text-xs font-semibold">
                Ações sugeridas para lotes críticos
              </p>
              <ul className="flex flex-col gap-2.5">
                {lotActions.map((row) => {
                  const actionLabel =
                    actionTypeLabels[row.actionType] ?? row.actionType;
                  const itemName = stockNames.get(row.stockItemId);
                  return (
                    <li
                      key={`${row.lotId}-${row.stockItemId}`}
                      className="bg-muted/60 rounded-xl p-3 text-sm"
                    >
                      <div className="flex items-baseline justify-between gap-2">
                        <p className="text-foreground min-w-0 truncate font-medium">
                          {itemName ? `${itemName} · ` : ""}Lote #{row.lotId}
                        </p>
                        <span className="bg-warning/15 text-warning shrink-0 rounded-full px-2 py-0.5 text-[11px] font-semibold">
                          {actionLabel}
                        </span>
                      </div>
                      <p className="text-muted-foreground mt-0.5 text-xs">
                        {row.reason || "Lote próximo ao vencimento"}
                        {row.expiresAt
                          ? ` · vence em ${formatDate(row.expiresAt)}`
                          : ""}
                        {row.receivedAt
                          ? ` · recebido em ${formatDate(row.receivedAt)}`
                          : ""}{" "}
                        · {row.quantityInLot} em saldo
                      </p>
                      <p className="text-muted-foreground mt-1 text-xs">
                        Promover:{" "}
                        <strong className="text-foreground font-semibold">
                          {row.suggestedProducts
                            .map((product) => product.productName)
                            .join(", ") || "Sem pratos sugeridos"}
                        </strong>
                      </p>
                    </li>
                  );
                })}
              </ul>
            </div>
          ) : null}
        </div>
      )}
    </Panel>
  );
}
