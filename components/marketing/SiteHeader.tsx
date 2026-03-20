import Link from "next/link";
import { Button } from "@/components/ui/Button";

export function SiteHeader() {
  return (
    <header className="mx-auto flex w-full max-w-6xl items-center justify-between px-4 py-5 sm:px-6">
      <Link href="/" className="font-display text-lg font-bold tracking-tight text-ink">
        Fairway Fund
      </Link>
      <nav className="hidden items-center gap-6 text-sm text-ink/65 md:flex">
        <a href="#how-it-works">How it works</a>
        <a href="#impact">Impact</a>
        <a href="#dashboards">Dashboards</a>
      </nav>
      <div className="flex items-center gap-3">
        <Link href="/login" className="hidden text-sm font-medium text-ink/70 sm:block">
          Sign in
        </Link>
        <Link href="/register">
          <Button variant="secondary">Join now</Button>
        </Link>
      </div>
    </header>
  );
}
