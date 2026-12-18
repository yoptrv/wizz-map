import type { ReactNode } from "react";
export function Badge({
  children,
  tone = "neutral",
}: {
  children: ReactNode;
  tone?: "neutral" | "success" | "warning" | "danger";
}) {
  const colors = {
    neutral: "bg-canvas text-muted",
    success: "bg-emerald-50 text-emerald-900",
    warning: "bg-amber-50 text-amber-900",
    danger: "bg-red-50 text-red-900",
  };
  return (
    <span
      className={`inline-flex w-fit items-center rounded-md px-2.5 py-1 text-[0.8125rem] font-semibold ${colors[tone]}`}
    >
      {children}
    </span>
  );
}
