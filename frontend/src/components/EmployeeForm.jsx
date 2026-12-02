import { useState } from 'react';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import CircularProgress from '@mui/material/CircularProgress';
import Divider from '@mui/material/Divider';
import InputAdornment from '@mui/material/InputAdornment';
import Paper from '@mui/material/Paper';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';

import ProfilePictureField from './ProfilePictureField';
import { getErrorMessage, getFieldErrors, getStatus } from '../api/errors';
import { validateEmployee, validateEmployeeField } from '../utils/validation';

const EMPTY_EMPLOYEE = {
  first_name: '',
  last_name: '',
  email: '',
  position: '',
  department: '',
  salary: '',
  date_of_joining: '',
};

const twoColumns = { display: 'grid', gap: 2.5, gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' } };

/**
 * Shared add / update employee form (controlled inputs, client-side validation, picture upload).
 * `onSubmit(values, { pictureFile, removePicture })` must return a promise; API errors it
 * throws are shown next to the matching fields or at the top of the form.
 */
export default function EmployeeForm({ initialValues = EMPTY_EMPLOYEE, currentPictureUrl = null, submitLabel, onSubmit, onCancel }) {
  const [values, setValues] = useState(initialValues);
  const [errors, setErrors] = useState({});
  const [pictureFile, setPictureFile] = useState(null);
  const [removePicture, setRemovePicture] = useState(false);
  const [pictureError, setPictureError] = useState('');
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setValues((current) => ({ ...current, [name]: value }));
    // Re-check a field as soon as the user fixes it.
    if (errors[name]) {
      setErrors((current) => ({ ...current, [name]: validateEmployeeField(name, value) }));
    }
  };

  const handleBlur = (event) => {
    const { name, value } = event.target;
    setErrors((current) => ({ ...current, [name]: validateEmployeeField(name, value) }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setFormError('');

    const validationErrors = validateEmployee(values);
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0 || pictureError) {
      setFormError('Please fix the highlighted fields.');
      return;
    }

    setSubmitting(true);
    try {
      await onSubmit(values, { pictureFile, removePicture });
    } catch (error) {
      const fieldErrors = getFieldErrors(error);
      if (fieldErrors.profile_picture) {
        setPictureError(fieldErrors.profile_picture);
        delete fieldErrors.profile_picture;
      }
      if (getStatus(error) === 409) {
        fieldErrors.email = getErrorMessage(error);
      }
      setErrors((current) => ({ ...current, ...fieldErrors }));
      setFormError(getErrorMessage(error));
      setSubmitting(false);
    }
  };

  const fieldProps = (name, label, extra = {}) => ({
    name,
    label,
    value: values[name],
    onChange: handleChange,
    onBlur: handleBlur,
    error: Boolean(errors[name]),
    helperText: errors[name] || extra.helperText || ' ',
    required: true,
    disabled: submitting,
    ...extra,
  });

  return (
    <Paper variant="outlined" component="form" noValidate onSubmit={handleSubmit} sx={{ p: { xs: 2.5, sm: 4 } }}>
      {formError ? (
        <Alert severity="error" sx={{ mb: 3 }} role="alert">
          {formError}
        </Alert>
      ) : null}

      <ProfilePictureField
        employee={values}
        file={pictureFile}
        currentUrl={currentPictureUrl}
        removed={removePicture}
        error={pictureError}
        disabled={submitting}
        onFileChange={setPictureFile}
        onRemovedChange={setRemovePicture}
        onError={setPictureError}
      />

      <Divider sx={{ my: 3 }} />

      <Typography variant="subtitle1" sx={{ fontWeight: 600, mb: 2 }}>
        Personal details
      </Typography>
      <Box sx={twoColumns}>
        <TextField {...fieldProps('first_name', 'First name', { autoComplete: 'off' })} autoFocus />
        <TextField {...fieldProps('last_name', 'Last name', { autoComplete: 'off' })} />
        <Box sx={{ gridColumn: { sm: '1 / -1' } }}>
          <TextField {...fieldProps('email', 'Email', { type: 'email', autoComplete: 'off' })} />
        </Box>
      </Box>

      <Typography variant="subtitle1" sx={{ fontWeight: 600, mt: 1, mb: 2 }}>
        Job details
      </Typography>
      <Box sx={twoColumns}>
        <TextField {...fieldProps('position', 'Position', { helperText: 'e.g. Software Developer' })} />
        <TextField {...fieldProps('department', 'Department', { helperText: 'e.g. Engineering' })} />
        <TextField
          {...fieldProps('salary', 'Annual salary', { type: 'number', helperText: 'In Canadian dollars' })}
          slotProps={{
            input: { startAdornment: <InputAdornment position="start">$</InputAdornment> },
            htmlInput: { min: 0, step: '0.01', inputMode: 'decimal' },
          }}
        />
        <TextField
          {...fieldProps('date_of_joining', 'Date of joining', { type: 'date' })}
          slotProps={{
            inputLabel: { shrink: true },
            htmlInput: { min: '1900-01-01', max: '2100-12-31' },
          }}
        />
      </Box>

      <Stack direction={{ xs: 'column-reverse', sm: 'row' }} spacing={1.5} sx={{ justifyContent: 'flex-end', mt: 3 }}>
        <Button onClick={onCancel} disabled={submitting} color="inherit" size="large">
          Cancel
        </Button>
        <Button
          type="submit"
          variant="contained"
          size="large"
          disabled={submitting}
          startIcon={submitting ? <CircularProgress size={18} color="inherit" /> : null}
        >
          {submitting ? 'Saving…' : submitLabel}
        </Button>
      </Stack>
    </Paper>
  );
}
