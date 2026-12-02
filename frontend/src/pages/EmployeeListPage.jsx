import { useEffect, useState } from 'react';
import { Link as RouterLink, useNavigate } from 'react-router-dom';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import IconButton from '@mui/material/IconButton';
import InputAdornment from '@mui/material/InputAdornment';
import LinearProgress from '@mui/material/LinearProgress';
import Paper from '@mui/material/Paper';
import Stack from '@mui/material/Stack';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import TextField from '@mui/material/TextField';
import Tooltip from '@mui/material/Tooltip';
import Typography from '@mui/material/Typography';
import Add from '@mui/icons-material/Add';
import ApartmentOutlined from '@mui/icons-material/ApartmentOutlined';
import Clear from '@mui/icons-material/Clear';
import DeleteOutline from '@mui/icons-material/DeleteOutlined';
import EditOutlined from '@mui/icons-material/EditOutlined';
import GroupOutlined from '@mui/icons-material/GroupOutlined';
import SearchOff from '@mui/icons-material/SearchOff';
import VisibilityOutlined from '@mui/icons-material/VisibilityOutlined';
import WorkOutline from '@mui/icons-material/WorkOutlineOutlined';

import ConfirmDialog from '../components/ConfirmDialog';
import EmployeeAvatar from '../components/EmployeeAvatar';
import PageHeader from '../components/PageHeader';
import { EmptyState, ErrorState, LoadingState } from '../components/StatusViews';
import { deleteEmployee, getEmployees, searchEmployees } from '../api/employees';
import { getErrorMessage, getStatus, isCanceled } from '../api/errors';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import useDebounce from '../hooks/useDebounce';
import useDocumentTitle from '../hooks/useDocumentTitle';
import { formatDate, formatSalary, fullName } from '../utils/format';

const SEARCH_DELAY_MS = 400;

// Smaller icon buttons on phones so the actions column fits.
const actionButtonSx = { p: { xs: 0.5, sm: 1 } };

