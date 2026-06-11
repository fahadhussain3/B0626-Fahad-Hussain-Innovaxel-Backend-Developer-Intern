const mongoose = require('mongoose');

const registrationSchema = new mongoose.Schema(
  {
    userName: {
      type: String,
      required: true,
      trim: true
    },
    eventId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Event',
      required: true
    },
    status: {
      type: String,
      enum: ['active', 'cancelled'],
      default: 'active'
    },
    registeredAt: {
      type: Date,
      default: Date.now
    }
  }
);

const Registration = mongoose.model('Registration', registrationSchema);

module.exports = Registration;