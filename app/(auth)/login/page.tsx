import { Brand } from "@/app/components/atoms/Brand";
import { RouteIllustration } from "@/app/components/atoms/RouteIllustration";
import { LoginForm } from "@/app/components/organisms/LoginForm";

export const metadata = { title: "Masuk | WizzMaps" };

export default function LoginPage() {
  return (
    <main className="flex min-h-viewport items-center justify-center px-4 py-6">
      <div className="grid w-full max-w-md overflow-hidden rounded-2xl border border-line bg-white md:max-w-4xl md:grid-cols-2">
        <div className="relative aspect-[2.15] border-b border-line md:aspect-auto md:border-r md:border-b-0">
          <RouteIllustration />
        </div>
        <div className="px-6 py-7 sm:p-10 lg:p-12">
          <Brand />
          <h1 className="page-heading mt-6 md:mt-10">Masuk ke akun</h1>
          <p className="mt-2 mb-6 text-sm leading-6 text-muted">
            Akses foto lokasi dan riwayat kunjungan.
          </p>
          <LoginForm />
        </div>
      </div>
    </main>
  );
}
