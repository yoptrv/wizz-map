import type { InputHTMLAttributes } from "react";
import { Input } from "@/app/components/atoms/Input";
import { Icon, type IconName } from "@/app/components/atoms/Icon";

type Props = InputHTMLAttributes<HTMLInputElement> & {
  id: string;
  label: string;
  icon?: IconName;
};

export function FormField({ label, icon, ...props }: Props) {
  return (
    <div className="min-w-0 space-y-2">
      <label htmlFor={props.id} className="block text-sm font-semibold">
        {label}
      </label>
      <div className="relative">
        {icon && (
          <Icon name={icon} className="pointer-events-none absolute top-3.5 left-3.5 size-5 text-muted" />
        )}
        <Input {...props} className={icon ? "pl-11" : props.className} />
      </div>
    </div>
  );
}
