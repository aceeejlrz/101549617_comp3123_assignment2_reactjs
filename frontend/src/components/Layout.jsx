import { useState } from 'react';
import { NavLink, Outlet, Link as RouterLink, useNavigate } from 'react-router-dom';
import AppBar from '@mui/material/AppBar';
import Avatar from '@mui/material/Avatar';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Container from '@mui/material/Container';
import Divider from '@mui/material/Divider';
import IconButton from '@mui/material/IconButton';
import ListItemIcon from '@mui/material/ListItemIcon';
import Menu from '@mui/material/Menu';
import MenuItem from '@mui/material/MenuItem';
import Toolbar from '@mui/material/Toolbar';
import Tooltip from '@mui/material/Tooltip';
import Typography from '@mui/material/Typography';
import BadgeOutlined from '@mui/icons-material/BadgeOutlined';
import GroupOutlined from '@mui/icons-material/GroupOutlined';
import Logout from '@mui/icons-material/Logout';
import MenuIcon from '@mui/icons-material/Menu';
import PersonAddAlt1Outlined from '@mui/icons-material/PersonAddAlt1Outlined';
import LoginIcon from '@mui/icons-material/Login';
import HowToRegOutlined from '@mui/icons-material/HowToRegOutlined';

import { useAuth } from '../context/AuthContext';

const navButtonSx = {
  color: 'rgba(255,255,255,0.85)',
  px: 1.5,
  '&.active': { color: '#fff', bgcolor: 'rgba(255,255,255,0.16)' },
  '&:hover': { bgcolor: 'rgba(255,255,255,0.12)' },
};

