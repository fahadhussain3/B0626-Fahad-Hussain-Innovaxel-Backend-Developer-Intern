const mongoose = require('mongoose');
const Event = require('../models/Event');
const Registration = require('../models/Registration');

// Register a user for an event
const registerUser = async (req, res) => {
  try {
    const { userName, eventId } = req.body;

    if (!userName || !eventId) {
      return res.status(400).json({ error: 'userName and eventId are required' });
    }

    if (!mongoose.Types.ObjectId.isValid(eventId)) {
      return res.status(400).json({ error: 'Invalid eventId' });
    }

    // Prevent duplicate 
    const existing = await Registration.findOne({
      userName: userName.trim(),
      eventId,
      status: 'active'
    });

    if (existing) {
      return res.status(400).json({ error: 'User already registered for this event' });
    }

    
    const event = await Event.findOneAndUpdate(
      { _id: eventId, availableSeats: { $gt: 0 } },
      { $inc: { availableSeats: -1 } },
      { new: true }
    );

    if (!event) {
      const eventExists = await Event.findById(eventId);
      if (!eventExists) {
        return res.status(404).json({ error: 'Event not found' });
      }
      return res.status(400).json({ error: 'Event is full, no seats available' });
    }

    const registration = await Registration.create({
      userName: userName.trim(),
      eventId,
      status: 'active',
      registeredAt: new Date()
    });

    res.status(201).json(registration);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// cancel registration
const cancelRegistration = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ error: 'Invalid registration id' });
    }

    const registration = await Registration.findById(id);

    if (!registration) {
      return res.status(404).json({ error: 'Registration not found' });
    }

    if (registration.status === 'cancelled') {
      return res.status(400).json({ error: 'Registration already cancelled' });
    }

    registration.status = 'cancelled';
    await registration.save();

    // return seat back to event
    await Event.findByIdAndUpdate(registration.eventId, {
      $inc: { availableSeats: 1 }
    });

    res.json({ message: 'Registration cancelled successfully', registration });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Get all active registrations....optionally filter by eventId or userName
const getRegistrations = async (req, res) => {
  try {
    const { eventId, userName } = req.query;

    const filter = { status: 'active' };

    if (eventId) {
      if (!mongoose.Types.ObjectId.isValid(eventId)) {
        return res.status(400).json({ error: 'Invalid eventId' });
      }
      filter.eventId = eventId;
    }

    if (userName) {
      filter.userName = userName.trim();
    }

    const registrations = await Registration.find(filter)
      .populate('eventId', 'name date');

    res.json(registrations);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

module.exports = {
  registerUser,
  cancelRegistration,
  getRegistrations
};