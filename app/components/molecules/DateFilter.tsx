import { useId } from "react";
import { Icon } from "@/app/components/atoms/Icon";
import { Input } from "@/app/components/atoms/Input";
export function DateFilter({
  value,
  onChange,
  label = "Tanggal disimpan",
  compact = false,
}: {
  value: string;
  onChange: (value: string) => void;
  label?: string;
  compact?: boolean;
}) {
  const id = useId();
  if (compact) {
    return (
      <label htmlFor={id} className="flex min-h-12 min-w-0 flex-1 items-center justify-between gap-2 text-sm">
        <span className="flex shrink-0 items-center gap-1.5 font-medium text-secondary">
          <Icon name="calendar" className="size-[18px]" />
          {label}
        </span>
        <input
          id={id}
          type="date"
          className="min-h-12 w-32 min-w-0 cursor-pointer bg-canvas text-sm font-semibold tabular-nums text-brand"
          value={value}
          onChange={(event) => onChange(event.target.value)}
        />
      </label>
    );
  }

  return (
    <label htmlFor={id} className="block min-w-0 space-y-2 text-sm font-semibold">
      <span className="block">{label}</span>
      <Input
        id={id}
        type="date"
        value={value}
        onChange={(event) => onChange(event.target.value)}
      />
    </label>
  );
}
