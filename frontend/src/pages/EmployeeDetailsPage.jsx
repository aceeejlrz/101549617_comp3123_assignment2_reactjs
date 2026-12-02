import { useState } from 'react';
import { Link as RouterLink, useNavigate, useParams } from 'react-router-dom';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import Divider from '@mui/material/Divider';
import Paper from '@mui/material/Paper';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import ArrowBack from '@mui/icons-material/ArrowBack';
import DeleteOutline from '@mui/icons-material/DeleteOutlined';
import EditOutlined from '@mui/icons-material/EditOutlined';

import ConfirmDialog from '../components/ConfirmDialog';
import EmployeeAvatar from '../components/EmployeeAvatar';
import PageHeader from '../components/PageHeader';
import { ErrorState, LoadingState } from '../components/StatusViews';
import { deleteEmployee } from '../api/employees';
import { getErrorMessage } from '../api/errors';
import { useToast } from '../context/ToastContext';
import useDocumentTitle from '../hooks/useDocumentTitle';
import useEmployee from '../hooks/useEmployee';
import { formatDate, formatDateTime, formatSalary, fullName } from '../utils/format';

function Detail({ label, children }) {
  return (
    <Box>
      <Typography variant="body2" color="text.secondary" component="dt">
        {label}
      </Typography>
      <Typography component="dd" sx={{ m: 0, fontWeight: 500, wordBreak: 'break-word' }}>
        {children}
      </Typography>
    </Box>
  );
}

export default function EmployeeDetailsPage() {
  useDocumentTitle('Employee Details');
  const { id } = useParams();
  const navigate = useNavigate();
  const showToast = useToast();
  const { employee, status, error, reload } = useEmployee(id);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const back = (
    <Button component={RouterLink} to="/employees" startIcon={<ArrowBack />} size="small" color="inherit">
      Back to employees
    </Button>
  );

  if (status === 'loading') return <LoadingState label="Loading employee…" />;

  if (status === 'error') {
    return (
      <>
        <PageHeader title="Employee Details" back={back} />
        <ErrorState
          title={error.title}
          message={error.message}
          actionLabel={error.notFound ? 'Back to employees' : 'Try again'}
          onAction={error.notFound ? () => navigate('/employees') : reload}
        />
      </>
    );
  }

  const name = fullName(employee);

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await deleteEmployee(employee._id);
      showToast(`${name} was deleted.`);
      navigate('/employees', { replace: true });
    } catch (deleteError) {
      showToast(getErrorMessage(deleteError), 'error');
      setDeleting(false);
      setConfirmOpen(false);
    }
  };

  return (
    <>
      <PageHeader
        title="Employee Details"
        back={back}
        actions={
          <>
            <Button component={RouterLink} to={`/employees/${employee._id}/edit`} variant="contained" startIcon={<EditOutlined />}>
              Update
            </Button>
            <Button variant="outlined" color="error" startIcon={<DeleteOutline />} onClick={() => setConfirmOpen(true)}>
              Delete
            </Button>
          </>
        }
      />

      <Paper variant="outlined" sx={{ overflow: 'hidden' }}>
        {/* Profile header */}
        <Box
          sx={{
            p: { xs: 3, sm: 4 },
            display: 'flex',
            flexDirection: { xs: 'column', sm: 'row' },
            alignItems: { xs: 'flex-start', sm: 'center' },
            gap: 3,
            background: 'linear-gradient(135deg, #eff6ff 0%, #f0fdfa 100%)',
          }}
        >
          <EmployeeAvatar employee={employee} size={120} sx={{ border: '4px solid #fff', boxShadow: 2 }} />
          <Box>
            <Typography variant="h4" component="h2">
              {name}
            </Typography>
            <Typography color="text.secondary" sx={{ mt: 0.5 }}>
              {employee.position}
            </Typography>
            <Stack direction="row" spacing={1} sx={{ mt: 1.5 }}>
              <Chip label={employee.department} color="primary" variant="outlined" />
              {!employee.profile_picture ? <Chip label="No profile picture" variant="outlined" size="small" /> : null}
            </Stack>
          </Box>
        </Box>

        <Divider />

        {/* All employee fields */}
        <Box
          component="dl"
          sx={{
            m: 0,
            p: { xs: 3, sm: 4 },
            display: 'grid',
            gap: 3,
            gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr', md: 'repeat(3, 1fr)' },
          }}
        >
          <Detail label="First name">{employee.first_name}</Detail>
          <Detail label="Last name">{employee.last_name}</Detail>
          <Detail label="Email">{employee.email}</Detail>
          <Detail label="Position">{employee.position}</Detail>
          <Detail label="Department">{employee.department}</Detail>
          <Detail label="Annual salary">{formatSalary(employee.salary)}</Detail>
          <Detail label="Date of joining">{formatDate(employee.date_of_joining)}</Detail>
          <Detail label="Record created">{formatDateTime(employee.created_at)}</Detail>
          <Detail label="Last updated">{formatDateTime(employee.updated_at)}</Detail>
        </Box>
      </Paper>

      <ConfirmDialog
        open={confirmOpen}
        title="Delete employee?"
        message={`${name} and their profile picture will be permanently deleted. This cannot be undone.`}
        loading={deleting}
        onConfirm={handleDelete}
        onClose={() => setConfirmOpen(false)}
      />
    </>
  );
}
