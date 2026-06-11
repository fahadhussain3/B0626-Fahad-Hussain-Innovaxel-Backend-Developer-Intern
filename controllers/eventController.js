const Event = require('../models/Event');
const Registration = require('../models/Registration');

// Create a new event
const createEvent = async (req, res) => {
  try {
    const { name, totalSeats, date } = req.body;

    if (!name || !totalSeats || !date) {
      return res.status(400).json({ error: 'name, totalSeats and date are required' });
    }

    if (totalSeats <= 0) {
      return res.status(400).json({ error: 'Total seats must be greater than 0' });
    }

    if (new Date(date) <= new Date()) {
      return res.status(400).json({ error: 'Event date must be in the future' });
    }

    const event = await Event.create({
      name: name.trim(),
      totalSeats,
      availableSeats: totalSeats,
      date
    });

    res.status(201).json(event);
  } catch (err) {
    if (err.code === 11000) {
      return res.status(400).json({ error: 'Event name must be unique' });
    }
    res.status(500).json({ error: err.message });
  }
};


const getEvents = async (req, res) => {
  try {
    const { sort, upcoming } = req.query;

    const filter = {};
    if (upcoming === 'true') {
      filter.date = { $gte: new Date() };
    }

    let query = Event.find(filter);

    if (sort === 'date') {
      query = query.sort({ date: 1 });
    }

    const events = await query.lean();

    const result = await Promise.all(
      events.map(async (event) => {
        const totalRegistrations = await Registration.countDocuments({
          eventId: event._id,
          status: 'active'
        });

        return {
          ...event,
          totalRegistrations
        };
      })
    );

    res.json(result);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

module.exports = {
  createEvent,
  getEvents
};