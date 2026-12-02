import { Link as RouterLink } from 'react-router-dom';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import TravelExplore from '@mui/icons-material/TravelExplore';

import { useAuth } from '../context/AuthContext';
import useDocumentTitle from '../hooks/useDocumentTitle';

export default function NotFoundPage() {
  useDocumentTitle('Page not found');
  const { isAuthenticated } = useAuth();

  return (
    <Box sx={{ textAlign: 'center', py: { xs: 6, md: 10 } }}>
      <TravelExplore sx={{ fontSize: 72, color: 'text.disabled' }} />
      <Typography variant="h2" component="p" color="primary" sx={{ fontWeight: 800, mt: 2 }}>
        404
      </Typography>
      <Typography variant="h5" component="h1" sx={{ mt: 1 }}>
        Page not found
      </Typography>
      <Typography color="text.secondary" sx={{ mt: 1, mb: 4 }}>
        The page you are looking for does not exist or has been moved.
      </Typography>
      <Button component={RouterLink} to={isAuthenticated ? '/employees' : '/login'} variant="contained" size="large">
        {isAuthenticated ? 'Go to employees' : 'Go to login'}
      </Button>
    </Box>
  );
}
