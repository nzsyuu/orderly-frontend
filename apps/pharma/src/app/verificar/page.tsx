"use client";

import { Suspense } from "react";
import { AuthPage, VerifyForm } from "@orderly/core";

export default function VerificarPage() {
  return (
    <AuthPage>
      <Suspense
        fallback={
          <p className="text-muted-foreground text-sm">Carregando...</p>
        }
      >
        <VerifyForm />
      </Suspense>
    </AuthPage>
  );
}
