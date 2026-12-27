/** Whole number above zero from a typed value, or '' so the field can be empty. Drops minus signs and decimals. */
export function toPositiveInt(value: string): number | '' {
  const n = parseInt(value.replace(/^-/, ''), 10);
  return n > 0 ? n : '';
}

export function isEmail(value: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value.trim());
}
