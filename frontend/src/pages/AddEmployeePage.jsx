import { Link as RouterLink, useNavigate } from 'react-router-dom';
import Button from '@mui/material/Button';
import ArrowBack from '@mui/icons-material/ArrowBack';

import EmployeeForm from '../components/EmployeeForm';
import PageHeader from '../components/PageHeader';
import { createEmployee } from '../api/employees';
import { useToast } from '../context/ToastContext';
import useDocumentTitle from '../hooks/useDocumentTitle';
import { fullName } from '../utils/format';

export default function AddEmployeePage() {
  useDocumentTitle('Add Employee');
  const navigate = useNavigate();
  const showToast = useToast();

  const handleSubmit = async (values, { pictureFile }) => {
    const employee = await createEmployee(values, pictureFile);
    showToast(`${fullName(employee)} was added.`);
    navigate('/employees');
  };

  return (
    <>
      <PageHeader
        title="Add Employee"
        subtitle="Fill in the employee's details. Fields marked * are required."
        back={
          <Button component={RouterLink} to="/employees" startIcon={<ArrowBack />} size="small" color="inherit">
            Back to employees
          </Button>
        }
      />
      <EmployeeForm submitLabel="Add Employee" onSubmit={handleSubmit} onCancel={() => navigate('/employees')} />
    </>
  );
}
