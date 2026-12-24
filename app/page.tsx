import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getSession } from "@/app/lib/auth";
import { AppShell } from "@/app/components/templates/AppShell";
import { HomeAction } from "@/app/components/organisms/HomeAction";
import { LogoutButton } from "@/app/components/organisms/LogoutButton";
import { Spinner } from "@/app/components/atoms/Spinner";
import { UploadWorkspace } from "@/app/upload-workspace";
async function UploadPage() {
  const session = await getSession();
  if (!session) redirect("/login");
  return (
    <AppShell active="upload" role={session.role} actions={<LogoutButton />}>
      <UploadWorkspace homeAction={<HomeAction quick />} />
    </AppShell>
  );
}
export default function Home() {
  return (
    <Suspense
      fallback={
        <div className="p-6">
          <Spinner label="Membuka foto lokasi…" />
        </div>
      }
    >
      <UploadPage />
    </Suspense>
  );
}
