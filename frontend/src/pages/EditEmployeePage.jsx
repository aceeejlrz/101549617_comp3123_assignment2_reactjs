import { Link as RouterLink, useNavigate, useParams } from 'react-router-dom';
import Button from '@mui/material/Button';
import ArrowBack from '@mui/icons-material/ArrowBack';

import EmployeeForm from '../components/EmployeeForm';
import PageHeader from '../components/PageHeader';
import { ErrorState, LoadingState } from '../components/StatusViews';
import { updateEmployee } from '../api/employees';
import { pictureUrl } from '../config';
import { useToast } from '../context/ToastContext';
import useDocumentTitle from '../hooks/useDocumentTitle';
import useEmployee from '../hooks/useEmployee';
import { fullName, toDateInputValue } from '../utils/format';

export default function EditEmployeePage() {
  useDocumentTitle('Update Employee');
  const { id } = useParams();
  const navigate = useNavigate();
  const showToast = useToast();
  const { employee, status, error, reload } = useEmployee(id);

  const handleSubmit = async (values, picture) => {
    const updated = await updateEmployee(id, values, picture);
    showToast(`${fullName(updated)} was updated.`);
    navigate(`/employees/${id}`);
  };

  const back = (
    <Button component={RouterLink} to={`/employees/${id}`} startIcon={<ArrowBack />} size="small" color="inherit">
      Back to details
    </Button>
  );

  if (status === 'loading') return <LoadingState label="Loading employee…" />;

  if (status === 'error') {
    return (
      <>
        <PageHeader title="Update Employee" />
        <ErrorState
          title={error.title}
          message={error.message}
          actionLabel={error.notFound ? 'Back to employees' : 'Try again'}
          onAction={error.notFound ? () => navigate('/employees') : reload}
        />
      </>
    );
  }

  return (
    <>
      <PageHeader title="Update Employee" subtitle={`Editing ${fullName(employee)}`} back={back} />
      <EmployeeForm
        // Pre-filled with the saved values.
        initialValues={{
          first_name: employee.first_name,
          last_name: employee.last_name,
          email: employee.email,
          position: employee.position,
          department: employee.department,
          salary: String(employee.salary),
          date_of_joining: toDateInputValue(employee.date_of_joining),
        }}
        currentPictureUrl={pictureUrl(employee.profile_picture)}
        submitLabel="Save changes"
        onSubmit={handleSubmit}
        onCancel={() => navigate(`/employees/${id}`)}
      />
    </>
  );
}
