const express = require('express');
const router = express.Router();
const Grade = require('../models/Grade');
const Student = require('../models/Student');
const Course = require('../models/Course');
const auth = require('../middleware/auth');

// @route   GET api/grades
// @desc    Get all grades populated with student and course details
// @access  Private
router.get('/', auth, async (req, res) => {
  try {
    const grades = await Grade.find()
      .populate('student', 'name rollNumber department semester')
      .populate('course', 'courseName courseCode credits');
    res.json(grades);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
});

// @route   GET api/grades/student/:studentId
// @desc    Get grades for a specific student
// @access  Private
router.get('/student/:studentId', auth, async (req, res) => {
  try {
    const studentGrades = await Grade.find({ student: req.params.studentId })
      .populate('course', 'courseName courseCode credits facultyName');
    res.json(studentGrades);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
});

// @route   POST api/grades
// @desc    Add or update a student's grade
// @access  Private
router.post('/', auth, async (req, res) => {
  const { studentId, courseId, marks } = req.body;

  if (!studentId || !courseId || marks === undefined) {
    return res.status(400).json({ message: 'Student ID, Course ID and Marks are required' });
  }

  const numericMarks = Number(marks);
  if (isNaN(numericMarks) || numericMarks < 0 || numericMarks > 100) {
    return res.status(400).json({ message: 'Marks must be a valid number between 0 and 100' });
  }

  try {
    // Verify student and course exist
    const studentExists = await Student.findById(studentId);
    if (!studentExists) {
      return res.status(404).json({ message: 'Student not found' });
    }

    const courseExists = await Course.findById(courseId);
    if (!courseExists) {
      return res.status(404).json({ message: 'Course not found' });
    }

    // Check if grade already exists for this pair
    let gradeRecord = await Grade.findOne({ student: studentId, course: courseId });

    if (gradeRecord) {
      gradeRecord.marks = numericMarks;
    } else {
      gradeRecord = new Grade({
        student: studentId,
        course: courseId,
        marks: numericMarks
      });
    }

    // Save triggers the pre-save hook to calculate letter grade
    await gradeRecord.save();

    // Populate references before sending back
    const populatedGrade = await Grade.findById(gradeRecord._id)
      .populate('student', 'name rollNumber department semester')
      .populate('course', 'courseName courseCode credits');

    res.json(populatedGrade);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
});

// @route   DELETE api/grades/:id
// @desc    Delete a grade entry
// @access  Private
router.delete('/:id', auth, async (req, res) => {
  try {
    const grade = await Grade.findById(req.params.id);
    if (!grade) {
      return res.status(404).json({ message: 'Grade record not found' });
    }

    await Grade.findByIdAndDelete(req.params.id);
    res.json({ message: 'Grade record removed' });
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
});

module.exports = router;
