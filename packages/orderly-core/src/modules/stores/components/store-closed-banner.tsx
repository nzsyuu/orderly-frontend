"use client";

import { Clock, PauseCircle } from "lucide-react";
import { useOrderlyConfig } from "../../../provider/OrderlyContext";
import type { Store } from "../types/store";
import { isStore24h, toTimeInputValue } from "../lib/time";

/** Avisa que a loja não está aceitando pedidos. Só renderiza quando `status !== "ABERTA"`. */
export function StoreClosedBanner({ store }: { store: Store | undefined }) {
  const { policies, labels } = useOrderlyConfig();
  if (!store || store.status === "ABERTA") return null;

  const paused = store.status === "PAUSADA";
  const Icon = paused ? PauseCircle : Clock;
  const opening = toTimeInputValue(store.openingTime);
  const custom = policies.describeStoreUnavailable?.(store) ?? null;

  const title =
    custom?.title ??
    (paused ? "Novos pedidos pausados por enquanto" : "Estamos fechados agora");

  const detail =
    custom?.detail ??
    (paused
      ? (labels.storePausedMessage ??
        "A operação está com muitos pedidos em andamento. Você pode navegar pela vitrine e voltar daqui a pouco.")
      : store.manualStatus || isStore24h(store.openingTime, store.closingTime)
        ? "Você pode olhar o catálogo, mas só dá para pedir quando a loja reabrir."
        : `Você pode olhar o cardápio. Abrimos às ${opening}.`);

  return (
    <div
      role="status"
      className="border-warning/40 bg-warning/15 text-warning-foreground border-b"
    >
      <div className="mx-auto flex max-w-6xl items-start gap-3 px-4 py-3 sm:px-6">
        <Icon className="mt-0.5 h-5 w-5 shrink-0" aria-hidden />
        <p className="text-sm">
          <span className="font-display font-bold">{title}.</span> {detail}
        </p>
      </div>
    </div>
  );
}
