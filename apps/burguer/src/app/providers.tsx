"use client";

import { OrderlyProvider } from "@orderly/core";
import { burgerConfig } from "@/config/burger.config";

export function Providers({ children }: { children: React.ReactNode }) {
  return <OrderlyProvider config={burgerConfig}>{children}</OrderlyProvider>;
}
