export function formatRupees(value, { signed = false } = {}) {
  const num = Math.round(Number(value) || 0);
  const absFormatted = Math.abs(num).toLocaleString('en-IN');

  if (num < 0) {
    return `-₹${absFormatted}`;
  }
  if (signed && num > 0) {
    return `+₹${absFormatted}`;
  }
  return `₹${absFormatted}`;
}

export function formatDelta(value, suffix = '') {
  const num = Math.round(Number(value) || 0);
  if (num > 0) return `+${num}${suffix}`;
  return `${num}${suffix}`;
}
