const mongoose = require('mongoose');

const workoutDaySchema = new mongoose.Schema({
  day: Number, // Dan 1, Dan 2, itd.
  title: String, // npr. "Chest Day"
  videos: [{
    title: String,
    url: String, // YouTube ili Vimeo link
    duration: Number // u minutama
  }]
});

const programSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true
  },
  description: String,
  price: {
    type: Number,
    required: true
  },
  duration: {
    type: Number, // 180 dana (6 mjeseci)
    default: 180
  },
  workoutDays: [workoutDaySchema],
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('Program', programSchema);