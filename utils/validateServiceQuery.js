const ALLOWED_SORTS = new Set([
  'name_asc',
  'price_asc',
  'price_desc',
  'newest',
  'relevant',
]);

export function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export function parseServiceQuery(query) {
  const errors = [];
  const q = typeof query.q === 'string' ? query.q.trim().slice(0, 100) : '';
  const category = typeof query.category === 'string' ? query.category.trim().slice(0, 80) : '';

  let minPrice;
  let maxPrice;
  let available;

  if (query.minPrice !== undefined && query.minPrice !== '') {
    minPrice = Number(query.minPrice);
    if (!Number.isFinite(minPrice) || minPrice < 0) {
      errors.push('minPrice must be a non-negative number.');
    }
  }

  if (query.maxPrice !== undefined && query.maxPrice !== '') {
    maxPrice = Number(query.maxPrice);
    if (!Number.isFinite(maxPrice) || maxPrice < 0) {
      errors.push('maxPrice must be a non-negative number.');
    }
  }

  if (minPrice !== undefined && maxPrice !== undefined && minPrice > maxPrice) {
    errors.push('minPrice cannot be greater than maxPrice.');
  }

  if (query.available !== undefined && query.available !== '') {
    if (query.available === 'true') available = true;
    else if (query.available === 'false') available = false;
    else errors.push('available must be "true" or "false".');
  }

  const sort = query.sort === undefined || query.sort === '' ? 'name_asc' : String(query.sort);
  if (!ALLOWED_SORTS.has(sort)) {
    errors.push('Invalid sort option.');
  }

  return {
    errors,
    query: { q, category, minPrice, maxPrice, available, sort },
  };
}
