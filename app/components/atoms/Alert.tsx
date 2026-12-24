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
      className={`flex items-start gap-2.5 rounded-xl p-3 text-sm leading-5 ${error ? "bg-danger-soft text-danger" : "bg-tint text-brand"}`}
    >
      <Icon name="info" className="mt-0.5 size-5" />
      <div className="min-w-0">{children}</div>
    </div>
  );
}
