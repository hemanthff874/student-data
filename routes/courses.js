const express = require('express');
const router = express.Router();
const Course = require('../models/Course');
const Grade = require('../models/Grade');
const auth = require('../middleware/auth');

// @route   GET api/courses
// @desc    Get all courses
// @access  Private
router.get('/', auth, async (req, res) => {
  try {
    const courses = await Course.find().sort({ courseCode: 1 });
    res.json(courses);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
});

// @route   GET api/courses/:id
// @desc    Get course by ID
// @access  Private
router.get('/:id', auth, async (req, res) => {
  try {
    const course = await Course.findById(req.params.id);
    if (!course) {
      return res.status(404).json({ message: 'Course not found' });
    }
    res.json(course);
  } catch (err) {
    console.error(err.message);
    if (err.kind === 'ObjectId') {
      return res.status(404).json({ message: 'Course not found' });
    }
    res.status(500).send('Server error');
  }
});

// @route   POST api/courses
// @desc    Create new course
// @access  Private
router.post('/', auth, async (req, res) => {
  const { courseName, courseCode, credits, facultyName } = req.body;

  if (!courseName || !courseCode || !credits || !facultyName) {
    return res.status(400).json({ message: 'Please enter all fields' });
  }

  try {
    // Check if courseCode is duplicate
    let existingCourse = await Course.findOne({ courseCode: courseCode.toUpperCase() });
    if (existingCourse) {
      return res.status(400).json({ message: 'Course code already exists' });
    }

    const newCourse = new Course({
      courseName,
      courseCode: courseCode.toUpperCase(),
      credits,
      facultyName
    });

    const course = await newCourse.save();
    res.status(201).json(course);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
});

// @route   PUT api/courses/:id
// @desc    Update course details
// @access  Private
router.put('/:id', auth, async (req, res) => {
  const { courseName, courseCode, credits, facultyName } = req.body;

  try {
    let course = await Course.findById(req.params.id);
    if (!course) {
      return res.status(404).json({ message: 'Course not found' });
    }

    // Check code duplication
    if (courseCode && courseCode.toUpperCase() !== course.courseCode) {
      const conflict = await Course.findOne({ courseCode: courseCode.toUpperCase() });
      if (conflict) {
        return res.status(400).json({ message: 'Course code already in use' });
      }
      course.courseCode = courseCode.toUpperCase();
    }

    course.courseName = courseName || course.courseName;
    course.credits = credits || course.credits;
    course.facultyName = facultyName || course.facultyName;

    await course.save();
    res.json(course);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
});

// @route   DELETE api/courses/:id
// @desc    Delete course and its grades
// @access  Private
router.delete('/:id', auth, async (req, res) => {
  try {
    const course = await Course.findById(req.params.id);
    if (!course) {
      return res.status(404).json({ message: 'Course not found' });
    }

    // Delete associated grades
    await Grade.deleteMany({ course: course._id });

    // Delete course
    await Course.findByIdAndDelete(req.params.id);

    res.json({ message: 'Course and related grades deleted' });
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
});

module.exports = router;
