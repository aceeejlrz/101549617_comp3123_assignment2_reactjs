import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';

/** Page title, optional subtitle and action buttons on the right. */
export default function PageHeader({ title, subtitle, actions, back }) {
  return (
    <Box sx={{ mb: 3 }}>
      {back ? <Box sx={{ mb: 1 }}>{back}</Box> : null}
      <Box
        sx={{
          display: 'flex',
          flexDirection: { xs: 'column', sm: 'row' },
          alignItems: { xs: 'flex-start', sm: 'center' },
          justifyContent: 'space-between',
          gap: 2,
        }}
      >
        <Box>
          <Typography variant="h4" component="h1">
            {title}
          </Typography>
          {subtitle ? (
            <Typography color="text.secondary" sx={{ mt: 0.5 }}>
              {subtitle}
            </Typography>
          ) : null}
        </Box>
        {actions ? <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>{actions}</Box> : null}
      </Box>
    </Box>
  );
}
