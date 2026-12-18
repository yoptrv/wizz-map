"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Icon } from "@/app/components/atoms/Icon";
import { Button } from "@/app/components/atoms/Button";
export function LogoutButton() {
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const router = useRouter();
  async function logout() {
    setPending(true);
    setError("");
    try {
      const response = await fetch("/api/auth/logout", {
        method: "POST",
        signal: AbortSignal.timeout(10_000),
      });
      if (!response.ok && response.status !== 401) throw new Error();
      router.replace("/login");
      router.refresh();
    } catch {
      setError("Gagal keluar. Coba lagi.");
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
