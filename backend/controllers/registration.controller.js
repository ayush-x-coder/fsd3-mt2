const mongoose = require('mongoose');
const Event = require('../models/Event');
const Registration = require('../models/Registration');

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// @desc    Register a student for an event
// @route   POST /api/registrations
const registerStudent = async (req, res) => {
  try {
    const { studentName, rollNumber, email, department, eventId } = req.body;

    if (!studentName || !rollNumber || !email || !department || !eventId) {
      return res.status(400).json({
        success: false,
        message: 'All registration fields are required.',
      });
    }

    const normalizedEmail = String(email).trim().toLowerCase();
    if (!EMAIL_REGEX.test(normalizedEmail)) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a valid email address.',
      });
    }

    if (!mongoose.Types.ObjectId.isValid(eventId)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid event selected.',
      });
    }

    // Ensure selected event exists
    const event = await Event.findById(eventId);
    if (!event) {
      return res.status(404).json({
        success: false,
        message: 'Selected event does not exist.',
      });
    }

    const normalizedRollNumber = String(rollNumber).trim().toUpperCase();

    // Prevent duplicate registration for the same student and event
    const existingRegistration = await Registration.findOne({
      rollNumber: normalizedRollNumber,
      eventId,
    });

    if (existingRegistration) {
      return res.status(409).json({
        success: false,
        message: `Roll number ${normalizedRollNumber} is already registered for "${event.title}".`,
      });
    }

    // Prevent registration when the event is already full
    const currentCount = await Registration.countDocuments({ eventId });
    if (currentCount >= event.maxParticipants) {
      return res.status(400).json({
        success: false,
        message: `"${event.title}" has reached its maximum capacity of ${event.maxParticipants} participants.`,
      });
    }

    const registration = await Registration.create({
      studentName: String(studentName).trim(),
      rollNumber: normalizedRollNumber,
      email: normalizedEmail,
      department: String(department).trim(),
      eventId,
    });

    await registration.populate('eventId', 'title category venue eventDate maxParticipants');

    return res.status(201).json({
      success: true,
      message: 'Student registered successfully.',
      data: registration,
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: 'This student is already registered for the selected event.',
      });
    }

    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map((err) => err.message);
      return res.status(400).json({
        success: false,
        message: messages.join(' '),
      });
    }

    return res.status(500).json({
      success: false,
      message: 'Failed to register student.',
      error: error.message,
    });
  }
};

// @desc    Get all registrations with populated event details
// @route   GET /api/registrations
const getAllRegistrations = async (req, res) => {
  try {
    const { eventId } = req.query;
    const filter = {};

    if (eventId) {
      if (!mongoose.Types.ObjectId.isValid(eventId)) {
        return res.status(400).json({
          success: false,
          message: 'Invalid event ID filter.',
        });
      }
      filter.eventId = eventId;
    }

    const registrations = await Registration.find(filter)
      .populate('eventId', 'title category venue eventDate maxParticipants')
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: registrations.length,
      data: registrations,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Failed to fetch registrations.',
      error: error.message,
    });
  }
};

module.exports = {
  registerStudent,
  getAllRegistrations,
};
