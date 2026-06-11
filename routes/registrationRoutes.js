const express = require('express');
const {
  registerUser,
  cancelRegistration,
  getRegistrations
} = require('../controllers/registrationController');

const router = express.Router();

router.post('/', registerUser);
router.get('/', getRegistrations);
router.delete('/:id', cancelRegistration);

module.exports = router;