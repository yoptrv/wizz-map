import Image from "next/image";

export function Brand() {
  return (
    <span className="inline-flex items-center gap-2.5 text-[1.375rem] font-bold tracking-tight">
      <Image src="/assets/icon.webp" alt="" width={38} height={38} unoptimized />
      <span>Wizz<span className="text-brand">Maps</span></span>
    </span>
  );
}
