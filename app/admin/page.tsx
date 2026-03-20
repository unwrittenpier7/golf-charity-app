import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import { AdminDashboardClient } from "@/components/dashboard/AdminDashboardClient";
import { AppShell } from "@/components/dashboard/AppShell";

export default function AdminDashboardPage() {
  return (
    <ProtectedRoute allowedRoles={["admin"]} redirectTo="/dashboard">
      <AppShell
        title="Admin dashboard"
        subtitle="Operational visibility for subscriptions, draw execution, rollover state, and charity distribution."
      >
        <AdminDashboardClient />
      </AppShell>
    </ProtectedRoute>
  );
}
