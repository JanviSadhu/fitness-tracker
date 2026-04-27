const mongoose = require('mongoose');

const exerciseSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Exercise name is required'],
    trim: true
  },
  sets: {
    type: Number,
    min: 1
  },
  reps: {
    type: Number,
    min: 1
  },
  weight: {
    type: Number,
    min: 0
  },
  duration: {
    type: Number, // in seconds, for cardio exercises
    min: 0
  },
  notes: {
    type: String,
    trim: true
  },
  workout: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Workout',
    required: true
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  }
}, { timestamps: true });

module.exports = mongoose.model('Exercise', exerciseSchema);
