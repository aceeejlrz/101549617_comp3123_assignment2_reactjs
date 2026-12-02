import { useState } from 'react';
import { Link as RouterLink, useLocation, useNavigate } from 'react-router-dom';
import Alert from '@mui/material/Alert';
import Button from '@mui/material/Button';
import CircularProgress from '@mui/material/CircularProgress';
import Link from '@mui/material/Link';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import LockOutlined from '@mui/icons-material/LockOutlined';

import AuthCard from '../components/AuthCard';
import PasswordField from '../components/PasswordField';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { getErrorMessage, getStatus } from '../api/errors';
import { validateLogin } from '../utils/validation';
import useDocumentTitle from '../hooks/useDocumentTitle';

export default function LoginPage() {
  useDocumentTitle('Login');
  const { login, notice, clearNotice } = useAuth();
  const showToast = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  // Signup redirects here with the new username and a success message.
  const [values, setValues] = useState({ identifier: location.state?.username || '', password: '' });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const signupMessage = location.state?.signupMessage;

  const handleChange = (event) => {
    const { name, value } = event.target;
    setValues((current) => ({ ...current, [name]: value }));
    if (errors[name]) setErrors((current) => ({ ...current, [name]: undefined }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setServerError(null);
    clearNotice();

    const validationErrors = validateLogin(values);
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) return;

    setSubmitting(true);
    try {
      const user = await login(values.identifier, values.password);
      showToast(`Welcome back, ${user.username}!`);
      // Return to the page the user originally asked for, otherwise the employee list.
      const from = location.state?.from?.pathname;
      navigate(from && from !== '/login' ? from : '/employees', { replace: true });
    } catch (error) {
      const status = getStatus(error);
      setServerError({
        severity: status === 429 ? 'warning' : 'error',
        title: status === 429 ? 'Too many attempts' : status === 401 ? 'Login failed' : null,
        message: getErrorMessage(error),
      });
      setSubmitting(false);
    }
  };

  return (
    <AuthCard icon={<LockOutlined />} title="Welcome back" subtitle="Log in to manage your employees">
      <Stack component="form" noValidate onSubmit={handleSubmit} spacing={2.5}>
        {signupMessage && !serverError ? <Alert severity="success">{signupMessage}</Alert> : null}
        {notice && !serverError ? <Alert severity="info">{notice}</Alert> : null}
        {serverError ? (
          <Alert severity={serverError.severity} role="alert">
            {serverError.title ? <strong>{serverError.title}: </strong> : null}
            {serverError.message}
          </Alert>
        ) : null}

        <TextField
          name="identifier"
          label="Username or email"
          value={values.identifier}
          onChange={handleChange}
          error={Boolean(errors.identifier)}
          helperText={errors.identifier || ' '}
          autoComplete="username"
          required
          autoFocus
          disabled={submitting}
        />
        <PasswordField
          name="password"
          label="Password"
          value={values.password}
          onChange={handleChange}
          error={Boolean(errors.password)}
          helperText={errors.password || ' '}
          autoComplete="current-password"
          required
          disabled={submitting}
        />

        <Button
          type="submit"
          variant="contained"
          size="large"
          disabled={submitting}
          startIcon={submitting ? <CircularProgress size={18} color="inherit" /> : null}
        >
          {submitting ? 'Logging in…' : 'Log in'}
        </Button>

        <Typography align="center" color="text.secondary">
          Don&apos;t have an account?{' '}
          <Link component={RouterLink} to="/signup" sx={{ fontWeight: 600 }}>
            Sign up
          </Link>
        </Typography>
      </Stack>
    </AuthCard>
  );
}
