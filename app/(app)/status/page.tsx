import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getSession } from "@/app/lib/auth";
import { getAppMetrics } from "@/app/lib/app-metrics";
import { AppShell } from "@/app/components/templates/AppShell";
import { StatusTemplate } from "@/app/components/templates/StatusTemplate";
import { DevStatusPanel } from "@/app/components/organisms/DevStatusPanel";
import { LogoutButton } from "@/app/components/organisms/LogoutButton";
import { Spinner } from "@/app/components/atoms/Spinner";
import { version } from "@/package.json";
export const metadata = { title: "Status sistem | WizzMaps" };
async function StatusPage() {
  const session = await getSession();
  if (!session) redirect("/login");
  if (session.role !== "dev") redirect("/");
  const hashPattern = /^[a-f0-9]{32}:[a-f0-9]{128}$/i;
  const readiness = {
    SESSION_SECRET: (process.env.SESSION_SECRET?.length ?? 0) >= 32,
    SURVEYOR_USERNAME: Boolean(process.env.SURVEYOR_USERNAME?.trim()),
    SURVEYOR_PASSWORD_HASH: hashPattern.test(
      process.env.SURVEYOR_PASSWORD_HASH ?? "",
    ),
    DEV_USERNAME: Boolean(process.env.DEV_USERNAME?.trim()),
    DEV_PASSWORD_HASH: hashPattern.test(process.env.DEV_PASSWORD_HASH ?? ""),
    OCR_SPACE_API_KEY: Boolean(process.env.OCR_SPACE_API_KEY?.trim()),
    NOMINATIM_USER_AGENT: Boolean(process.env.NOMINATIM_USER_AGENT?.trim()),
  };
  return (
    <AppShell active="status" role={session.role} actions={<LogoutButton />}>
      <StatusTemplate>
        <DevStatusPanel
          readiness={readiness}
          version={version}
          nodeVersion={process.version}
          metrics={getAppMetrics()}
        />
      </StatusTemplate>
    </AppShell>
  );
}
export default function Page() {
  return (
    <Suspense
      fallback={
        <div className="p-6">
          <Spinner label="Memuat status…" />
        </div>
      }
    >
      <StatusPage />
    </Suspense>
  );
}