/** Page shell: top navigation bar (changes with login state), page content and footer. */
export default function Layout() {
  const { isAuthenticated, user, logout } = useAuth();
  const navigate = useNavigate();
  const [userMenuAnchor, setUserMenuAnchor] = useState(null);
  const [mobileMenuAnchor, setMobileMenuAnchor] = useState(null);

  const closeMenus = () => {
    setUserMenuAnchor(null);
    setMobileMenuAnchor(null);
  };

  const handleLogout = () => {
    closeMenus();
    logout('You have been logged out.');
    // replace: the protected page is removed from history, and ProtectedRoute blocks it anyway.
    navigate('/login', { replace: true });
  };

  const goTo = (path) => {
    closeMenus();
    navigate(path);
  };

  const userInitial = user?.username?.charAt(0).toUpperCase() || '?';

  return (
    <Box sx={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <AppBar position="sticky" elevation={0} sx={{ bgcolor: 'primary.dark' }}>
        <Container maxWidth="lg" disableGutters>
          <Toolbar sx={{ gap: 1 }}>
            <Box
              component={RouterLink}
              to={isAuthenticated ? '/employees' : '/login'}
              sx={{ display: 'flex', alignItems: 'center', gap: 1, color: 'inherit', textDecoration: 'none', mr: 2 }}
            >
              <BadgeOutlined />
              <Typography variant="h6" component="span" sx={{ fontWeight: 700, whiteSpace: 'nowrap' }}>
                EmployeeHub
              </Typography>
            </Box>

            {/* Desktop navigation */}
            <Box component="nav" aria-label="Main" sx={{ display: { xs: 'none', sm: 'flex' }, gap: 0.5, flexGrow: 1 }}>
              {isAuthenticated ? (
                <>
                  <Button component={NavLink} to="/employees" end startIcon={<GroupOutlined />} sx={navButtonSx}>
                    Employees
                  </Button>
                  <Button component={NavLink} to="/employees/add" startIcon={<PersonAddAlt1Outlined />} sx={navButtonSx}>
                    Add Employee
                  </Button>
                </>
              ) : null}
            </Box>

            <Box sx={{ flexGrow: { xs: 1, sm: 0 } }} />

            {isAuthenticated ? (
              <>
                <Tooltip title="Account">
                  <IconButton
                    onClick={(event) => setUserMenuAnchor(event.currentTarget)}
                    aria-label={`Account menu for ${user?.username}`}
                    aria-controls={userMenuAnchor ? 'user-menu' : undefined}
                    aria-haspopup="true"
                    sx={{ display: { xs: 'none', sm: 'inline-flex' } }}
                  >
                    <Avatar sx={{ width: 34, height: 34, bgcolor: 'secondary.main', fontSize: 16 }}>{userInitial}</Avatar>
                  </IconButton>
                </Tooltip>
                <Button
                  onClick={handleLogout}
                  startIcon={<Logout />}
                  sx={{ ...navButtonSx, display: { xs: 'none', md: 'inline-flex' } }}
                >
                  Logout
                </Button>
              </>
            ) : (
              <Box sx={{ display: { xs: 'none', sm: 'flex' }, gap: 1 }}>
                <Button component={NavLink} to="/login" startIcon={<LoginIcon />} sx={navButtonSx}>
                  Login
                </Button>
                <Button component={NavLink} to="/signup" variant="contained" color="secondary" startIcon={<HowToRegOutlined />}>
                  Sign up
                </Button>
              </Box>
            )}

            {/* Mobile navigation */}
            <IconButton
              color="inherit"
              aria-label="Open navigation menu"
              aria-controls={mobileMenuAnchor ? 'mobile-menu' : undefined}
              aria-haspopup="true"
              onClick={(event) => setMobileMenuAnchor(event.currentTarget)}
              sx={{ display: { xs: 'inline-flex', sm: 'none' } }}
            >
              <MenuIcon />
            </IconButton>
          </Toolbar>
        </Container>
      </AppBar>

      {/* Account menu (desktop) */}
      <Menu
        id="user-menu"
        anchorEl={userMenuAnchor}
        open={Boolean(userMenuAnchor)}
        onClose={closeMenus}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
        transformOrigin={{ vertical: 'top', horizontal: 'right' }}
      >
        <Box sx={{ px: 2, py: 1 }}>
          <Typography sx={{ fontWeight: 600 }}>{user?.username}</Typography>
          <Typography variant="body2" color="text.secondary">
            {user?.email}
          </Typography>
        </Box>
        <Divider />
        <MenuItem onClick={handleLogout}>
          <ListItemIcon>
            <Logout fontSize="small" />
          </ListItemIcon>
          Logout
        </MenuItem>
      </Menu>

      {/* Navigation menu (mobile) */}
      <Menu id="mobile-menu" anchorEl={mobileMenuAnchor} open={Boolean(mobileMenuAnchor)} onClose={closeMenus}>
        {isAuthenticated
          ? [
              <Box key="who" sx={{ px: 2, py: 1 }}>
                <Typography sx={{ fontWeight: 600 }}>{user?.username}</Typography>
                <Typography variant="body2" color="text.secondary">
                  {user?.email}
                </Typography>
              </Box>,
              <Divider key="divider" />,
              <MenuItem key="list" onClick={() => goTo('/employees')}>
                <ListItemIcon>
                  <GroupOutlined fontSize="small" />
                </ListItemIcon>
                Employees
              </MenuItem>,
              <MenuItem key="add" onClick={() => goTo('/employees/add')}>
                <ListItemIcon>
                  <PersonAddAlt1Outlined fontSize="small" />
                </ListItemIcon>
                Add Employee
              </MenuItem>,
              <MenuItem key="logout" onClick={handleLogout}>
                <ListItemIcon>
                  <Logout fontSize="small" />
                </ListItemIcon>
                Logout
              </MenuItem>,
            ]
          : [
              <MenuItem key="login" onClick={() => goTo('/login')}>
                <ListItemIcon>
                  <LoginIcon fontSize="small" />
                </ListItemIcon>
                Login
              </MenuItem>,
              <MenuItem key="signup" onClick={() => goTo('/signup')}>
                <ListItemIcon>
                  <HowToRegOutlined fontSize="small" />
                </ListItemIcon>
                Sign up
              </MenuItem>,
            ]}
      </Menu>

      <Container component="main" maxWidth="lg" sx={{ flexGrow: 1, py: { xs: 3, md: 5 } }}>
        <Outlet />
      </Container>

      <Box component="footer" sx={{ py: 3, textAlign: 'center', color: 'text.secondary', borderTop: 1, borderColor: 'divider' }}>
        <Typography variant="body2">COMP 3123 Full Stack Development I · Assignment 2 · 101549617</Typography>
      </Box>
    </Box>
  );
}
