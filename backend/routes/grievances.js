const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const Grievance = require('../models/Grievance');

// GET /api/grievances/search?title=xyz
router.get('/search', auth, async (req, res) => {
  try {
    const { title } = req.query;
    if (!title) {
      return res.status(400).json({ message: 'Please provide a search title' });
    }
    const grievances = await Grievance.find({
      student: req.student.id,
      title: { $regex: title, $options: 'i' }, // case-insensitive search
    }).sort({ date: -1 });
    res.json(grievances);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
});

// POST /api/grievances
router.post('/', auth, async (req, res) => {
  try {
    const { title, description, category } = req.body;

    const newGrievance = new Grievance({
      title,
      description,
      category,
      student: req.student.id,
    });

    const grievance = await newGrievance.save();
    res.json(grievance);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
});

// GET /api/grievances
router.get('/', auth, async (req, res) => {
  try {
    const grievances = await Grievance.find({ student: req.student.id }).sort({ date: -1 });
    res.json(grievances);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
});

// GET /api/grievances/:id
router.get('/:id', auth, async (req, res) => {
  try {
    const grievance = await Grievance.findById(req.params.id);

    if (!grievance) {
      return res.status(404).json({ message: 'Grievance not found' });
    }

    // Make sure user owns grievance
    if (grievance.student.toString() !== req.student.id) {
      return res.status(401).json({ message: 'Not authorized' });
    }

    res.json(grievance);
  } catch (err) {
    console.error(err.message);
    if (err.kind === 'ObjectId') {
      return res.status(404).json({ message: 'Grievance not found' });
    }
    res.status(500).send('Server error');
  }
});

// PUT /api/grievances/:id
router.put('/:id', auth, async (req, res) => {
  const { title, description, category, status } = req.body;

  // Build grievance object
  const grievanceFields = {};
  if (title) grievanceFields.title = title;
  if (description) grievanceFields.description = description;
  if (category) grievanceFields.category = category;
  if (status) grievanceFields.status = status;

  try {
    let grievance = await Grievance.findById(req.params.id);

    if (!grievance) {
      return res.status(404).json({ message: 'Grievance not found' });
    }

    // Make sure user owns grievance
    if (grievance.student.toString() !== req.student.id) {
      return res.status(401).json({ message: 'Not authorized' });
    }

    grievance = await Grievance.findByIdAndUpdate(
      req.params.id,
      { $set: grievanceFields },
      { new: true }
    );

    res.json(grievance);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
});

// DELETE /api/grievances/:id
router.delete('/:id', auth, async (req, res) => {
  try {
    let grievance = await Grievance.findById(req.params.id);

    if (!grievance) {
      return res.status(404).json({ message: 'Grievance not found' });
    }

    // Make sure user owns grievance
    if (grievance.student.toString() !== req.student.id) {
      return res.status(401).json({ message: 'Not authorized' });
    }

    await Grievance.findByIdAndDelete(req.params.id);

    res.json({ message: 'Grievance removed' });
  } catch (err) {
    console.error(err.message);
    if (err.kind === 'ObjectId') {
      return res.status(404).json({ message: 'Grievance not found' });
    }
    res.status(500).send('Server error');
  }
});

module.exports = router;
