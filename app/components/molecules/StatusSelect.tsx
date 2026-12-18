import { useId } from "react";
import { Select } from "@/app/components/atoms/Select";
export function StatusSelect({
  value,
  onChange,
  options,
  label = "Status kunjungan",
  disabled,
}: {
  value: string;
  onChange: (value: string) => void;
  options: readonly { value: string; label: string }[];
  label?: string;
  disabled?: boolean;
}) {
  const id = useId();
  return (
    <label htmlFor={id} className="block min-w-0 space-y-2 text-sm font-semibold">
      <span className="block">{label}</span>
      <Select
        id={id}
        value={value}
        disabled={disabled}
        onChange={(event) => onChange(event.target.value)}
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </Select>
    </label>
  );
}
