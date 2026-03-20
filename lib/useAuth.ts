"use client";

import { useEffect, useState } from "react";
import { authStore } from "@/lib/auth";

type AuthState = {
  isLoading: boolean;
  isAuthenticated: boolean;
  token: string | null;
  user: { id: string; role: "user" | "admin" } | null;
};

export function useAuth() {
  const [state, setState] = useState<AuthState>({
    isLoading: true,
    isAuthenticated: false,
    token: null,
    user: null
  });

  useEffect(() => {
    const token = authStore.getToken();
    const user = authStore.getUser();

    setState({
      isLoading: false,
      isAuthenticated: Boolean(token && user),
      token,
      user
    });
  }, []);

  return state;
}
