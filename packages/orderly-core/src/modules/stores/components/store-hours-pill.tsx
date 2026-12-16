"use client";

import { useOrderlyConfig } from "../../../provider/OrderlyContext";
import { useStore } from "../hooks/use-stores";
import { formatStoreHours, isStore24h } from "../lib/time";
import type { StoreStatus } from "../types/store";

const dot: Record<StoreStatus, string> = {
  ABERTA: "bg-success",
  PAUSADA: "bg-warning",
  FECHADA: "bg-muted-foreground",
};

const label: Record<StoreStatus, string> = {
  ABERTA: "Aberta",
  PAUSADA: "Pausada",
  FECHADA: "Fechada",
};

/** Status atual e resumo de funcionamento da loja, exibido no cabeçalho. */
export function StoreHoursPill() {
  const { policies } = useOrderlyConfig();
  const { data: store } = useStore();

  if (!store) return null;

  const scheduleText =
    policies.formatStoreHeaderHours?.(store) ??
    (policies.alwaysOpen && isStore24h(store.openingTime, store.closingTime)
      ? "Pedidos 24h"
      : formatStoreHours(store.openingTime, store.closingTime));

  return (
    <p
      className="text-muted-foreground inline-flex items-center gap-2 text-xs"
      title={
        store.manualStatus
          ? `Status definido manualmente (${label[store.status]})`
          : undefined
      }
    >
      <span
        className={`h-2 w-2 rounded-full ${dot[store.status]}`}
        aria-hidden
      />
      <span className="text-foreground font-medium">{label[store.status]}</span>
      {scheduleText ? (
        <span className="hidden md:inline">{scheduleText}</span>
      ) : null}
    </p>
  );
}
