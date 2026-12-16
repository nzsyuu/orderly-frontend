"use client";

import { OrderlyProvider } from "@orderly/core";
import { pharmaConfig } from "@/config/pharma.config";

export function Providers({ children }: { children: React.ReactNode }) {
  return <OrderlyProvider config={pharmaConfig}>{children}</OrderlyProvider>;
}
