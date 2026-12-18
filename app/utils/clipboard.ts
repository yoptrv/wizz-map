export async function copyToClipboard(text: string): Promise<void> {
  if (!navigator.clipboard?.writeText)
    throw new Error(
      "Penyalinan tidak tersedia. Buka link lalu salin dari browser.",
    );
  try {
    await navigator.clipboard.writeText(text);
  } catch {
    throw new Error(
      "Link belum tersalin. Izinkan akses clipboard atau salin dari browser.",
    );
  }
}
