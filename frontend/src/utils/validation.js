/*
 * Client-side validation. These rules mirror the backend validators so users get instant
 * feedback, but the backend stays the source of truth and its errors are shown as well.
 */
import { ALLOWED_PICTURE_TYPES, MAX_PICTURE_SIZE_BYTES } from '../config';

export const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
export const USERNAME_REGEX = /^[a-z0-9_.-]+$/i;
export const PERSON_NAME_REGEX = /^[\p{L}\p{M}' .-]+$/u;

export const PASSWORD_RULES = [
  { test: (value) => value.length >= 8, label: 'At least 8 characters' },
  { test: (value) => /[a-z]/.test(value), label: 'One lowercase letter' },
  { test: (value) => /[A-Z]/.test(value), label: 'One uppercase letter' },
  { test: (value) => /\d/.test(value), label: 'One number' },
  { test: (value) => /[^A-Za-z0-9]/.test(value), label: 'One special character' },
];

const MIN_JOINING_DATE = '1900-01-01';
const MAX_JOINING_DATE = '2100-12-31';
const MAX_SALARY = 1000000000;

const text = (value) => (typeof value === 'string' ? value.trim() : '');

export function validateEmail(value) {
  const email = text(value);
  if (!email) return 'Email is required';
  if (email.length > 254) return 'Email must not exceed 254 characters';
  if (!EMAIL_REGEX.test(email)) return 'Enter a valid email address';
  return '';
}

// ---------- Login / Signup ----------

export function validateLogin({ identifier, password }) {
  const errors = {};
  const id = text(identifier);
  if (!id) errors.identifier = 'Username or email is required';
  else if (id.includes('@') && !EMAIL_REGEX.test(id)) errors.identifier = 'Enter a valid email address';
  else if (!id.includes('@') && id.length > 30) errors.identifier = 'Username must not exceed 30 characters';

  if (!password) errors.password = 'Password is required';
  return errors;
}

export function validateUsername(value) {
  const username = text(value);
  if (!username) return 'Username is required';
  if (username.length < 3 || username.length > 30) return 'Username must be between 3 and 30 characters';
  if (!USERNAME_REGEX.test(username)) return 'Use only letters, numbers, underscores, dots and hyphens';
  return '';
}

export function validateNewPassword(value) {
  if (!value) return 'Password is required';
  const failed = PASSWORD_RULES.filter((rule) => !rule.test(value));
  if (failed.length > 0) return `Password needs: ${failed.map((rule) => rule.label.toLowerCase()).join(', ')}`;
  if (new TextEncoder().encode(value).length > 72) return 'Password is too long (max 72 bytes)';
  return '';
}

export function validateSignup({ username, email, password, confirmPassword }) {
  const errors = {};
  const usernameError = validateUsername(username);
  if (usernameError) errors.username = usernameError;
  const emailError = validateEmail(email);
  if (emailError) errors.email = emailError;
  const passwordError = validateNewPassword(password);
  if (passwordError) errors.password = passwordError;
  if (!confirmPassword) errors.confirmPassword = 'Please confirm your password';
  else if (confirmPassword !== password) errors.confirmPassword = 'Passwords do not match';
  return errors;
}

// ---------- Employee ----------

function validatePersonName(value, label) {
  const name = text(value);
  if (!name) return `${label} is required`;
  if (name.length > 50) return `${label} must not exceed 50 characters`;
  if (!PERSON_NAME_REGEX.test(name)) return `${label} may only contain letters, spaces, apostrophes, periods and hyphens`;
  return '';
}

function validateTextField(value, label) {
  const result = text(value);
  if (!result) return `${label} is required`;
  if (result.length < 2 || result.length > 100) return `${label} must be between 2 and 100 characters`;
  return '';
}

function validateSalary(value) {
  if (value === '' || value === null || value === undefined) return 'Salary is required';
  if (!/^\d+(\.\d{1,2})?$/.test(String(value).trim())) return 'Salary must be a positive number (max 2 decimals)';
  const amount = Number(value);
  if (!(amount > 0)) return 'Salary must be greater than 0';
  if (amount > MAX_SALARY) return 'Salary is too large';
  return '';
}

function validateJoiningDate(value) {
  if (!value) return 'Date of joining is required';
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value) || Number.isNaN(new Date(value).getTime())) return 'Enter a valid date';
  if (value < MIN_JOINING_DATE || value > MAX_JOINING_DATE) return 'Date must be between 1900-01-01 and 2100-12-31';
  return '';
}

const EMPLOYEE_VALIDATORS = {
  first_name: (value) => validatePersonName(value, 'First name'),
  last_name: (value) => validatePersonName(value, 'Last name'),
  email: validateEmail,
  position: (value) => validateTextField(value, 'Position'),
  department: (value) => validateTextField(value, 'Department'),
  salary: validateSalary,
  date_of_joining: validateJoiningDate,
};

export function validateEmployeeField(name, value) {
  const validator = EMPLOYEE_VALIDATORS[name];
  return validator ? validator(value) : '';
}

export function validateEmployee(values) {
  return Object.keys(EMPLOYEE_VALIDATORS).reduce((errors, name) => {
    const error = validateEmployeeField(name, values[name]);
    if (error) errors[name] = error;
    return errors;
  }, {});
}

/** Checks a chosen picture before it is uploaded. Returns an error message or ''. */
export function validatePicture(file) {
  if (!file) return '';
  if (!ALLOWED_PICTURE_TYPES.includes(file.type)) return 'Only JPEG, PNG or WebP images are allowed';
  if (file.size > MAX_PICTURE_SIZE_BYTES) {
    return `Image is too large (${(file.size / (1024 * 1024)).toFixed(1)} MB). Maximum size is 2 MB`;
  }
  return '';
}
