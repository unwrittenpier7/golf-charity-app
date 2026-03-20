import { InputHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

type Props = InputHTMLAttributes<HTMLInputElement> & {
  label: string;
  hint?: string;
};

export function Input({ label, hint, className, ...props }: Props) {
  return (
    <label className="flex flex-col gap-2 text-sm text-ink/80">
      <span className="font-medium">{label}</span>
      <input
        className={cn(
          "rounded-2xl border border-ink/10 bg-white px-4 py-3 text-ink outline-none ring-0 transition placeholder:text-ink/35 focus:border-sea",
          className
        )}
        {...props}
      />
      {hint ? <span className="text-xs text-ink/45">{hint}</span> : null}
    </label>
  );
}
