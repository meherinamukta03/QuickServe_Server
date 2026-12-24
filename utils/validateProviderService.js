const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_PATTERN = /^[+]?[\d\s()-]{7,20}$/;
const IMAGE_URL_PATTERN = /^(https?:\/\/\S+|\/[A-Za-z0-9._\/-]+)$/;

function readString(value) {
  return typeof value === 'string' ? value.trim() : '';
}

export function isValidEmail(value) {
  return EMAIL_PATTERN.test(value);
}

export function slugify(value) {
  return value
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60);
}

export function buildKeywords(name, category, description) {
  const words = `${name} ${category} ${description}`
    .toLowerCase()
    .match(/[a-z0-9]+/g) || [];

  return [...new Set(words.filter((word) => word.length > 2))].slice(0, 20);
}

export function validateProviderService(body) {
  const fieldErrors = {};
  const providerInput = body.provider && typeof body.provider === 'object' ? body.provider : {};

  const name = readString(body.name);
  const description = readString(body.description);
  const category = readString(body.category);
  const priceRaw = typeof body.price === 'number'
    ? String(body.price)
    : readString(body.price);
  const image = readString(body.image);
  const providerName = readString(providerInput.name);
  const providerEmail = readString(providerInput.email).toLowerCase();
  const providerPhone = readString(providerInput.phone);

  if (name.length < 2 || name.length > 100) {
    fieldErrors.name = 'Service name must be between 2 and 100 characters.';
  }

  if (description.length < 10 || description.length > 500) {
    fieldErrors.description = 'Description must be between 10 and 500 characters.';
  }

  if (category.length < 2 || category.length > 80) {
    fieldErrors.category = 'Please select a valid service category.';
  }

  const price = Number(priceRaw);
  if (!priceRaw || !Number.isFinite(price) || price < 0 || price > 1000000) {
    fieldErrors.price = 'Price must be a number between 0 and 1000000.';
  }

  if (!IMAGE_URL_PATTERN.test(image) || image.length > 500) {
    fieldErrors.image = 'Enter a valid image URL (https://...) or local path (/services/...).';
  }

  let available = true;
  if (body.available !== undefined && body.available !== '') {
    if (body.available === true || body.available === 'true') available = true;
    else if (body.available === false || body.available === 'false') available = false;
    else fieldErrors.available = 'Availability must be true or false.';
  }

  if (providerName.length < 2 || providerName.length > 100) {
    fieldErrors['provider.name'] = 'Provider name must be between 2 and 100 characters.';
  }

  if (!isValidEmail(providerEmail) || providerEmail.length > 150) {
    fieldErrors['provider.email'] = 'Enter a valid provider email address.';
  }

  if (
    providerPhone &&
    (!PHONE_PATTERN.test(providerPhone) ||
      providerPhone.replace(/\D/g, '').length < 7 ||
      providerPhone.replace(/\D/g, '').length > 15)
  ) {
    fieldErrors['provider.phone'] = 'Enter a valid provider phone number (7-15 digits).';
  }

  const rating = providerInput.rating === undefined || providerInput.rating === ''
    ? 0
    : Number(providerInput.rating);
  if (!Number.isFinite(rating) || rating < 0 || rating > 5) {
    fieldErrors['provider.rating'] = 'Rating must be between 0 and 5.';
  }

  const completedJobs = providerInput.completedJobs === undefined || providerInput.completedJobs === ''
    ? 0
    : Number(providerInput.completedJobs);
  if (!Number.isInteger(completedJobs) || completedJobs < 0) {
    fieldErrors['provider.completedJobs'] = 'Completed jobs must be a non-negative whole number.';
  }

  return {
    fieldErrors,
    errors: Object.values(fieldErrors),
    data: {
      name,
      description,
      category,
      price,
      image,
      available,
      provider: {
        name: providerName,
        email: providerEmail,
        ...(providerPhone ? { phone: providerPhone } : {}),
        rating,
        completedJobs,
      },
      keywords: buildKeywords(name, category, description),
    },
  };
}
