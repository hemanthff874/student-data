const mongoose = require('mongoose');

const GradeSchema = new mongoose.Schema({
  student: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Student',
    required: true
  },
  course: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Course',
    required: true
  },
  marks: {
    type: Number,
    required: true,
    min: 0,
    max: 100
  },
  grade: {
    type: String,
    enum: ['O', 'A+', 'A', 'B+', 'B', 'C', 'F'],
    default: 'F'
  }
}, { timestamps: true });

// Pre-save hook to calculate letter grade from marks
GradeSchema.pre('save', function(next) {
  const marks = this.marks;
  if (marks >= 90) {
    this.grade = 'O';
  } else if (marks >= 80) {
    this.grade = 'A+';
  } else if (marks >= 70) {
    this.grade = 'A';
  } else if (marks >= 60) {
    this.grade = 'B+';
  } else if (marks >= 50) {
    this.grade = 'B';
  } else if (marks >= 40) {
    this.grade = 'C';
  } else {
    this.grade = 'F';
  }
  next();
});

// Ensure a student has only one grade record per course
GradeSchema.index({ student: 1, course: 1 }, { unique: true });

module.exports = mongoose.model('Grade', GradeSchema);
