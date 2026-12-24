export function Spinner({ label = "Memproses" }: { label?: string }) {
  return (
    <span
      role="status"
      className="inline-flex items-center gap-2 text-sm text-secondary"
    >
      <span
        aria-hidden="true"
        className="h-4 w-4 animate-spin rounded-full border-2 border-line border-t-brand motion-reduce:animate-none"
      />
      {label}
    </span>
  );
}
