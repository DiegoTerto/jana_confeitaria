export function normalizeCustomerPhone(value: string): string | null {
  const trimmed = value.trim();
  if (!trimmed || trimmed.length > 40 || !/^[+\d\s().-]+$/.test(trimmed)) return null;
  let digits = trimmed.replace(/\D/g, "");
  if (digits.length === 10 || digits.length === 11) digits = `55${digits}`;
  return /^55[1-9]\d[2-9]\d{7,8}$/.test(digits) ? `+${digits}` : null;
}
