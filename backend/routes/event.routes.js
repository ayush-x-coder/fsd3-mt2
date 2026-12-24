const express = require('express');
const {
  createEvent,
  getAllEvents,
  deleteEvent,
} = require('../controllers/event.controller');

const router = express.Router();

router.post('/', createEvent);
router.get('/', getAllEvents);
router.delete('/:id', deleteEvent);

module.exports = router;
