import Avatar from '@mui/material/Avatar';
import { pictureUrl } from '../config';
import { fullName, initials } from '../utils/format';

// Picks a stable background colour from the name so placeholders are easy to tell apart.
const PLACEHOLDER_COLORS = ['#1d4ed8', '#0f766e', '#7c3aed', '#b45309', '#be123c', '#0369a1', '#4d7c0f'];
function colorFor(text) {
  let hash = 0;
  for (const char of text) hash = (hash * 31 + char.codePointAt(0)) >>> 0;
  return PLACEHOLDER_COLORS[hash % PLACEHOLDER_COLORS.length];
}

/**
 * Shows the employee's profile picture, or their initials as a placeholder when there is
 * none (or the image cannot be loaded).
 */
export default function EmployeeAvatar({ employee, src, size = 40, sx }) {
  const name = fullName(employee) || 'Employee';
  const imageSrc = src !== undefined ? src : pictureUrl(employee?.profile_picture);

  return (
    <Avatar
      src={imageSrc || undefined}
      alt={imageSrc ? `Profile picture of ${name}` : undefined}
      sx={{
        width: size,
        height: size,
        fontSize: size * 0.4,
        fontWeight: 600,
        bgcolor: colorFor(name),
        ...sx,
      }}
    >
      {initials(employee) || '?'}
    </Avatar>
  );
}
