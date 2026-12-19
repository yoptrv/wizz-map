"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Icon } from "@/app/components/atoms/Icon";
import { Button } from "@/app/components/atoms/Button";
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
    <div className="text-right">
      <Button variant="quiet" className="" onClick={logout} disabled={pending}>
        <Icon name="logout" className="size-[18px]" />
        {pending ? "Keluar…" : "Keluar"}
      </Button>
      {error && (
        <p role="alert" className="text-xs text-red-800">
          {error}
        </p>
      )}
    </div>
  );
}
