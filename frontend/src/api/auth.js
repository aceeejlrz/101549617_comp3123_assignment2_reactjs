import api from './client';

/**
 * POST /api/v1/user/login
 * The identifier is sent as `email` when it looks like an email address, otherwise as `username`.
 * Returns { jwt_token, expires_at, user, ... }.
 */
export async function loginUser({ identifier, password }) {
  const value = identifier.trim();
  const credentials = value.includes('@') ? { email: value, password } : { username: value, password };

  const { data } = await api.post('/user/login', credentials);
  return data;
}

/** POST /api/v1/user/signup  ->  201 { user_id, user } */
export async function signupUser({ username, email, password }) {
  const { data } = await api.post('/user/signup', {
    username: username.trim(),
    email: email.trim(),
    password,
  });
  return data;
}
