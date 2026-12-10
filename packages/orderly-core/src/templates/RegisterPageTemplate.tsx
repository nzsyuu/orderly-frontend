"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "../modules/auth/hooks/use-auth";
import { getHomeRouteByRole } from "../modules/auth/types/user";
import { AuthPage } from "../modules/auth/components/auth-page";
import { RegisterForm } from "../modules/auth/components/register-form";

export function RegisterPageTemplate() {
  const router = useRouter();
  const session = useSession();

  useEffect(() => {
    if (session.data) {
      router.replace(getHomeRouteByRole(session.data.role));
    }
  }, [session.data, router]);

  return (
    <AuthPage>
      <RegisterForm />
    </AuthPage>
  );
}
