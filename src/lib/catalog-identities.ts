// Stable IDs used by the official catalogue importer. Only existing live IDs are adopted.
export function officialProductId(referenceId: string): string | null {
  const match = /^official-([1-9]\d{0,11})$/.exec(referenceId);
  return match ? `9bf8c815-2026-4000-8000-${match[1].padStart(12, "0")}` : null;
}
