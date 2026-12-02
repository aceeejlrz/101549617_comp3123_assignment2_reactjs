import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import CircularProgress from '@mui/material/CircularProgress';
import Typography from '@mui/material/Typography';

/** Centered spinner with a label (loading state). */
export function LoadingState({ label = 'Loading…' }) {
  return (
    <Box role="status" aria-live="polite" sx={{ py: 8, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2 }}>
      <CircularProgress />
      <Typography color="text.secondary">{label}</Typography>
    </Box>
  );
}

/** Friendly error message with an optional retry / back action. */
export function ErrorState({ title = 'Something went wrong', message, actionLabel, onAction }) {
  return (
    <Alert
      severity="error"
      variant="outlined"
      sx={{ my: 2, bgcolor: 'background.paper' }}
      action={
        onAction ? (
          <Button color="inherit" size="small" onClick={onAction}>
            {actionLabel || 'Try again'}
          </Button>
        ) : null
      }
    >
      <Typography sx={{ fontWeight: 600 }}>{title}</Typography>
      {message}
    </Alert>
  );
}

/** Empty list placeholder with an icon, text and optional action button. */
export function EmptyState({ icon, title, description, action }) {
  return (
    <Box sx={{ py: 8, px: 2, textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 1.5 }}>
      {icon ? <Box sx={{ color: 'text.disabled', '& svg': { fontSize: 56 } }}>{icon}</Box> : null}
      <Typography variant="h6">{title}</Typography>
      {description ? (
        <Typography color="text.secondary" sx={{ maxWidth: 420 }}>
          {description}
        </Typography>
      ) : null}
      {action ? <Box sx={{ mt: 1 }}>{action}</Box> : null}
    </Box>
  );
}
