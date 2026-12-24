const express = require('express');
const {
  registerStudent,
  getAllRegistrations,
} = require('../controllers/registration.controller');

const router = express.Router();

router.post('/', registerStudent);
router.get('/', getAllRegistrations);

module.exports = router;
