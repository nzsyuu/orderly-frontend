"use client";

import { useCallback } from "react";
import { useOrderlyConfig } from "../../../provider/OrderlyContext";
import { getStatusConfig, type OrderStatusConfig } from "../lib/order-status";

/** `getStatusConfig` com os textos de etapa definidos pela instância (labels.orderStatusText). */
export function useStatusConfig() {
  const { labels } = useOrderlyConfig();
  const overrides = labels.orderStatusText;
  return useCallback(
    (raw: string): OrderStatusConfig => {
      const base = getStatusConfig(raw);
      const override = overrides?.[raw];
      return override ? { ...base, ...override } : base;
    },
    [overrides],
  );
}
