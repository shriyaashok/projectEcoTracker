const mongoose = require('mongoose');

const activitySchema = new mongoose.Schema({
  userId: {
    type: String,
    required: true,
    index: true
  },
  type: {
    type: String,
    required: true,
    enum: ['vehicle', 'plastics', 'heating', 'trees']
  },
  data: {
    type: mongoose.Schema.Types.Mixed,
    required: true
  },
  co2_estimate: {
    type: Number,
    required: true
  },
  timestamp: {
    type: Date,
    default: Date.now,
    index: true
  }
});

module.exports = mongoose.model('Activity', activitySchema);
