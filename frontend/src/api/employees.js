import api from './client';

const EMPLOYEES = '/emp/employees';

export const EMPLOYEE_FIELDS = [
  'first_name',
  'last_name',
  'email',
  'position',
  'department',
  'salary',
  'date_of_joining',
];

/**
 * Builds multipart/form-data for create/update so a picture can be sent with the fields.
 * Axios sets the Content-Type header (with the multipart boundary) automatically.
 */
function toFormData(values, { pictureFile, removePicture } = {}) {
  const formData = new FormData();
  EMPLOYEE_FIELDS.forEach((field) => {
    const value = values[field];
    if (value !== undefined && value !== null) {
      formData.append(field, typeof value === 'string' ? value.trim() : String(value));
    }
  });
  if (pictureFile) formData.append('profile_picture', pictureFile);
  else if (removePicture) formData.append('remove_profile_picture', 'true');
  return formData;
}

/** GET /api/v1/emp/employees - the logged-in user's employees */
export async function getEmployees(signal) {
  const { data } = await api.get(EMPLOYEES, { signal });
  return data.employees;
}

/**
 * GET /api/v1/emp/employees/search?department=...&position=...
 * Searching is done by the backend; only non-empty terms are sent.
 */
export async function searchEmployees({ department, position }, signal) {
  const params = {};
  if (department && department.trim()) params.department = department.trim();
  if (position && position.trim()) params.position = position.trim();

  const { data } = await api.get(`${EMPLOYEES}/search`, { params, signal });
  return data.employees;
}

/** GET /api/v1/emp/employees/:id */
export async function getEmployee(id, signal) {
  const { data } = await api.get(`${EMPLOYEES}/${encodeURIComponent(id)}`, { signal });
  return data.employee;
}

/** POST /api/v1/emp/employees (multipart/form-data) */
export async function createEmployee(values, pictureFile) {
  const { data } = await api.post(EMPLOYEES, toFormData(values, { pictureFile }));
  return data.employee;
}

/** PUT /api/v1/emp/employees/:id (multipart/form-data) */
export async function updateEmployee(id, values, { pictureFile, removePicture } = {}) {
  const { data } = await api.put(
    `${EMPLOYEES}/${encodeURIComponent(id)}`,
    toFormData(values, { pictureFile, removePicture })
  );
  return data.employee;
}

/** DELETE /api/v1/emp/employees?eid=:id  ->  204 */
export async function deleteEmployee(id) {
  await api.delete(EMPLOYEES, { params: { eid: id } });
}
