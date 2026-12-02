import axios from 'axios';

/*
 * Turns Axios errors into short, friendly messages. The backend always answers errors as
 *   { "status": false, "message": "...", "errors": [{ "field": "...", "message": "..." }] }
 * Raw error objects and stack traces are never shown to the user.
 */

export const isCanceled = (error) => axios.isCancel(error) || error?.code === 'ERR_CANCELED';

export const getStatus = (error) => error?.response?.status;

export function getErrorMessage(error, fallback = 'Something went wrong. Please try again.') {
  if (!error) return fallback;

  // No response at all: the API is down, unreachable or blocked by CORS.
  if (!error.response) {
    if (error.code === 'ECONNABORTED') return 'The server took too long to respond. Please try again.';
    return 'Cannot reach the server. Check your connection or make sure the API is running.';
  }

  const { status, data } = error.response;
  const message = typeof data?.message === 'string' && data.message.trim() ? data.message : null;

  if (status >= 500) return 'The server ran into a problem. Please try again later.';

  switch (status) {
    case 400:
      return message || 'Some of the information is not valid. Please check the form.';
    case 401:
      return message || 'Your session has expired. Please log in again.';
    case 403:
      return 'You do not have permission to access this employee.';
    case 404:
      return message || 'The requested item was not found.';
    case 409:
      return message || 'This record already exists.';
    case 413:
      return 'The uploaded file is too large.';
    case 429:
      return message || 'Too many requests. Please wait a few minutes and try again.';
    default:
      return message || fallback;
  }
}

/** Maps field-level validation errors from the API to { fieldName: message }. */
export function getFieldErrors(error) {
  const errors = error?.response?.data?.errors;
  if (!Array.isArray(errors)) return {};

  return errors.reduce((result, item) => {
    if (item && item.field && item.message && !result[item.field]) {
      result[item.field] = item.message;
    }
    return result;
  }, {});
}
