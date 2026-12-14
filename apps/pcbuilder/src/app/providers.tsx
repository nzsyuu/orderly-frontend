"use client";

import { OrderlyProvider } from "@orderly/core";
import { pcBuilderConfig } from "@/config/pc.config";

export function Providers({ children }: { children: React.ReactNode }) {
  return <OrderlyProvider config={pcBuilderConfig}>{children}</OrderlyProvider>;
}
