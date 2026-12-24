"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Icon } from "@/app/components/atoms/Icon";
import { requestAuth } from "@/app/lib/auth-client";
export function LogoutButton() {
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const router = useRouter();
  async function logout() {
    setPending(true);
    setError("");
    try {
      await requestAuth("logout");
      router.replace("/login");
      router.refresh();
    } catch (error) {
      setError(error instanceof Error ? error.message : "Gagal keluar. Coba lagi.");
    } finally {
      setPending(false);
    }
  }
  return (
    <div className="relative">
      <button
        type="button"
        aria-label={pending ? "Keluar…" : "Keluar"}
        title="Keluar"
        className="-mr-2 flex min-h-12 w-12 items-center justify-center rounded-full text-secondary hover:text-brand active:bg-tint disabled:text-muted"
        onClick={logout}
        disabled={pending}
      >
        <Icon name="logout" className="size-[22px]" />
      </button>
      {error && (
        <p role="alert" className="absolute right-0 top-full z-10 w-60 rounded-xl bg-danger-soft p-3 text-sm text-danger">
          {error}
        </p>
      )}
    </div>
  );
}
