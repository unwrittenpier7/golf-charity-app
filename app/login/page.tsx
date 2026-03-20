import { AuthForm } from "@/components/auth/AuthForm";
import { AuthShell } from "@/components/auth/AuthShell";

export default function LoginPage() {
  return (
    <AuthShell
      title="Sign in"
      description="Access your account to manage subscriptions, review your last five scores, and check the latest draw outcomes."
    >
      <AuthForm mode="login" />
    </AuthShell>
  );
}
