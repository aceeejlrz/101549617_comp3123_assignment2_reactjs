import { useEffect, useId, useMemo, useRef } from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import FormHelperText from '@mui/material/FormHelperText';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import DeleteOutline from '@mui/icons-material/DeleteOutlined';
import PhotoCameraOutlined from '@mui/icons-material/PhotoCameraOutlined';
import Undo from '@mui/icons-material/Undo';

import EmployeeAvatar from './EmployeeAvatar';
import { ALLOWED_PICTURE_TYPES } from '../config';
import { validatePicture } from '../utils/validation';

/**
 * Profile picture picker with a live preview.
 * - `file`: newly chosen File (or null)
 * - `currentUrl`: URL of the picture already saved (edit form), shown until replaced/removed
 * - `removed`: true when the user chose to remove the saved picture
 */
export default function ProfilePictureField({
  employee,
  file,
  currentUrl,
  removed,
  error,
  disabled,
  onFileChange,
  onRemovedChange,
  onError,
}) {
  const inputRef = useRef(null);
  const inputId = useId();

  // Preview the chosen file locally before it is uploaded.
  const previewUrl = useMemo(() => (file ? URL.createObjectURL(file) : null), [file]);
  useEffect(() => () => previewUrl && URL.revokeObjectURL(previewUrl), [previewUrl]);

  const shownUrl = previewUrl || (!removed ? currentUrl : null) || null;

  const handleChange = (event) => {
    const chosen = event.target.files?.[0];
    event.target.value = ''; // allow choosing the same file again
    if (!chosen) return;

    const message = validatePicture(chosen);
    if (message) {
      onError(message);
      return;
    }
    onError('');
    onFileChange(chosen);
    onRemovedChange(false);
  };

  const handleRemove = () => {
    onError('');
    if (file) {
      onFileChange(null);
    } else if (currentUrl) {
      onRemovedChange(true);
    }
  };

  let status = 'No picture selected. Initials are shown instead.';
  if (file) status = `New picture: ${file.name} (${(file.size / 1024).toFixed(0)} KB)`;
  else if (removed) status = 'The current picture will be removed when you save.';
  else if (currentUrl) status = 'Current picture';

  return (
    <Box>
      <Typography component="label" htmlFor={inputId} variant="subtitle2" sx={{ display: 'block', mb: 1 }}>
        Profile picture <Typography component="span" variant="body2" color="text.secondary">(optional)</Typography>
      </Typography>
      <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} sx={{ alignItems: { xs: 'flex-start', sm: 'center' } }}>
        <EmployeeAvatar employee={employee} src={shownUrl} size={96} />
        <Box>
          <Stack direction="row" spacing={1} sx={{ flexWrap: 'wrap', rowGap: 1 }}>
            <Button
              variant="outlined"
              startIcon={<PhotoCameraOutlined />}
              onClick={() => inputRef.current?.click()}
              disabled={disabled}
            >
              {shownUrl ? 'Change picture' : 'Choose picture'}
            </Button>
            {file || (currentUrl && !removed) ? (
              <Button color="error" startIcon={<DeleteOutline />} onClick={handleRemove} disabled={disabled}>
                {file && currentUrl && !removed ? 'Discard new picture' : 'Remove'}
              </Button>
            ) : null}
            {removed && !file ? (
              <Button startIcon={<Undo />} onClick={() => onRemovedChange(false)} disabled={disabled}>
                Keep current picture
              </Button>
            ) : null}
          </Stack>
          <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
            {status}
          </Typography>
          <FormHelperText error={Boolean(error)} id={`${inputId}-help`} sx={{ mx: 0 }}>
            {error || 'JPEG, PNG or WebP · max 2 MB'}
          </FormHelperText>
        </Box>
      </Stack>
      <input
        ref={inputRef}
        id={inputId}
        type="file"
        accept={ALLOWED_PICTURE_TYPES.join(',')}
        onChange={handleChange}
        aria-describedby={`${inputId}-help`}
        style={{ display: 'none' }}
      />
    </Box>
  );
}
