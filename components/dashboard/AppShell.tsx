"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { authStore } from "@/lib/auth";
import { useAuth } from "@/lib/useAuth";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/utils";

export function AppShell({
  title,
  subtitle,
  children
}: {
  title: string;
  subtitle: string;
  children: React.ReactNode;
}) {
  const router = useRouter();
  const auth = useAuth();
  const navItems = [
    { href: "/dashboard", label: "Dashboard" },
    ...(auth.user?.role === "admin" ? [{ href: "/admin", label: "Admin" }] : [])
  ];

  return (
    <main className="min-h-screen px-4 py-5 sm:px-6">
      <div className="mx-auto max-w-6xl">
        <header className="panel mb-6 flex flex-col gap-5 p-5 sm:p-6 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <p className="text-sm uppercase tracking-[0.24em] text-ink/45">Fairway Fund</p>
            <h1 className="mt-2 font-display text-3xl font-bold tracking-tight">{title}</h1>
            <p className="mt-2 text-sm text-ink/62">{subtitle}</p>
          </div>
          <nav className="flex flex-wrap gap-2">
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "rounded-full border border-ink/10 px-4 py-2 text-sm font-medium text-ink/70 transition hover:bg-white"
                )}
              >
                {item.label}
              </Link>
            ))}
            <Button
              variant="ghost"
              onClick={() => {
                authStore.clearSession();
                router.push("/login");
              }}
            >
              Sign out
            </Button>
          </nav>
        </header>
        {children}
      </div>
    </main>
  );
}
