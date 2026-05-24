const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const QRCode = require('qrcode');
const Student = require('../models/Student');
const Grade = require('../models/Grade');
const Attendance = require('../models/Attendance');
const auth = require('../middleware/auth');

// Ensure upload directory exists
const uploadDir = path.join(__dirname, '../uploads');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

// Multer storage engine
const storage = multer.diskStorage({
  destination: function(req, file, cb) {
    cb(null, uploadDir);
  },
  filename: function(req, file, cb) {
    cb(null, Date.now() + '-' + file.originalname.replace(/\s+/g, '-'));
  }
});

// Multer file filter
const fileFilter = (req, file, cb) => {
  const allowedTypes = /jpeg|jpg|png|webp/;
  const ext = allowedTypes.test(path.extname(file.originalname).toLowerCase());
  const mime = allowedTypes.test(file.mimetype);

  if (ext && mime) {
    return cb(null, true);
  }
  cb(new Error('Only images (jpg, jpeg, png, webp) are allowed'));
};

const upload = multer({
  storage: storage,
  fileFilter: fileFilter,
  limits: { fileSize: 5 * 1024 * 1024 } // 5MB limit
});

// @route   GET api/students
// @desc    Get all students with filters/search
// @access  Private
router.get('/', auth, async (req, res) => {
  try {
    const { search, department, semester } = req.query;
    let query = {};

    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { rollNumber: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } }
      ];
    }

    if (department) {
      query.department = department;
    }

    if (semester) {
      query.semester = semester;
    }

    const students = await Student.find(query).sort({ rollNumber: 1 });
    res.json(students);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
});

// @route   GET api/students/:id
// @desc    Get student by ID
// @access  Private
router.get('/:id', auth, async (req, res) => {
  try {
    const student = await Student.findById(req.params.id);
    if (!student) {
      return res.status(404).json({ message: 'Student not found' });
    }
    res.json(student);
  } catch (err) {
    console.error(err.message);
    if (err.kind === 'ObjectId') {
      return res.status(404).json({ message: 'Student not found' });
    }
    res.status(500).send('Server error');
  }
});

// @route   POST api/students
// @desc    Create a new student
// @access  Private
router.post('/', auth, upload.single('photo'), async (req, res) => {
  try {
    const {
      name,
      rollNumber,
      phone,
      email,
      department,
      semester,
      address,
      parentName,
      parentPhone
    } = req.body;

    // Check if roll number or email already exists
    let existingStudent = await Student.findOne({
      $or: [{ rollNumber }, { email }]
    });

    if (existingStudent) {
      return res.status(400).json({ message: 'Student with this roll number or email already exists' });
    }

    // Set photo URL if uploaded
    let photoUrl = '';
    if (req.file) {
      photoUrl = `/uploads/${req.file.filename}`;
    }

    // Create the student instance
    const student = new Student({
      name,
      rollNumber,
      phone,
      email,
      department,
      semester,
      address,
      parentDetails: {
        name: parentName,
        phone: parentPhone
      },
      photoUrl
    });

    // Generate QR Code containing student identifier information
    const qrPayload = JSON.stringify({
      id: student._id,
      name: student.name,
      rollNumber: student.rollNumber,
      department: student.department,
      semester: student.semester
    });
    
    student.qrCode = await QRCode.toDataURL(qrPayload);

    await student.save();
    res.status(201).json(student);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: err.message || 'Server error' });
  }
});

// @route   PUT api/students/:id
// @desc    Update an existing student
// @access  Private
router.put('/:id', auth, upload.single('photo'), async (req, res) => {
  try {
    const {
      name,
      rollNumber,
      phone,
      email,
      department,
      semester,
      address,
      parentName,
      parentPhone
    } = req.body;

    let student = await Student.findById(req.params.id);
    if (!student) {
      return res.status(404).json({ message: 'Student not found' });
    }

    // Check if roll number or email conflicts with another student
    if (rollNumber !== student.rollNumber || email !== student.email) {
      const conflict = await Student.findOne({
        _id: { $ne: req.params.id },
        $or: [{ rollNumber }, { email }]
      });
      if (conflict) {
        return res.status(400).json({ message: 'Roll number or email already in use' });
      }
    }

    // Update details
    student.name = name || student.name;
    student.rollNumber = rollNumber || student.rollNumber;
    student.phone = phone || student.phone;
    student.email = email || student.email;
    student.department = department || student.department;
    student.semester = semester || student.semester;
    student.address = address || student.address;
    if (parentName) student.parentDetails.name = parentName;
    if (parentPhone) student.parentDetails.phone = parentPhone;

    // Handle photo updates
    if (req.file) {
      // Delete old photo if it exists
      if (student.photoUrl) {
        const oldPath = path.join(__dirname, '..', student.photoUrl);
        if (fs.existsSync(oldPath)) {
          fs.unlinkSync(oldPath);
        }
      }
      student.photoUrl = `/uploads/${req.file.filename}`;
    }

    // Regenerate QR Code
    const qrPayload = JSON.stringify({
      id: student._id,
      name: student.name,
      rollNumber: student.rollNumber,
      department: student.department,
      semester: student.semester
    });
    student.qrCode = await QRCode.toDataURL(qrPayload);

    await student.save();
    res.json(student);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: err.message || 'Server error' });
  }
});

// @route   DELETE api/students/:id
// @desc    Delete student, photo, and their associations
// @access  Private
router.delete('/:id', auth, async (req, res) => {
  try {
    const student = await Student.findById(req.params.id);
    if (!student) {
      return res.status(404).json({ message: 'Student not found' });
    }

    // Delete photo if exists
    if (student.photoUrl) {
      const photoPath = path.join(__dirname, '..', student.photoUrl);
      if (fs.existsSync(photoPath)) {
        fs.unlinkSync(photoPath);
      }
    }

    // Remove associated grades & attendance
    await Grade.deleteMany({ student: student._id });
    await Attendance.deleteMany({ student: student._id });

    // Remove student
    await Student.findByIdAndDelete(req.params.id);

    res.json({ message: 'Student and related records deleted successfully' });
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
});

module.exports = router;
