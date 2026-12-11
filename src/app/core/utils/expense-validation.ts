export function isValidExpenseAmount(amount: number | null): boolean {
  return amount !== null && Number.isFinite(amount) && amount > 0
    && amount <= 9999999999.99
    && Math.abs(amount - Math.round(amount * 100) / 100) < 1e-9;
}

export function isValidExpenseDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const [year, month, day] = value.split('-').map(Number);
  const date = new Date(year, month - 1, day);
  if (date.getFullYear() !== year || date.getMonth() !== month - 1
    || date.getDate() !== day) return false;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return date <= today;
}
