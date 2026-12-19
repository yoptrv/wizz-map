"use client";

import { useRef, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Icon } from "@/app/components/atoms/Icon";
import { Alert } from "@/app/components/atoms/Alert";
import { Button } from "@/app/components/atoms/Button";
import { FormField } from "@/app/components/molecules/FormField";
import { loginSchema } from "@/app/lib/schemas";
import { requestAuth } from "@/app/lib/auth-client";

export function LoginForm() {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const submitting = useRef(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting.current) return;
    const form = new FormData(event.currentTarget);
    const input = loginSchema.safeParse({ username: form.get("username"), password: form.get("password") });
    if (!input.success) {
      setError("Isi username dan kata sandi yang valid.");
      return;
    }
    submitting.current = true;
    setPending(true);
    setError("");
    try {
      await requestAuth("login", input.data);
      router.replace("/");
      router.refresh();
    } catch (error) {
      setError(error instanceof Error ? error.message : "Gagal masuk. Silakan coba lagi.");
    } finally {
      submitting.current = false;
      setPending(false);
    }
  }

  return (
    <form onSubmit={submit} className="space-y-5" aria-busy={pending}>
      <FormField
        id="username"
        name="username"
        label="Username"
        icon="user"
        placeholder="Masukkan username"
        autoComplete="username"
        autoCapitalize="none"
        spellCheck={false}
        required
        maxLength={100}
        disabled={pending}
      />
      <FormField
        id="password"
        name="password"
        label="Kata sandi"
        icon="lock"
        placeholder="Masukkan kata sandi"
        type="password"
        autoComplete="current-password"
        required
        maxLength={256}
        disabled={pending}
      />
      {error && <Alert error>{error}</Alert>}
      <Button type="submit" disabled={pending} className="mt-1 w-full">
        {pending ? "Sedang masuk…" : "Masuk"}
        {!pending && <Icon name="arrow" />}
      </Button>
    </form>
  );
}
