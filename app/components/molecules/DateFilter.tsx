import { useId } from "react";
import { Input } from "@/app/components/atoms/Input";
export function DateFilter({
  value,
  onChange,
  label = "Tanggal disimpan",
}: {
  value: string;
  onChange: (value: string) => void;
  label?: string;
}) {
  const id = useId();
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
