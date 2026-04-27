const express = require('express');
const router = express.Router();
const Workout = require('../models/Workout');
const Exercise = require('../models/Exercise');
const { protect } = require('../middleware/auth');

// All routes are protected
router.use(protect);

// POST /api/workouts - Create a workout
router.post('/', async (req, res) => {
  try {
    const { title, type, duration, date, notes } = req.body;
    const workout = await Workout.create({
      title, type, duration, date, notes,
      createdBy: req.user._id
    });

    // WebSocket Event 1: broadcast new workout to all connected clients
    const io = req.app.get('io');
    io.emit('workout:created', {
      workout,
      userName: req.user.name
    });

    res.status(201).json(workout);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// GET /api/workouts - Get all workouts for logged-in user
router.get('/', async (req, res) => {
  try {
    const workouts = await Workout.find({ createdBy: req.user._id })
      .sort({ date: -1 });
    res.json(workouts);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// GET /api/workouts/:id - Get a single workout
router.get('/:id', async (req, res) => {
  try {
    const workout = await Workout.findOne({
      _id: req.params.id,
      createdBy: req.user._id
    });
    if (!workout) return res.status(404).json({ message: 'Workout not found' });
    res.json(workout);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// PUT /api/workouts/:id - Update a workout
router.put('/:id', async (req, res) => {
  try {
    const workout = await Workout.findOneAndUpdate(
      { _id: req.params.id, createdBy: req.user._id },
      req.body,
      { new: true, runValidators: true }
    );
    if (!workout) return res.status(404).json({ message: 'Workout not found' });
    res.json(workout);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// DELETE /api/workouts/:id - Delete a workout and its exercises
router.delete('/:id', async (req, res) => {
  try {
    const workout = await Workout.findOneAndDelete({
      _id: req.params.id,
      createdBy: req.user._id
    });
    if (!workout) return res.status(404).json({ message: 'Workout not found' });

    // Also delete associated exercises
    await Exercise.deleteMany({ workout: req.params.id });

    res.json({ message: 'Workout deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
