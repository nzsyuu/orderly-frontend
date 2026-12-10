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

export function ExpiryPromoCard({
  evaluation,
}: {
  evaluation: CriticalLotEvaluation;
}) {
  const { expiringLots, promotionSuggestions } = evaluation;

  return (
    <Panel
      title="Validade e giro rápido"
      description="Lotes próximos do vencimento e pratos sugeridos para promoção."
    >
      {expiringLots.length === 0 && promotionSuggestions.length === 0 ? (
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

          {promotionSuggestions.length > 0 ? (
            <div className="border-border border-t pt-3">
              <p className="text-foreground mb-2 text-xs font-semibold">
                Sugestão para girar antes do vencimento
              </p>
              <ul className="flex flex-col gap-2.5">
                {promotionSuggestions.map((row) => (
                  <li
                    key={`${row.lotId}-${row.stockItemId}`}
                    className="bg-muted/60 rounded-xl p-3 text-sm"
                  >
                    <p className="text-foreground font-medium">
                      Lote #{row.lotId} vence em {formatDate(row.expiresAt)} (
                      {row.quantityInLot} em saldo)
                    </p>
                    <p className="text-muted-foreground mt-0.5 text-xs">
                      Promover:{" "}
                      <strong className="text-foreground font-semibold">
                        {row.suggestedProducts
                          .map((product) => product.productName)
                          .join(", ") || "Sem pratos sugeridos"}
                      </strong>
                    </p>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
        </div>
      )}
    </Panel>
  );
}
