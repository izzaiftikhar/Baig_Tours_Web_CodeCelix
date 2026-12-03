// Convert camelCase object keys to snake_case keys (values untouched).
// Keys that are already snake_case (or single-word) are left unchanged.
const snakeKey = (key) =>
  key
    .replace(/([a-z0-9])([A-Z])/g, '$1_$2')
    .replace(/([A-Z]+)([A-Z][a-z])/g, '$1_$2')
    .toLowerCase();

function toSnakeCase(row) {
  if (Array.isArray(row)) return row.map(toSnakeCase);
  if (row === null || typeof row !== 'object' || row instanceof Date) return row;
  const out = {};
  for (const [key, value] of Object.entries(row)) {
    out[snakeKey(key)] = toSnakeCase(value);
  }
  return out;
}

module.exports = toSnakeCase;
