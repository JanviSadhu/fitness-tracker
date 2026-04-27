const express = require('express');
const router = express.Router();
const Exercise = require('../models/Exercise');
const Workout = require('../models/Workout');
const { protect } = require('../middleware/auth');

router.use(protect);

// POST /api/exercises - Add an exercise to a workout
router.post('/', async (req, res) => {
  try {
    const { name, sets, reps, weight, duration, notes, workout } = req.body;

    // Verify the workout belongs to the user
    const workoutDoc = await Workout.findOne({ _id: workout, createdBy: req.user._id });
    if (!workoutDoc) return res.status(404).json({ message: 'Workout not found' });

    const exercise = await Exercise.create({
      name, sets, reps, weight, duration, notes,
      workout,
      createdBy: req.user._id
    });

    // WebSocket Event 2: broadcast new exercise added
    const io = req.app.get('io');
    io.emit('exercise:added', {
      exercise,
      workoutTitle: workoutDoc.title,
      userName: req.user.name
    });

    res.status(201).json(exercise);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// GET /api/exercises?workoutId=xxx - Get exercises for a workout
router.get('/', async (req, res) => {
  try {
    const filter = { createdBy: req.user._id };
    if (req.query.workoutId) filter.workout = req.query.workoutId;

    const exercises = await Exercise.find(filter).sort({ createdAt: 1 });
    res.json(exercises);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// GET /api/exercises/:id - Get a single exercise
router.get('/:id', async (req, res) => {
  try {
    const exercise = await Exercise.findOne({
      _id: req.params.id,
      createdBy: req.user._id
    });
    if (!exercise) return res.status(404).json({ message: 'Exercise not found' });
    res.json(exercise);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// PUT /api/exercises/:id - Update an exercise
router.put('/:id', async (req, res) => {
  try {
    const exercise = await Exercise.findOneAndUpdate(
      { _id: req.params.id, createdBy: req.user._id },
      req.body,
      { new: true, runValidators: true }
    );
    if (!exercise) return res.status(404).json({ message: 'Exercise not found' });
    res.json(exercise);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// DELETE /api/exercises/:id - Delete an exercise
router.delete('/:id', async (req, res) => {
  try {
    const exercise = await Exercise.findOneAndDelete({
      _id: req.params.id,
      createdBy: req.user._id
    });
    if (!exercise) return res.status(404).json({ message: 'Exercise not found' });
    res.json({ message: 'Exercise deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
