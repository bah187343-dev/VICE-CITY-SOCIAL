export interface ValidationResult {
  valid: boolean;
  errors: string[];
}

function result(errors: string[] = []): ValidationResult {
  return {
    valid: errors.length === 0,
    errors,
  };
}

export function validateUsername(username: string): ValidationResult {
  const value = username.trim();
  const errors: string[] = [];

  if (value.length < 3 || value.length > 30) {
    errors.push("Le nom doit contenir entre 3 et 30 caractères.");
  }

  if (!/^[a-zA-Z0-9_.]+$/.test(value)) {
    errors.push("Caractères autorisés : lettres, chiffres, points et underscores.");
  }

  return result(errors);
}

export function validateEmail(email: string): ValidationResult {
  const errors: string[] = [];

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
    errors.push("Adresse email invalide.");
  }

  return result(errors);
}

export function validatePassword(password: string): ValidationResult {
  const errors: string[] = [];

  if (password.length < 12) errors.push("12 caractères minimum.");
  if (!/[A-Z]/.test(password)) errors.push("Ajoutez une majuscule.");
  if (!/[a-z]/.test(password)) errors.push("Ajoutez une minuscule.");
  if (!/[0-9]/.test(password)) errors.push("Ajoutez un chiffre.");

  return result(errors);
}

export function validateBiography(biography: string): ValidationResult {
  const errors: string[] = [];

  if (biography.length > 500) {
    errors.push("500 caractères maximum.");
  }

  return result(errors);
}

export function validatePost(content: string): ValidationResult {
  const errors: string[] = [];

  if (!content.trim()) errors.push("La publication ne peut pas être vide.");
  if (content.length > 5000) errors.push("5000 caractères maximum.");

  return result(errors);
}

export function validateEvent(input: {
  title: string;
  startsAt: string;
  endsAt: string;
  ticketPrice: number;
}): ValidationResult {
  const errors: string[] = [];
  const start = Date.parse(input.startsAt);
  const end = Date.parse(input.endsAt);

  if (!input.title.trim()) errors.push("Le titre est obligatoire.");

  if (!Number.isFinite(start) || !Number.isFinite(end)) {
    errors.push("Les dates sont invalides.");
  } else if (end <= start) {
    errors.push("La fin doit être postérieure au début.");
  }

  if (!Number.isFinite(input.ticketPrice) || input.ticketPrice < 0) {
    errors.push("Le prix doit être positif ou nul.");
  }

  return result(errors);
}
