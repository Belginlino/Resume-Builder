// Normalizes Firestore Timestamps, ISO strings, and Date values for display.
export const toDate = (value) => {
  if (!value) return null;
  if (value instanceof Date) {
    return isNaN(value.getTime()) ? null : value;
  }

  if (typeof value === 'object') {
    if (typeof value.toDate === 'function') {
      const date = value.toDate();
      return isNaN(date.getTime()) ? null : date;
    }
    if (typeof value.seconds === 'number') {
      const date = new Date(value.seconds * 1000 + Math.round((value.nanoseconds || 0) / 1e6));
      return isNaN(date.getTime()) ? null : date;
    }
  }

  const date = new Date(value);
  return isNaN(date.getTime()) ? null : date;
};

export const formatDate = (value, fallback = '—') => {
  const date = toDate(value);
  return date ? date.toLocaleDateString() : fallback;
};
