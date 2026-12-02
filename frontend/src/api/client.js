import axios from 'axios';
import { API_BASE_URL } from '../config';
import { getToken } from '../auth/session';

/**
 * Shared Axios instance used for every API call.
 * baseURL comes from VITE_API_BASE_URL (see src/config.js).
 */
const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 20000,
  headers: { Accept: 'application/json' },
});

// Requests to these endpoints answer 401 for wrong credentials; that is not an expired session.
const AUTH_ENDPOINTS = ['/user/login', '/user/signup'];

let handleUnauthorized = null;

/** The AuthProvider registers what happens when the API rejects the session (401). */
export function setUnauthorizedHandler(handler) {
  handleUnauthorized = handler;
}

// Attach the JWT to every request: Authorization: Bearer <token>
api.interceptors.request.use((config) => {
  const token = getToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// A 401 from a protected endpoint means the token is missing, invalid or expired:
// clear the session and send the user back to the login page.
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    const url = error.config?.url || '';
    const isAuthEndpoint = AUTH_ENDPOINTS.some((path) => url.startsWith(path));

    if (status === 401 && !isAuthEndpoint && handleUnauthorized) {
      handleUnauthorized(error.response.data?.message);
    }
    return Promise.reject(error);
  }
);

export default api;
