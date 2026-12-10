"use client";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useEffect, useState, type ReactNode } from "react";
import { setApiBaseUrl } from "../shared/http/api-client";
import { ApiSessionSync } from "../shared/http/api-session-sync";
import {
  OrderlyContext,
  type OrderlyInstanceConfig,
} from "./OrderlyContext";

export interface OrderlyProviderProps {
  config: OrderlyInstanceConfig;
  children: ReactNode;
}

export function OrderlyProvider({ config, children }: OrderlyProviderProps) {
  setApiBaseUrl(config.apiBaseUrl);

  useEffect(() => {
    setApiBaseUrl(config.apiBaseUrl);
  }, [config.apiBaseUrl]);

  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 30_000,
            retry: 1,
            refetchOnWindowFocus: false,
          },
        },
      }),
  );

  return (
    <OrderlyContext.Provider value={config}>
      <QueryClientProvider client={queryClient}>
        <ApiSessionSync />
        {children}
      </QueryClientProvider>
    </OrderlyContext.Provider>
  );
}
