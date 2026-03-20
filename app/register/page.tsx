import { AuthForm } from "@/components/auth/AuthForm";
import { AuthShell } from "@/components/auth/AuthShell";

export default function RegisterPage() {
  return (
    <AuthShell
      title="Create account"
      description="Join with a subscription-first experience that keeps charity contributions and draw participation transparent from the start."
    >
      <AuthForm mode="register" />
    </AuthShell>
  );
}
