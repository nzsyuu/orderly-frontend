"use client";

import { ShieldAlert } from "lucide-react";
import {
  formatDate,
  Panel,
  type CriticalLotEvaluation,
  type LotAction,
} from "@orderly/core";

const SANITARY_QUARANTINE = "SANITARY_QUARANTINE";
const MS_PER_DAY = 86_400_000;

function daysUntil(expiresAt: string | null, targetDate: string) {
  if (!expiresAt) return null;
  const end = new Date(expiresAt).getTime();
  const start = new Date(targetDate).getTime();
  if (Number.isNaN(end) || Number.isNaN(start)) return null;
  return Math.round((end - start) / MS_PER_DAY);
}

function expiryTag(days: number | null) {
  if (days === null) return "Sem validade";
  if (days < 0) return `Vencido há ${Math.abs(days)}d`;
  if (days === 0) return "Vence hoje";
  return `Vence em ${days}d`;
}

/**
 * Lotes críticos da farmácia (`SANITARY_QUARANTINE`).
 * Na farmácia é proibida a promoção/dispensação de lotes vencidos ou dentro da
 * margem crítica de 30 dias: ocultamos "Produtos sugeridos" (`suggestedProducts`
 * vem vazio) e destacamos o alerta de quarentena/descarte sanitário (`reason`).
 * Outros `actionType` (ex.: `EXPIRY_PROMOTION`, `AGING_STOCK_BUNDLE`) mantêm a
 * renderização condicional com `suggestedProducts`.
 */
export function SanitaryQuarantineCard({
  evaluation,
}: {
  evaluation: CriticalLotEvaluation;
}) {
  const { expiringLots, lotActions, insights } = evaluation;

  const names = new Map<number, string>();
  for (const lot of expiringLots) names.set(lot.stockItemId, lot.stockItemName);
  for (const row of insights.purchaseSuggestions) {
    names.set(row.stockItemId, row.name);
  }
  for (const row of insights.criticalStock) {
    names.set(row.stockItemId, row.name);
  }

  // Caso `lotActions` venha vazio mas `expiringLots` contenha lotes na janela
  // crítica, sintetizamos entradas de quarentena para não ocultar alertas.
  const effectiveActions: LotAction[] =
    lotActions.length > 0
      ? lotActions
      : expiringLots.map((lot) => ({
          actionType: SANITARY_QUARANTINE,
          reason:
            lot.daysUntilExpiry < 0
              ? "Alerta de quarentena e descarte sanitário: lote vencido (proibida dispensação ou promoção)"
              : `Alerta de quarentena e descarte sanitário: lote dentro da margem crítica de ${insights.expiryWindowDays} dias para vencimento (proibida dispensação ou promoção)`,
          stockItemId: lot.stockItemId,
          lotId: lot.lotId,
          expiresAt: lot.expiresAt,
          receivedAt: null,
          quantityInLot: lot.quantity,
          suggestedProducts: [],
        }));

  const sorted = [...effectiveActions].sort((a, b) => {
    const da = daysUntil(a.expiresAt, insights.targetDate) ?? Infinity;
    const db = daysUntil(b.expiresAt, insights.targetDate) ?? Infinity;
    return da - db || a.lotId - b.lotId;
  });

  return (
    <Panel
      title="Quarentena e descarte sanitário"
      description={`Lotes vencidos ou dentro da margem crítica de ${insights.expiryWindowDays} dias. Dispensação e promoção são proibidas.`}
    >
      {sorted.length === 0 ? (
        <p className="text-muted-foreground text-sm">
          Nenhum lote em quarentena. Todos os insumos estão fora da margem
          crítica de {insights.expiryWindowDays} dias.
        </p>
      ) : (
        <ul className="flex flex-col gap-2.5">
          {sorted.map((lot) => (
            <QuarantineRow
              key={`${lot.lotId}-${lot.stockItemId}`}
              lot={lot}
              name={names.get(lot.stockItemId) ?? `Insumo #${lot.stockItemId}`}
              days={daysUntil(lot.expiresAt, insights.targetDate)}
            />
          ))}
        </ul>
      )}
    </Panel>
  );
}

function QuarantineRow({
  lot,
  name,
  days,
}: {
  lot: LotAction;
  name: string;
  days: number | null;
}) {
  const quarantine = lot.actionType === SANITARY_QUARANTINE;
  const expired = days !== null && days < 0;

  return (
    <li
      className={`rounded-xl border p-3 text-sm ${
        quarantine
          ? "border-destructive/30 bg-destructive/5"
          : "bg-muted/60 border-transparent"
      }`}
    >
      <div className="flex items-baseline justify-between gap-3">
        <p className="text-foreground min-w-0 truncate font-medium">
          {name}{" "}
          <span className="text-muted-foreground text-xs font-normal">
            · lote #{lot.lotId}
          </span>
        </p>
        <span
          className={`tabular shrink-0 rounded-full px-2.5 py-0.5 text-xs font-semibold ${
            expired
              ? "bg-destructive/15 text-destructive"
              : "bg-warning/15 text-warning"
          }`}
        >
          {expiryTag(days)}
        </span>
      </div>

      {quarantine ? (
        <p className="text-destructive mt-2 flex items-start gap-1.5 text-xs font-semibold">
          <ShieldAlert className="mt-px size-3.5 shrink-0" aria-hidden />
          <span>
            {lot.reason ||
              "Alerta de quarentena e descarte sanitário (proibida dispensação ou promoção)"}
          </span>
        </p>
      ) : (
        <p className="text-muted-foreground mt-1 text-xs">{lot.reason}</p>
      )}

      <p className="text-muted-foreground mt-1 text-xs">
        {lot.quantityInLot} em saldo
        {lot.expiresAt ? ` · validade ${formatDate(lot.expiresAt)}` : ""}
        {lot.receivedAt ? ` · entrada em ${formatDate(lot.receivedAt)}` : ""}
      </p>

      {!quarantine && lot.suggestedProducts.length > 0 ? (
        <p className="text-muted-foreground mt-1.5 text-xs">
          Produtos sugeridos:{" "}
          <strong className="text-foreground font-semibold">
            {lot.suggestedProducts.map((p) => p.productName).join(", ")}
          </strong>
        </p>
      ) : null}
    </li>
  );
}
