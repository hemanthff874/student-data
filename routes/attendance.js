const express = require('express');
const router = express.Router();
const Attendance = require('../models/Attendance');
const Student = require('../models/Student');
const auth = require('../middleware/auth');

// Helper to normalize date to midnight UTC
const normalizeDate = (dateInput) => {
  const date = dateInput ? new Date(dateInput) : new Date();
  date.setUTCHours(0, 0, 0, 0);
  return date;
};

// @route   GET api/attendance
// @desc    Get all attendance logs with optional date filter
// @access  Private
router.get('/', auth, async (req, res) => {
  try {
    const { date } = req.query;
    let query = {};

    if (date) {
      const searchDate = normalizeDate(date);
      query.date = searchDate;
    }

    const logs = await Attendance.find(query)
      .populate('student', 'name rollNumber department semester')
      .sort({ date: -1 });
    res.json(logs);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
});

// @route   GET api/attendance/student/:studentId
// @desc    Get attendance history for a single student
// @access  Private
router.get('/student/:studentId', auth, async (req, res) => {
  try {
    const history = await Attendance.find({ student: req.params.studentId }).sort({ date: -1 });
    res.json(history);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
});

// @route   POST api/attendance
// @desc    Log or edit attendance for a student
// @access  Private
router.post('/', auth, async (req, res) => {
  const { studentId, date, status } = req.body;

  if (!studentId || !status) {
    return res.status(400).json({ message: 'Student ID and Status are required' });
  }

  if (!['Present', 'Absent', 'Late'].includes(status)) {
    return res.status(400).json({ message: 'Invalid status value' });
  }

  try {
    // Validate student exists
    const student = await Student.findById(studentId);
    if (!student) {
      return res.status(404).json({ message: 'Student not found' });
    }

    const attendanceDate = normalizeDate(date);

    // Find and update or insert new log
    let attendanceLog = await Attendance.findOne({
      student: studentId,
      date: attendanceDate
    });

    if (attendanceLog) {
      attendanceLog.status = status;
    } else {
      attendanceLog = new Attendance({
        student: studentId,
        date: attendanceDate,
        status
      });
    }

    await attendanceLog.save();

    const populatedLog = await Attendance.findById(attendanceLog._id)
      .populate('student', 'name rollNumber department semester');

    res.json(populatedLog);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
});

// @route   POST api/attendance/bulk
// @desc    Bulk log attendance for multiple students
// @access  Private
router.post('/bulk', auth, async (req, res) => {
  const { records, date } = req.body; // records: Array of { studentId, status }

  if (!records || !Array.isArray(records)) {
    return res.status(400).json({ message: 'Records array is required' });
  }

  try {
    const attendanceDate = normalizeDate(date);
    const results = [];

    for (let record of records) {
      const { studentId, status } = record;
      if (!studentId || !status) continue;

      let log = await Attendance.findOne({ student: studentId, date: attendanceDate });
      if (log) {
        log.status = status;
      } else {
        log = new Attendance({ student: studentId, date: attendanceDate, status });
      }
      await log.save();
      results.push(log);
    }

    res.json({ message: `Successfully updated ${results.length} attendance records`, data: results });
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
});

module.exports = router;
