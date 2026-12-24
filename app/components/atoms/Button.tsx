import type { ButtonHTMLAttributes } from "react";

const variants = {
  primary: "bg-brand px-4 text-base text-white hover:bg-brand-dark active:bg-brand-dark",
  secondary: "bg-tint px-3 text-sm text-brand hover:text-brand-dark active:bg-[#BAE6FD]",
  quiet: "border border-line bg-white px-3 text-sm text-secondary hover:border-control active:bg-canvas",
  subtle: "px-2 text-sm text-brand hover:bg-tint active:bg-tint",
  danger: "border border-[#FECACA] bg-white px-3 text-sm text-danger hover:bg-danger-soft active:bg-danger-soft",
};

export function buttonClass(variant: keyof typeof variants = "primary") {
  return `inline-flex min-h-12 min-w-0 items-center justify-center gap-2 rounded-xl py-2 text-center font-semibold transition-colors duration-150 disabled:cursor-not-allowed disabled:border-line disabled:bg-canvas disabled:text-muted ${variants[variant]}`;
}

type Props = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: keyof typeof variants;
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
