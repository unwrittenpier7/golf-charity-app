"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { authStore } from "@/lib/auth";
import { loginUser, registerUser } from "@/lib/api";

type Mode = "login" | "register";

export function AuthForm({ mode }: { mode: Mode }) {
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const router = useRouter();

  async function handleSubmit(formData: FormData) {
    setLoading(true);
    setMessage(null);

    try {
      if (mode === "login") {
        const response = await loginUser({
          email: String(formData.get("email") ?? ""),
          password: String(formData.get("password") ?? "")
        });
        authStore.setSession(response);
        router.push(response.user.role === "admin" ? "/admin" : "/dashboard");
        return;
      } else {
        const response = await registerUser({
          firstName: String(formData.get("firstName") ?? ""),
          lastName: String(formData.get("lastName") ?? ""),
          email: String(formData.get("email") ?? ""),
          password: String(formData.get("password") ?? "")
        });
        authStore.setSession(response);
        router.push("/dashboard");
        return;
      }
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form action={handleSubmit} className="space-y-4">
      {mode === "register" ? (
        <div className="grid gap-4 sm:grid-cols-2">
          <Input name="firstName" label="First name" placeholder="Avery" required />
          <Input name="lastName" label="Last name" placeholder="Jordan" required />
        </div>
      ) : null}
      <Input name="email" type="email" label="Email" placeholder="name@example.com" required />
      <Input
        name="password"
        type="password"
        label="Password"
        placeholder="At least 8 characters"
        required
      />
      <Button type="submit" fullWidth disabled={loading}>
        {loading ? "Submitting..." : mode === "login" ? "Sign in" : "Create account"}
      </Button>
      {message ? <p className="text-sm text-ink/60">{message}</p> : null}
      <p className="text-sm text-ink/58">
        {mode === "login" ? "Need an account? " : "Already registered? "}
        <Link href={mode === "login" ? "/register" : "/login"} className="font-semibold text-sea">
          {mode === "login" ? "Create one" : "Sign in"}
        </Link>
      </p>
    </form>
  );
}
