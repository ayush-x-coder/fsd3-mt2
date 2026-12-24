const mongoose = require('mongoose');
const Event = require('../models/Event');
const Registration = require('../models/Registration');

const { EVENT_CATEGORIES } = Event;

const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// @desc    Add a new event
// @route   POST /api/events
const createEvent = async (req, res) => {
  try {
    const { title, description, category, venue, eventDate, maxParticipants } =
      req.body;

    if (
      !title ||
      !description ||
      !category ||
      !venue ||
      !eventDate ||
      maxParticipants === undefined ||
      maxParticipants === null ||
      maxParticipants === ''
    ) {
      return res.status(400).json({
        success: false,
        message: 'All event fields are required.',
      });
    }

    if (!EVENT_CATEGORIES.includes(String(category).trim())) {
      return res.status(400).json({
        success: false,
        message: `Category must be one of: ${EVENT_CATEGORIES.join(', ')}.`,
      });
    }

    const parsedDate = new Date(eventDate);
    if (Number.isNaN(parsedDate.getTime())) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a valid event date.',
      });
    }

    const parsedMax = Number(maxParticipants);
    if (!Number.isInteger(parsedMax) || parsedMax < 1) {
      return res.status(400).json({
        success: false,
        message: 'Maximum participants must be a positive whole number.',
      });
    }

    const event = await Event.create({
      title: String(title).trim(),
      description: String(description).trim(),
      category: String(category).trim(),
      venue: String(venue).trim(),
      eventDate: parsedDate,
      maxParticipants: parsedMax,
    });

    return res.status(201).json({
      success: true,
      message: 'Event created successfully.',
      data: {
        ...event.toObject(),
        registrationCount: 0,
        availableSeats: event.maxParticipants,
      },
    });
  } catch (error) {
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map((err) => err.message);
      return res.status(400).json({
        success: false,
        message: messages.join(' '),
      });
    }

    return res.status(500).json({
      success: false,
      message: 'Failed to create event.',
      error: error.message,
    });
  }
};

// @desc    Get all events (supports optional title search and category filter)
// @route   GET /api/events
const getAllEvents = async (req, res) => {
  try {
    const { search, category } = req.query;
    const filter = {};

    if (search && search.trim()) {
      filter.title = { $regex: escapeRegex(search.trim()), $options: 'i' };
    }

    if (category && category.trim() && category !== 'All') {
      filter.category = category.trim();
    }

    const events = await Event.find(filter).sort({ eventDate: 1, createdAt: -1 });

    // Count registrations per event so the UI can show live capacity
    const counts = await Registration.aggregate([
      { $group: { _id: '$eventId', count: { $sum: 1 } } },
    ]);

    const countMap = new Map(
      counts.map((item) => [String(item._id), item.count])
    );

    const enrichedEvents = events.map((event) => {
      const registrationCount = countMap.get(String(event._id)) || 0;
      return {
        ...event.toObject(),
        registrationCount,
        availableSeats: Math.max(event.maxParticipants - registrationCount, 0),
      };
    });

    return res.status(200).json({
      success: true,
      count: enrichedEvents.length,
      data: enrichedEvents,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Failed to fetch events.',
      error: error.message,
    });
  }
};

// @desc    Delete an event (and its registrations)
// @route   DELETE /api/events/:id
const deleteEvent = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid event ID.',
      });
    }

    const deletedEvent = await Event.findByIdAndDelete(id);

    if (!deletedEvent) {
      return res.status(404).json({
        success: false,
        message: 'Event not found.',
      });
    }

    const regResult = await Registration.deleteMany({ eventId: id });

    return res.status(200).json({
      success: true,
      message: 'Event deleted successfully.',
      data: deletedEvent,
      deletedRegistrationsCount: regResult.deletedCount,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Failed to delete event.',
      error: error.message,
    });
  }
};

module.exports = {
  createEvent,
  getAllEvents,
  deleteEvent,
};
