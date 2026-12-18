import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getSession } from "@/app/lib/auth";
import { AppShell } from "@/app/components/templates/AppShell";
import { LogoutButton } from "@/app/components/organisms/LogoutButton";
import { Spinner } from "@/app/components/atoms/Spinner";
import { LocationsWorkspace } from "@/app/(app)/locations/locations-workspace";
export const metadata = { title: "Kunjungan | WizzMaps" };
async function LocationsPage() {
  const session = await getSession();
  if (!session) redirect("/login");
  return (
    <AppShell active="locations" role={session.role} actions={<LogoutButton />}>
      <LocationsWorkspace />
    </AppShell>
  );
}
export default function Page() {
  return (
    <Suspense
      fallback={
        <div className="p-6">
          <Spinner label="Membuka kunjungan…" />
        </div>
      }
    >
      <LocationsPage />
    </Suspense>
  );
}
