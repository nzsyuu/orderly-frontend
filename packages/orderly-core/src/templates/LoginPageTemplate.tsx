"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "../modules/auth/hooks/use-auth";
import { getHomeRouteByRole } from "../modules/auth/types/user";
import { AuthPage } from "../modules/auth/components/auth-page";
import { LoginForm } from "../modules/auth/components/login-form";

export function LoginPageTemplate() {
  const router = useRouter();
  const session = useSession();

  useEffect(() => {
    if (session.data) {
      router.replace(getHomeRouteByRole(session.data.role));
    }
  }, [session.data, router]);

  return (
    <AuthPage>
      <LoginForm />
    </AuthPage>
  );
}
