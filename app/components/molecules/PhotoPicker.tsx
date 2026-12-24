import { useId } from "react";
import { Icon } from "@/app/components/atoms/Icon";
import { buttonClass } from "@/app/components/atoms/Button";
export function PhotoPicker({
  onPick,
  remaining,
  maxPhotos,
  disabled,
}: {
  onPick: (files: File[]) => void;
  remaining: number;
  maxPhotos: number;
  disabled?: boolean;
}) {
  const id = useId();
  return (
    <div className="flex flex-col items-center">
      <Icon name="camera" className="mb-3 size-10 text-brand" />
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
        className={`${buttonClass()} w-full cursor-pointer peer-focus-visible:outline peer-focus-visible:outline-[3px] peer-focus-visible:outline-offset-[3px] peer-focus-visible:outline-brand peer-disabled:cursor-not-allowed peer-disabled:bg-line peer-disabled:text-secondary`}
      >
        <Icon name="upload" />
        Pilih foto lokasi
      </label>
      <p id={`${id}-help`} className="mt-2.5 text-center text-xs leading-5 text-secondary sm:text-sm">
        JPEG/PNG/WebP · {remaining === maxPhotos ? `Maks ${maxPhotos} foto` : `${remaining} slot tersisa`} · Tidak disimpan
      </p>
    </div>
  );
}
