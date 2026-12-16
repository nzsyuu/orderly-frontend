"use client";

import { useMemo, useState } from "react";
import { useStockLots } from "../hooks/use-stock-items";
import {
  statusOfLot,
  type LotExpiryStatus,
  type StockItem,
} from "../types/stock-item";
import { formatDate } from "../../../shared/lib/format";
import { useOrderlyConfig } from "../../../provider/OrderlyContext";
import { Skeleton } from "../../../shared/ui/skeleton";
import { Modal } from "../../../shared/ui/modal";

type StockItemLotsDialogProps = {
  item: StockItem | null;
  onClose: () => void;
};

const lotStatusConfig: Record<
  LotExpiryStatus,
  { label: string; className: string }
> = {
  expired: {
    label: "Vencido",
    className: "bg-destructive/15 text-destructive",
  },
  critical: {
    label: "Crítico",
    className: "bg-warning/15 text-warning",
  },
  ok: {
    label: "Ok",
    className: "bg-success/15 text-success",
  },
};

function daysInStock(receivedAt: string, now: number) {
  const received = new Date(receivedAt).getTime();
  if (Number.isNaN(received)) return 0;
  return Math.max(0, Math.floor((now - received) / 86_400_000));
}

function daysLabel(days: number | null) {
  if (days === null) return "Não perecível";
  if (days < 0) {
    const n = Math.abs(days);
    return n === 1 ? "venceu há 1 dia" : `venceu há ${n} dias`;
  }
  if (days === 0) return "vence hoje";
  if (days === 1) return "vence amanhã";
  return `${days} dias`;
}

export function StockItemLotsDialog({
  item,
  onClose,
}: StockItemLotsDialogProps) {
  const { policies } = useOrderlyConfig();
  const lotsQuery = useStockLots(item?.id ?? null);
  const [now] = useState(() => Date.now());
  const perishable = policies.usesPerishableExpiry;
  const agingThreshold = policies.lotAgingThresholdDays ?? 90;
  const rawLots = lotsQuery.data;
  const lots = useMemo(() => {
    const list = rawLots ?? [];
    if (perishable) return list;
    // FIFO: o lote recebido primeiro é o primeiro a ser consumido.
    return [...list].sort(
      (a, b) =>
        new Date(a.receivedAt).getTime() - new Date(b.receivedAt).getTime() ||
        a.lotId - b.lotId,
    );
  }, [rawLots, perishable]);
  const lotsTotal = lots.reduce((sum, lot) => sum + lot.quantity, 0);
  const quantityMismatch =
    item !== null && lots.length > 0 && lotsTotal !== item.currentQuantity;

  return (
    <Modal
      open={item !== null}
      title={item?.name ?? "Lotes"}
      subtitle={
        perishable
          ? "Validade dos lotes (vence primeiro no topo)"
          : "Lotes em estoque (FIFO: recebido primeiro, consumido primeiro)"
      }
      wide
      onClose={onClose}
    >
      {item ? (
        <div className="mt-4 flex flex-col gap-4">
          <p className="text-muted-foreground text-sm">
            Saldo total:{" "}
            <span className="text-foreground font-medium">
              {item.currentQuantity} {item.unit}
            </span>
            {quantityMismatch ? (
              <span className="text-warning mt-1 block text-xs">
                A soma dos lotes ({lotsTotal} {item.unit}) não bate com o saldo
                do item. Exibimos o total cadastrado mesmo assim.
              </span>
            ) : null}
          </p>

          {lotsQuery.isLoading ? (
            <div className="flex flex-col gap-2">
              <Skeleton className="h-8 w-full" />
              <Skeleton className="h-8 w-full" />
              <Skeleton className="h-8 w-full" />
            </div>
          ) : null}

          {lotsQuery.isError ? (
            <p className="text-destructive text-sm">
              Não foi possível carregar os lotes.
            </p>
          ) : null}

          {!lotsQuery.isLoading && !lotsQuery.isError && lots.length === 0 ? (
            <p className="text-muted-foreground text-sm">
              {perishable
                ? "Nenhum lote com validade registrado para este item."
                : "Nenhum lote registrado para este item."}
            </p>
          ) : null}

          {lots.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[420px] border-collapse text-sm">
                <thead>
                  <tr className="border-border text-muted-foreground border-b text-left text-xs tracking-wider uppercase">
                    <th className="py-2 pr-3 font-medium">
                      {perishable ? "Validade" : "Recebimento"}
                    </th>
                    <th className="py-2 pr-3 font-medium">Qtd.</th>
                    <th className="py-2 pr-3 font-medium">
                      {perishable ? "Dias" : "Em estoque"}
                    </th>
                    <th className="py-2 font-medium">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {lots.map((lot) => {
                    const stored = daysInStock(lot.receivedAt, now);
                    const aged = !perishable && stored > agingThreshold;
                    const customBadge =
                      perishable && policies.classifyLot
                        ? policies.classifyLot(lot.daysUntilExpiry)
                        : null;
                    const status = perishable
                      ? (customBadge?.tone ?? statusOfLot(lot.daysUntilExpiry))
                      : aged
                        ? "critical"
                        : "ok";
                    const cfg = customBadge
                      ? {
                          label: customBadge.label,
                          className:
                            lotStatusConfig[customBadge.tone].className,
                        }
                      : !perishable && aged
                        ? {
                            label: `Parado > ${agingThreshold}d`,
                            className: lotStatusConfig.critical.className,
                          }
                        : lotStatusConfig[status];
                    return (
                      <tr
                        key={lot.lotId}
                        className="border-border border-b last:border-0"
                      >
                        <td className="py-2.5 pr-3">
                          {perishable ? (
                            <>
                              {lot.expiresAt
                                ? formatDate(lot.expiresAt)
                                : "Sem validade"}
                              <span className="text-muted-foreground block text-xs">
                                recebido {formatDate(lot.receivedAt)}
                              </span>
                            </>
                          ) : (
                            <>
                              {formatDate(lot.receivedAt)}
                              <span className="text-muted-foreground block text-xs">
                                {lot.expiresAt
                                  ? `validade ${formatDate(lot.expiresAt)}`
                                  : "Não perecível"}
                              </span>
                            </>
                          )}
                        </td>
                        <td className="py-2.5 pr-3">
                          {lot.quantity} {item.unit}
                        </td>
                        <td className="py-2.5 pr-3">
                          {perishable
                            ? daysLabel(lot.daysUntilExpiry)
                            : `${stored} ${stored === 1 ? "dia" : "dias"}`}
                        </td>
                        <td className="py-2.5">
                          <span
                            className={`inline-flex rounded-sm px-2 py-0.5 text-xs font-medium ${cfg.className}`}
                          >
                            {cfg.label}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          ) : null}
        </div>
      ) : null}
    </Modal>
  );
}
