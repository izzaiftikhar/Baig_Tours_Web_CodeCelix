// Convert snake_case DB keys to camelCase JSON keys (values untouched).
function toCamelCase(row) {
  if (Array.isArray(row)) return row.map(toCamelCase);
  if (row === null || typeof row !== 'object' || row instanceof Date) return row;
  const out = {};
  for (const [key, value] of Object.entries(row)) {
    const camelKey = key.replace(/_([a-z0-9])/g, (_, c) => c.toUpperCase());
    out[camelKey] = value;
  }
  return out;
}

module.exports = toCamelCase;
