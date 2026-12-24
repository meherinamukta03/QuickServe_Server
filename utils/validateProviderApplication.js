const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_PATTERN = /^[+]?[\d\s()-]{7,20}$/;

function readString(value) {
  return typeof value === 'string' ? value.trim() : '';
}

export function validateProviderApplication(body) {
  const fieldErrors = {};

  const fullName = readString(body.fullName);
  const email = readString(body.email).toLowerCase();
  const phone = readString(body.phone);
  const serviceCategory = readString(body.serviceCategory);
  const experienceRaw =
    typeof body.experience === 'number'
      ? String(body.experience)
      : readString(body.experience);
  const address = readString(body.address);
  const shortDescription = readString(body.shortDescription);

  if (!fullName) {
    fieldErrors.fullName = 'Full name is required.';
  } else if (fullName.length < 2 || fullName.length > 100) {
    fieldErrors.fullName = 'Full name must be between 2 and 100 characters.';
  }

  if (!email) {
    fieldErrors.email = 'Email is required.';
  } else if (!EMAIL_PATTERN.test(email) || email.length > 150) {
    fieldErrors.email = 'Please enter a valid email address.';
  }

  if (!phone) {
    fieldErrors.phone = 'Phone number is required.';
  } else if (
    !PHONE_PATTERN.test(phone) ||
    phone.replace(/\D/g, '').length < 7 ||
    phone.replace(/\D/g, '').length > 15
  ) {
    fieldErrors.phone = 'Please enter a valid phone number (7-15 digits).';
  }

  if (!serviceCategory) {
    fieldErrors.serviceCategory = 'Service category is required.';
  } else if (serviceCategory.length > 80) {
    fieldErrors.serviceCategory = 'Service category must be at most 80 characters.';
  }

  const experience = Number(experienceRaw);
  if (!experienceRaw) {
    fieldErrors.experience = 'Experience is required.';
  } else if (!Number.isInteger(experience) || experience < 0 || experience > 50) {
    fieldErrors.experience = 'Experience must be a whole number between 0 and 50 years.';
  }

  if (!address) {
    fieldErrors.address = 'Address is required.';
  } else if (address.length < 5 || address.length > 200) {
    fieldErrors.address = 'Address must be between 5 and 200 characters.';
  }

  if (!shortDescription) {
    fieldErrors.shortDescription = 'Short description is required.';
  } else if (shortDescription.length < 10 || shortDescription.length > 500) {
    fieldErrors.shortDescription = 'Short description must be between 10 and 500 characters.';
  }

  return {
    fieldErrors,
    errors: Object.values(fieldErrors),
    data: {
      fullName,
      email,
      phone,
      serviceCategory,
      experience,
      address,
      shortDescription,
    },
  };
}
