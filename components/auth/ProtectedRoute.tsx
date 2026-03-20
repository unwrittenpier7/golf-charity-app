"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/useAuth";

export function ProtectedRoute({
  allowedRoles,
  redirectTo,
  children
}: {
  allowedRoles: Array<"user" | "admin">;
  redirectTo: string;
  children: React.ReactNode;
}) {
  const router = useRouter();
  const auth = useAuth();
  const currentRole = auth.user?.role ?? null;
  const isAllowed = currentRole ? allowedRoles.includes(currentRole) : false;

  useEffect(() => {
    if (auth.isLoading) {
      return;
    }

    if (!auth.isAuthenticated || !isAllowed) {
      router.replace(redirectTo);
    }
  }, [auth.isAuthenticated, auth.isLoading, isAllowed, redirectTo, router]);

  if (auth.isLoading) {
    return <div className="p-6 text-sm text-ink/60">Checking access...</div>;
  }

  if (!auth.isAuthenticated || !isAllowed) {
    return null;
  }

  return <>{children}</>;
}
