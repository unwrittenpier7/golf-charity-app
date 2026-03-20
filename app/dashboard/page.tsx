import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import { AppShell } from "@/components/dashboard/AppShell";
import { UserDashboardClient } from "@/components/dashboard/UserDashboardClient";

export default function DashboardPage() {
  return (
    <ProtectedRoute allowedRoles={["user", "admin"]} redirectTo="/login">
      <AppShell
        title="Member dashboard"
        subtitle="A simple overview of subscription status, score history, draw outcomes, and charity preferences."
      >
        <UserDashboardClient />
      </AppShell>
    </ProtectedRoute>
  );
}
