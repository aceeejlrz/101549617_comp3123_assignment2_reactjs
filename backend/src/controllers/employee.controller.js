const { matchedData } = require('express-validator');
const employeeService = require('../services/employee.service');
const logger = require('../utils/logger');

// Only fields that passed validation are used (unknown fields were already rejected).
const validatedBody = (req) => matchedData(req, { locations: ['body'] });

// GET /api/v1/emp/employees
async function listEmployees(req, res) {
  const employees = await employeeService.listEmployees(req.user.id);
  res.status(200).json({
    status: true,
    count: employees.length,
    employees,
  });
}

// GET /api/v1/emp/employees/search?department=...&position=...
async function searchEmployees(req, res) {
  const { department, position } = matchedData(req, { locations: ['query'] });
  const employees = await employeeService.searchEmployees(req.user.id, { department, position });

  res.status(200).json({
    status: true,
    count: employees.length,
    filters: { department: department || null, position: position || null },
    employees,
  });
}

// POST /api/v1/emp/employees  (JSON or multipart/form-data with an optional "profile_picture" file)
async function createEmployee(req, res) {
  const data = validatedBody(req);
  if (req.file) data.profile_picture = req.file.publicPath;

  const employee = await employeeService.createEmployee(req.user.id, data);
  logger.info('Employee created', {
    event: 'employee.create',
    userId: req.user.id,
    employeeId: employee.id,
    withPicture: Boolean(req.file),
  });

  res.status(201).json({
    status: true,
    message: 'Employee created successfully.',
    employee_id: employee.id,
    employee,
  });
}

// GET /api/v1/emp/employees/:eid
async function getEmployee(req, res) {
  const employee = await employeeService.getEmployee(req.user.id, req.params.eid);
  res.status(200).json({ status: true, employee });
}

// PUT /api/v1/emp/employees/:eid  (JSON or multipart/form-data; a new file replaces the picture)
async function updateEmployee(req, res) {
  const { remove_profile_picture: removePicture, ...updates } = validatedBody(req);
  if (req.file) {
    updates.profile_picture = req.file.publicPath;
  } else if (removePicture) {
    updates.profile_picture = null;
  }

  const employee = await employeeService.updateEmployee(req.user.id, req.params.eid, updates);
  logger.info('Employee updated', {
    event: 'employee.update',
    userId: req.user.id,
    employeeId: employee.id,
    picture: req.file ? 'replaced' : removePicture ? 'removed' : 'unchanged',
  });

  res.status(200).json({
    status: true,
    message: 'Employee details updated successfully.',
    employee,
  });
}

// DELETE /api/v1/emp/employees?eid=xxx
async function deleteEmployee(req, res) {
  const { eid } = matchedData(req, { locations: ['query'] });
  await employeeService.deleteEmployee(req.user.id, eid);
  logger.info('Employee deleted', { event: 'employee.delete', userId: req.user.id, employeeId: eid });

  res.status(204).end();
}

module.exports = {
  listEmployees,
  searchEmployees,
  createEmployee,
  getEmployee,
  updateEmployee,
  deleteEmployee,
};
