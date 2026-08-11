/**
 * Form validation, ported from AddHikeActivity.validateForm() on Android.
 *
 * Each function returns a plain { fieldName: message } map. An empty map means the
 * form is valid. Returning a map rather than a boolean is what lets the screen flag
 * EVERY failing field at once instead of stopping at the first one -- the user sees
 * the full list of problems in a single pass.
 *
 * These messages are shown inline underneath the field they belong to. They are never
 * shown in a toast or an alert (CLAUDE.md section 3).
 */

export const REQUIRED_MESSAGE = 'This field is required';
export const PARKING_MESSAGE = 'Please choose Yes or No';
export const LENGTH_MESSAGE = 'Enter a length greater than 0';

function isBlank(value) {
  return typeof value !== 'string' || value.trim().length === 0;
}

/**
 * Validates the hike form.
 *
 * Difficulty, terrain, duration, group size and description are deliberately absent:
 * a picker always holds a selection so it cannot be empty, and the description is
 * optional. Adding checks for them would only produce errors the user cannot trigger.
 */
export function validateHike(form) {
  const errors = {};

  if (isBlank(form.name)) {
    errors.name = REQUIRED_MESSAGE;
  }

  if (isBlank(form.location)) {
    errors.location = REQUIRED_MESSAGE;
  }

  // The date field cannot be typed into, so the only failure is "never opened the picker".
  if (!form.date) {
    errors.date = REQUIRED_MESSAGE;
  }

  // Strict null check: false is a valid answer here, only null means "not answered".
  if (form.parkingAvailable === null || form.parkingAvailable === undefined) {
    errors.parkingAvailable = PARKING_MESSAGE;
  }

  if (isBlank(form.lengthText)) {
    errors.lengthText = REQUIRED_MESSAGE;
  } else {
    const length = Number.parseFloat(form.lengthText);
    // Number.isFinite rejects NaN and Infinity, so "abc" and a lone "." both fail here
    // rather than reaching the database as a broken REAL value.
    if (!Number.isFinite(length) || length <= 0) {
      errors.lengthText = LENGTH_MESSAGE;
    }
  }

  return errors;
}

/**
 * Validates the observation form.
 *
 * Only the observation text can fail. The time always holds a value because it is
 * seeded with "now" and can only be changed through a picker, and category and
 * comments are optional.
 */
export function validateObservation(form) {
  const errors = {};

  if (isBlank(form.observation)) {
    errors.observation = REQUIRED_MESSAGE;
  }

  return errors;
}

/** True when a validation result contains no errors. */
export function isValid(errors) {
  return Object.keys(errors).length === 0;
}

/* ==========================================================================
   Account validation
   ==========================================================================
   Register, Edit Profile and Change Password all enforce the same rules. They live
   here as single-field functions so the three screens can share them instead of each
   carrying its own copy -- duplicated rules drift, and one screen ends up accepting a
   password another would reject. This is the shared ValidationUtils that TASKS.md asks
   for.
   ========================================================================== */

/** 3-20 characters, letters, digits and underscore only. Anchored so it must match whole. */
const USERNAME_PATTERN = /^[A-Za-z0-9_]{3,20}$/;

/**
 * A deliberately simple email shape: something, an @, something, a dot, something.
 *
 * It is not trying to be RFC 5322 -- a fully correct email regex is famously enormous
 * and still cannot tell you whether an address exists. Catching obvious typos is all a
 * form can usefully do, and the address is never sent anywhere in this app anyway.
 */
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const MIN_PASSWORD_LENGTH = 8;

/** Returns an error message, or null when the value is acceptable. */
export function checkUsername(username) {
  if (isBlank(username)) {
    return REQUIRED_MESSAGE;
  }
  if (!USERNAME_PATTERN.test(username.trim())) {
    return 'Use 3-20 letters, numbers or underscores';
  }
  return null;
}

export function checkEmail(email) {
  if (isBlank(email)) {
    return REQUIRED_MESSAGE;
  }
  if (!EMAIL_PATTERN.test(email.trim())) {
    return 'Enter a valid email address';
  }
  return null;
}

/**
 * At least 8 characters with a letter and a digit.
 *
 * The password is NOT trimmed the way other fields are: a leading or trailing space is
 * a legitimate part of a password, and silently stripping it would mean the password
 * that was registered is not the one the user typed.
 */
export function checkPassword(password) {
  if (typeof password !== 'string' || password.length === 0) {
    return REQUIRED_MESSAGE;
  }
  if (password.length < MIN_PASSWORD_LENGTH) {
    return `At least ${MIN_PASSWORD_LENGTH} characters`;
  }
  if (!/[A-Za-z]/.test(password) || !/[0-9]/.test(password)) {
    return 'Include at least one letter and one number';
  }
  return null;
}

export function checkConfirmPassword(password, confirmPassword) {
  if (typeof confirmPassword !== 'string' || confirmPassword.length === 0) {
    return REQUIRED_MESSAGE;
  }
  if (password !== confirmPassword) {
    return 'Passwords do not match';
  }
  return null;
}

/**
 * Validates the register form.
 *
 * `taken` carries the results of the database uniqueness checks, which the screen runs
 * and passes in. Keeping the query out of this module leaves validation as pure
 * functions of their input -- easy to reason about, and testable without a database.
 */
export function validateRegistration(form, taken = {}) {
  const errors = {};

  if (isBlank(form.fullName)) {
    errors.fullName = REQUIRED_MESSAGE;
  }

  errors.username = checkUsername(form.username) ?? (taken.username ? 'Username already taken' : null);
  errors.email = checkEmail(form.email) ?? (taken.email ? 'Email already registered' : null);
  errors.password = checkPassword(form.password);
  errors.confirmPassword = checkConfirmPassword(form.password, form.confirmPassword);

  return dropEmpty(errors);
}

/**
 * Validates the login form.
 *
 * Presence only. Whether the account exists, and whether the password is right, is the
 * database's answer -- and it comes back as one generic message so the form never
 * reveals which of the two was wrong.
 */
export function validateLogin(form) {
  const errors = {};

  if (isBlank(form.identifier)) {
    errors.identifier = REQUIRED_MESSAGE;
  }
  if (typeof form.password !== 'string' || form.password.length === 0) {
    errors.password = REQUIRED_MESSAGE;
  }

  return errors;
}

/** Validates the edit-profile form, reusing the register rules for the shared fields. */
export function validateProfile(form, taken = {}) {
  const errors = {};

  if (isBlank(form.fullName)) {
    errors.fullName = REQUIRED_MESSAGE;
  }

  errors.username = checkUsername(form.username) ?? (taken.username ? 'Username already taken' : null);
  errors.email = checkEmail(form.email) ?? (taken.email ? 'Email already registered' : null);

  return dropEmpty(errors);
}

/** Validates the change-password form. The old password is checked by the database. */
export function validatePasswordChange(form) {
  const errors = {};

  if (typeof form.oldPassword !== 'string' || form.oldPassword.length === 0) {
    errors.oldPassword = REQUIRED_MESSAGE;
  }

  errors.newPassword = checkPassword(form.newPassword);
  errors.confirmPassword = checkConfirmPassword(form.newPassword, form.confirmPassword);

  return dropEmpty(errors);
}

/**
 * Strips the null entries the check* functions return for a valid field.
 *
 * Without this, `errors.username = null` would still be a key, and isValid counts keys
 * -- so a perfectly good form would never be submittable.
 */
function dropEmpty(errors) {
  return Object.fromEntries(Object.entries(errors).filter(([, message]) => Boolean(message)));
}
