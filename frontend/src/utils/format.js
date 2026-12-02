// Dates of joining are stored as midnight UTC (e.g. 2024-03-15T00:00:00.000Z). Formatting them
// in UTC keeps the same calendar day in every time zone (Toronto would otherwise show the 14th).
const dateFormatter = new Intl.DateTimeFormat('en-CA', {
  year: 'numeric',
  month: 'short',
  day: 'numeric',
  timeZone: 'UTC',
});

const dateTimeFormatter = new Intl.DateTimeFormat('en-CA', {
  year: 'numeric',
  month: 'short',
  day: 'numeric',
  hour: 'numeric',
  minute: '2-digit',
});

const currencyFormatter = new Intl.NumberFormat('en-CA', {
  style: 'currency',
  currency: 'CAD',
  minimumFractionDigits: 0,
  maximumFractionDigits: 2,
});

const isValidDate = (date) => date instanceof Date && !Number.isNaN(date.getTime());

/** "Mar 15, 2024" */
export function formatDate(value) {
  const date = new Date(value);
  return value && isValidDate(date) ? dateFormatter.format(date) : '—';
}

/** "Mar 15, 2024, 2:05 p.m." in the user's local time zone (for created/updated times). */
export function formatDateTime(value) {
  const date = new Date(value);
  return value && isValidDate(date) ? dateTimeFormatter.format(date) : '—';
}

/** "$85,000" */
export function formatSalary(value) {
  const amount = Number(value);
  return value !== null && value !== undefined && Number.isFinite(amount) ? currencyFormatter.format(amount) : '—';
}

/** ISO date -> "YYYY-MM-DD" for <input type="date"> */
export function toDateInputValue(value) {
  if (!value) return '';
  return String(value).slice(0, 10);
}

export function fullName(employee) {
  return [employee?.first_name, employee?.last_name].filter(Boolean).join(' ');
}

export function initials(employee) {
  return [employee?.first_name, employee?.last_name]
    .filter(Boolean)
    .map((part) => part.trim().charAt(0).toUpperCase())
    .join('');
}
