import { Icon } from "@/app/components/atoms/Icon";
import type { ReactNode } from "react";
export function Alert({
  children,
  error = false,
}: {
  children: ReactNode;
  error?: boolean;
}) {
  return (
    <div
      role={error ? "alert" : "status"}
      className={`flex items-start gap-2.5 rounded-lg px-3 py-3 text-sm leading-6 ${error ? "bg-red-50 text-red-900" : "bg-tint text-brand-dark"}`}
    >
      <Icon name="info" className="mt-0.5 size-5" />
      <div className="min-w-0">{children}</div>
    </div>
  );
}
