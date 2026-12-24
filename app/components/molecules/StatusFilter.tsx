import { useEffect, useId, useRef } from "react";

export function StatusFilter({
  options,
  value,
  onChange,
}: {
  options: readonly { value: string; label: string }[];
  value: string;
  onChange: (value: string) => void;
}) {
  const name = useId();
  const row = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!value && row.current) row.current.scrollLeft = 0;
  }, [value]);

  return (
    <div
      ref={row}
      role="radiogroup"
      aria-label="Filter status kunjungan"
      className="-mx-4 flex gap-2 overflow-x-auto px-4 sm:mx-0 sm:px-0 [&::-webkit-scrollbar]:hidden"
    >
      {options.map((option) => (
        <label key={option.value} className="relative flex min-h-12 shrink-0 cursor-pointer items-center">
          <input
            type="radio"
            name={name}
            className="peer sr-only"
            value={option.value}
            checked={option.value === value}
            onChange={() => onChange(option.value)}
          />
          <span className="flex h-9 items-center rounded-full border border-line bg-white px-3 text-sm font-semibold text-secondary transition-colors duration-150 hover:border-brand peer-checked:border-brand peer-checked:bg-brand peer-checked:text-white peer-focus-visible:outline peer-focus-visible:outline-offset-2 peer-focus-visible:outline-brand">
            {option.label}
          </span>
        </label>
      ))}
    </div>
  );
}
