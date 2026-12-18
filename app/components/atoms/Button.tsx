import type { ButtonHTMLAttributes } from "react";

export function buttonClass(
  variant: "primary" | "secondary" | "quiet" | "danger" = "primary",
) {
  const colors = {
    primary: "border-brand bg-brand text-white hover:border-brand-dark hover:bg-brand-dark active:bg-sky-950 text-base",
    secondary: "text-sm border-brand bg-tint text-brand-dark hover:bg-sky-100 active:bg-sky-200",
    quiet: "text-sm border-control bg-white text-ink hover:border-brand hover:bg-tint active:bg-sky-100",
    danger: "text-sm border-[#c17474] bg-white text-red-800 hover:bg-red-50 active:bg-red-100",
  };
  return `inline-flex min-h-12 min-w-0 items-center justify-center gap-2 rounded-lg border px-3 py-2 text-center font-semibold transition-colors duration-150 disabled:cursor-not-allowed disabled:border-line disabled:bg-canvas disabled:text-muted ${colors[variant]}`;
}

type Props = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "secondary" | "quiet" | "danger";
};
export function Button({
  variant,
  className = "w-full",
  type = "button",
  ...props
}: Props) {
  return (
    <button
      {...props}
      type={type}
      className={`${buttonClass(variant)} ${className}`}
    />
  );
}
