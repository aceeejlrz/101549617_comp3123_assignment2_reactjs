const express = require('express');
const authenticate = require('../middleware/auth');
const { validate } = require('../middleware/validate');
const { uploadProfilePicture } = require('../middleware/upload');
const employeeController = require('../controllers/employee.controller');
const {
  createEmployeeRules,
  searchEmployeeRules,
  getEmployeeRules,
  updateEmployeeRules,
  deleteEmployeeRules,
  requireUpdateField,
} = require('../validators/employee.validator');

const router = express.Router();

/*
 * Every employee route requires a valid JWT. Authentication runs first so unauthenticated
 * requests always receive 401 and their uploads never reach the disk. The picture upload
 * runs before validation because multer is what parses multipart/form-data fields.
 */
router
  .route('/employees')
  .all(authenticate)
  .get(employeeController.listEmployees)
  .post(uploadProfilePicture, createEmployeeRules, validate, employeeController.createEmployee)
  .delete(deleteEmployeeRules, validate, employeeController.deleteEmployee);

// Must be registered before /employees/:eid, otherwise "search" would be treated as an employee id.
router.get('/employees/search', authenticate, searchEmployeeRules, validate, employeeController.searchEmployees);

router
  .route('/employees/:eid')
  .all(authenticate)
  .get(getEmployeeRules, validate, employeeController.getEmployee)
  .put(uploadProfilePicture, updateEmployeeRules, validate, requireUpdateField, employeeController.updateEmployee);

module.exports = router;
