import { useState } from 'react';
import { Link as RouterLink, useNavigate } from 'react-router-dom';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import CircularProgress from '@mui/material/CircularProgress';
import Link from '@mui/material/Link';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import CheckCircle from '@mui/icons-material/CheckCircle';
import RadioButtonUnchecked from '@mui/icons-material/RadioButtonUnchecked';
import PersonAddAlt1Outlined from '@mui/icons-material/PersonAddAlt1Outlined';

import AuthCard from '../components/AuthCard';
import PasswordField from '../components/PasswordField';
import { signupUser } from '../api/auth';
import { getErrorMessage, getFieldErrors, getStatus } from '../api/errors';
import { PASSWORD_RULES, validateSignup } from '../utils/validation';
import useDocumentTitle from '../hooks/useDocumentTitle';

const EMPTY = { username: '', email: '', password: '', confirmPassword: '' };

export default function SignupPage() {
  useDocumentTitle('Sign up');
  const navigate = useNavigate();
  const [values, setValues] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setValues((current) => ({ ...current, [name]: value }));
    if (errors[name]) setErrors((current) => ({ ...current, [name]: undefined }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setServerError(null);

    const validationErrors = validateSignup(values);
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) return;

    setSubmitting(true);
    try {
      const data = await signupUser(values);
      navigate('/login', {
        replace: true,
        state: {
          username: data.user?.username || values.username,
          signupMessage: 'Account created successfully. Please log in.',
        },
      });
    } catch (error) {
      const status = getStatus(error);
      const message = getErrorMessage(error);
      const fieldErrors = getFieldErrors(error);

      // 409: "Username is already taken" / "Email is already registered"
      if (status === 409) {
        if (/username/i.test(message)) fieldErrors.username = message;
        else if (/email/i.test(message)) fieldErrors.email = message;
      }
      setErrors((current) => ({ ...current, ...fieldErrors }));
      setServerError({
        severity: status === 429 ? 'warning' : 'error',
        title: status === 409 ? 'User already exists' : status === 429 ? 'Too many attempts' : null,
        message,
      });
      setSubmitting(false);
    }
  };

  return (
    <AuthCard icon={<PersonAddAlt1Outlined />} title="Create an account" subtitle="Sign up to start managing your employees">
      <Stack component="form" noValidate onSubmit={handleSubmit} spacing={2}>
        {serverError ? (
          <Alert severity={serverError.severity} role="alert">
            {serverError.title ? <strong>{serverError.title}: </strong> : null}
            {serverError.message}
          </Alert>
        ) : null}

        <TextField
          name="username"
          label="Username"
          value={values.username}
          onChange={handleChange}
          error={Boolean(errors.username)}
          helperText={errors.username || '3–30 characters: letters, numbers, _ . -'}
          autoComplete="username"
          required
          autoFocus
          disabled={submitting}
        />
        <TextField
          name="email"
          label="Email"
          type="email"
          value={values.email}
          onChange={handleChange}
          error={Boolean(errors.email)}
          helperText={errors.email || ' '}
          autoComplete="email"
          required
          disabled={submitting}
        />
        <PasswordField
          name="password"
          label="Password"
          value={values.password}
          onChange={handleChange}
          error={Boolean(errors.password)}
          helperText={errors.password || ' '}
          autoComplete="new-password"
          required
          disabled={submitting}
        />

        {/* Live password checklist (same rules as the backend) */}
        <Box component="ul" aria-label="Password requirements" sx={{ listStyle: 'none', p: 0, m: 0, mt: -1, display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, gap: 0.5 }}>
          {PASSWORD_RULES.map((rule) => {
            const passed = rule.test(values.password);
            return (
              <Box
                component="li"
                key={rule.label}
                sx={{ display: 'flex', alignItems: 'center', gap: 0.75, color: passed ? 'success.main' : 'text.secondary', fontSize: 13 }}
              >
                {passed ? <CheckCircle sx={{ fontSize: 16 }} /> : <RadioButtonUnchecked sx={{ fontSize: 16 }} />}
                <span>
                  {rule.label}
                  <Box component="span" sx={{ position: 'absolute', left: -9999 }}>
                    {passed ? ' (met)' : ' (not met)'}
                  </Box>
                </span>
              </Box>
            );
          })}
        </Box>

        <PasswordField
          name="confirmPassword"
          label="Confirm password"
          value={values.confirmPassword}
          onChange={handleChange}
          error={Boolean(errors.confirmPassword)}
          helperText={errors.confirmPassword || ' '}
          autoComplete="new-password"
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
          {submitting ? 'Creating account…' : 'Sign up'}
        </Button>

        <Typography align="center" color="text.secondary">
          Already have an account?{' '}
          <Link component={RouterLink} to="/login" sx={{ fontWeight: 600 }}>
            Log in
          </Link>
        </Typography>
      </Stack>
    </AuthCard>
  );
}