export default function EmployeeListPage() {
  useDocumentTitle('Employees');
  const { user } = useAuth();
  const showToast = useToast();
  const navigate = useNavigate();

  // Search inputs (controlled). The API is called only after typing pauses (debounce).
  const [department, setDepartment] = useState('');
  const [position, setPosition] = useState('');
  const searchDepartment = useDebounce(department.trim(), SEARCH_DELAY_MS);
  const searchPosition = useDebounce(position.trim(), SEARCH_DELAY_MS);
  const isSearching = Boolean(searchDepartment || searchPosition);

  const [employees, setEmployees] = useState([]);
  const [status, setStatus] = useState('loading'); // loading | success | error
  const [error, setError] = useState('');
  const [reloadKey, setReloadKey] = useState(0);

  const [toDelete, setToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  // Load the full list, or call the backend search API when a search term is present.
  useEffect(() => {
    const controller = new AbortController();
    setStatus('loading');
    setError('');

    const request = isSearching
      ? searchEmployees({ department: searchDepartment, position: searchPosition }, controller.signal)
      : getEmployees(controller.signal);

    request
      .then((result) => {
        setEmployees(result);
        setStatus('success');
      })
      .catch((requestError) => {
        if (isCanceled(requestError)) return; // a newer search replaced this one
        setError(getErrorMessage(requestError));
        setStatus('error');
      });

    return () => controller.abort();
  }, [isSearching, searchDepartment, searchPosition, reloadKey]);

  const clearSearch = () => {
    setDepartment('');
    setPosition('');
  };

  const confirmDelete = async () => {
    if (!toDelete) return;
    setDeleting(true);
    try {
      await deleteEmployee(toDelete._id);
      setEmployees((current) => current.filter((employee) => employee._id !== toDelete._id));
      showToast(`${fullName(toDelete)} was deleted.`);
    } catch (deleteError) {
      if (getStatus(deleteError) === 404) {
        setEmployees((current) => current.filter((employee) => employee._id !== toDelete._id));
      }
      showToast(getErrorMessage(deleteError), 'error');
    } finally {
      setDeleting(false);
      setToDelete(null);
    }
  };

  const hasSearchInput = Boolean(department || position);
  const isFirstLoad = status === 'loading' && employees.length === 0;
  const resultLabel = `${employees.length} ${employees.length === 1 ? 'employee' : 'employees'}`;

  return (
    <>
      <PageHeader
        title="Employees"
        subtitle={`Signed in as ${user?.username}. Only the employees you created are shown.`}
        actions={
          <Button component={RouterLink} to="/employees/add" variant="contained" startIcon={<Add />} size="large">
            Add Employee
          </Button>
        }
      />

      {/* Search panel */}
      <Paper variant="outlined" sx={{ p: 2.5, mb: 3 }} component="section" aria-label="Search employees">
        <Typography variant="subtitle1" sx={{ fontWeight: 600, mb: 1.5 }}>
          Search employees
        </Typography>
        <Stack direction={{ xs: 'column', md: 'row' }} spacing={2} sx={{ alignItems: { md: 'center' } }}>
          <TextField
            label="Department"
            placeholder="e.g. Engineering"
            value={department}
            onChange={(event) => setDepartment(event.target.value)}
            size="small"
            slotProps={{
              input: {
                startAdornment: (
                  <InputAdornment position="start">
                    <ApartmentOutlined fontSize="small" />
                  </InputAdornment>
                ),
              },
              htmlInput: { maxLength: 100 },
            }}
          />
          <TextField
            label="Position"
            placeholder="e.g. Developer"
            value={position}
            onChange={(event) => setPosition(event.target.value)}
            size="small"
            slotProps={{
              input: {
                startAdornment: (
                  <InputAdornment position="start">
                    <WorkOutline fontSize="small" />
                  </InputAdornment>
                ),
              },
              htmlInput: { maxLength: 100 },
            }}
          />
          <Button
            onClick={clearSearch}
            disabled={!hasSearchInput}
            startIcon={<Clear />}
            variant="outlined"
            sx={{ whiteSpace: 'nowrap', flexShrink: 0 }}
          >
            Clear search
          </Button>
        </Stack>

        <Box aria-live="polite" sx={{ mt: 1.5, display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap', minHeight: 32 }}>
          {isSearching ? (
            <>
              <Typography variant="body2" color="text.secondary">
                {status === 'success' ? `Found ${resultLabel} matching` : 'Searching'}
              </Typography>
              {searchDepartment ? <Chip size="small" color="primary" variant="outlined" label={`Department: ${searchDepartment}`} /> : null}
              {searchPosition ? <Chip size="small" color="primary" variant="outlined" label={`Position: ${searchPosition}`} /> : null}
            </>
          ) : (
            <Typography variant="body2" color="text.secondary">
              {status === 'success' ? `Showing all ${resultLabel}` : 'Type a department and/or position to search (partial, case-insensitive).'}
            </Typography>
          )}
        </Box>
      </Paper>

      {/* Results */}
      {isFirstLoad ? <LoadingState label={isSearching ? 'Searching…' : 'Loading employees…'} /> : null}

      {status === 'error' ? (
        <ErrorState
          title={isSearching ? 'Search failed' : 'Could not load employees'}
          message={error}
          onAction={() => setReloadKey((key) => key + 1)}
        />
      ) : null}

      {status === 'success' && employees.length === 0 && !isSearching ? (
        <Paper variant="outlined">
          <EmptyState
            icon={<GroupOutlined />}
            title="No employees yet"
            description="Employees you add will appear here. Start by adding your first employee."
            action={
              <Button component={RouterLink} to="/employees/add" variant="contained" startIcon={<Add />}>
                Add your first employee
              </Button>
            }
          />
        </Paper>
      ) : null}

      {status === 'success' && employees.length === 0 && isSearching ? (
        <Paper variant="outlined">
          <EmptyState
            icon={<SearchOff />}
            title="No matching employees"
            description="No employees match your search. Try a different department or position."
            action={
              <Button onClick={clearSearch} variant="outlined" startIcon={<Clear />}>
                Clear search
              </Button>
            }
          />
        </Paper>
      ) : null}

      {employees.length > 0 && status !== 'error' ? (
        <Paper variant="outlined" sx={{ overflow: 'hidden' }}>
          {status === 'loading' ? <LinearProgress aria-label="Updating results" /> : <Box sx={{ height: 4 }} />}
          <TableContainer>
            <Table aria-label={isSearching ? 'Search results' : 'Employee list'}>
              <TableHead>
                <TableRow>
                  <TableCell>Employee</TableCell>
                  <TableCell sx={{ display: { xs: 'none', sm: 'table-cell' } }}>Position</TableCell>
                  <TableCell sx={{ display: { xs: 'none', sm: 'table-cell' } }}>Department</TableCell>
                  <TableCell sx={{ display: { xs: 'none', md: 'table-cell' } }} align="right">
                    Salary
                  </TableCell>
                  <TableCell sx={{ display: { xs: 'none', lg: 'table-cell' } }}>Joined</TableCell>
                  <TableCell align="right">Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {employees.map((employee) => {
                  const name = fullName(employee);
                  return (
                    <TableRow key={employee._id} hover>
                      <TableCell sx={{ pr: { xs: 0.5, sm: 2 } }}>
                        <Stack direction="row" spacing={1.5} sx={{ alignItems: 'center' }}>
                          <EmployeeAvatar employee={employee} size={44} sx={{ display: { xs: 'none', sm: 'flex' } }} />
                          <EmployeeAvatar employee={employee} size={36} sx={{ display: { xs: 'flex', sm: 'none' } }} />
                          <Box sx={{ minWidth: 0 }}>
                            <Typography noWrap sx={{ fontWeight: 600 }}>
                              {name}
                            </Typography>
                            <Typography variant="body2" color="text.secondary" noWrap sx={{ maxWidth: { xs: 130, sm: 260 } }}>
                              {employee.email}
                            </Typography>
                            {/* On phones the position and department columns are hidden, so show them here. */}
                            <Typography variant="body2" noWrap sx={{ display: { xs: 'block', sm: 'none' }, maxWidth: 130 }}>
                              {employee.position} · {employee.department}
                            </Typography>
                          </Box>
                        </Stack>
                      </TableCell>
                      <TableCell sx={{ display: { xs: 'none', sm: 'table-cell' } }}>{employee.position}</TableCell>
                      <TableCell sx={{ display: { xs: 'none', sm: 'table-cell' } }}>
                        <Chip label={employee.department} size="small" variant="outlined" />
                      </TableCell>
                      <TableCell sx={{ display: { xs: 'none', md: 'table-cell' }, fontVariantNumeric: 'tabular-nums' }} align="right">
                        {formatSalary(employee.salary)}
                      </TableCell>
                      <TableCell sx={{ display: { xs: 'none', lg: 'table-cell' }, whiteSpace: 'nowrap' }}>
                        {formatDate(employee.date_of_joining)}
                      </TableCell>
                      <TableCell align="right" sx={{ whiteSpace: 'nowrap', px: { xs: 0.5, sm: 2 } }}>
                        <Tooltip title="View">
                          <IconButton sx={actionButtonSx} aria-label={`View ${name}`} onClick={() => navigate(`/employees/${employee._id}`)}>
                            <VisibilityOutlined />
                          </IconButton>
                        </Tooltip>
                        <Tooltip title="Edit">
                          <IconButton
                            sx={actionButtonSx}
                            aria-label={`Edit ${name}`}
                            color="primary"
                            onClick={() => navigate(`/employees/${employee._id}/edit`)}
                          >
                            <EditOutlined />
                          </IconButton>
                        </Tooltip>
                        <Tooltip title="Delete">
                          <IconButton sx={actionButtonSx} aria-label={`Delete ${name}`} color="error" onClick={() => setToDelete(employee)}>
                            <DeleteOutline />
                          </IconButton>
                        </Tooltip>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </TableContainer>
        </Paper>
      ) : null}

      <ConfirmDialog
        open={Boolean(toDelete)}
        title="Delete employee?"
        message={
          toDelete
            ? `${fullName(toDelete)} (${toDelete.position}) and their profile picture will be permanently deleted. This cannot be undone.`
            : ''
        }
        loading={deleting}
        onConfirm={confirmDelete}
        onClose={() => setToDelete(null)}
      />
    </>
  );
}
