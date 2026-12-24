import { Brand } from "@/app/components/atoms/Brand";
import { RouteIllustration } from "@/app/components/atoms/RouteIllustration";
import { LoginForm } from "@/app/components/organisms/LoginForm";

export const metadata = { title: "Masuk | WizzMaps" };

export default function LoginPage() {
  return (
    <main className="flex flex-1 items-center justify-center px-4 py-2">
      <div className="grid w-full max-w-md overflow-hidden rounded-2xl border border-line bg-white md:max-w-4xl md:grid-cols-2">
        <div className="login-map relative aspect-[2.3] border-b border-line md:aspect-auto md:border-r md:border-b-0">
          <RouteIllustration />
        </div>
        <div className="p-5 sm:p-8 lg:p-12">
          <Brand />
          <h1 className="page-heading mt-4 md:mt-8">Masuk ke akun</h1>
          <p className="mb-4 mt-1.5 text-sm leading-5 text-secondary">
            Akses foto lokasi dan riwayat kunjungan.
          </p>
          <LoginForm />
        </div>
      </div>
    </main>
  );
}
