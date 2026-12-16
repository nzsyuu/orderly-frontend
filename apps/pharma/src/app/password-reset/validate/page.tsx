import { Suspense } from "react";
import { AuthPage, ResetPasswordForm } from "@orderly/core";

export default function PasswordResetValidatePage() {
  return (
    <AuthPage>
      <Suspense
        fallback={
          <p className="text-muted-foreground text-sm">Carregando...</p>
        }
      >
        <ResetPasswordForm />
      </Suspense>
    </AuthPage>
  );
}
