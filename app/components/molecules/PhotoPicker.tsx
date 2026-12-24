import { useId } from "react";
import { Icon } from "@/app/components/atoms/Icon";
import { buttonClass } from "@/app/components/atoms/Button";
import { RouteIllustration } from "@/app/components/atoms/RouteIllustration";
export function PhotoPicker({
  onPick,
  remaining,
  disabled,
}: {
  onPick: (files: File[]) => void;
  remaining: number;
  disabled?: boolean;
}) {
  const id = useId();
  return (
    <div className="grid sm:grid-cols-[1fr_40%]">
      <div className="flex flex-col items-start gap-3 p-4 sm:p-6">
        <input
          id={id}
          type="file"
          className="peer sr-only"
          accept="image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp"
          multiple
          disabled={disabled || remaining === 0}
          aria-describedby={`${id}-help`}
          onChange={(event) => {
            onPick(Array.from(event.target.files ?? []));
            event.target.value = "";
          }}
        />
        <label
          htmlFor={id}
          className={`${buttonClass()} w-full cursor-pointer peer-focus-visible:outline peer-focus-visible:outline-[3px] peer-focus-visible:outline-offset-[3px] peer-focus-visible:outline-brand peer-disabled:cursor-not-allowed peer-disabled:border-line peer-disabled:bg-canvas peer-disabled:text-muted sm:w-auto sm:px-6`}
        >
          <Icon name="upload" />
          Pilih foto lokasi
        </label>
        <p id={`${id}-help`} className="text-sm leading-6 text-muted">
          JPEG, PNG, atau WebP · <strong className="font-semibold tabular-nums text-ink">{remaining} slot tersisa</strong>
          <br />
          Foto diproses satu per satu.
        </p>
      </div>
      <div className="relative hidden border-l border-line sm:block">
        <RouteIllustration />
      </div>
    </div>
  );
}
