require('dotenv').config();
const mongoose = require('mongoose');
const QRCode = require('qrcode');
const Admin = require('./models/Admin');
const Student = require('./models/Student');
const Course = require('./models/Course');
const Grade = require('./models/Grade');
const Attendance = require('./models/Attendance');

const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/student_db';

const seedDatabase = async () => {
  try {
    await mongoose.connect(MONGO_URI);
    console.log('Connected to MongoDB for seeding...');

    // Clear existing data
    await Admin.deleteMany({});
    await Student.deleteMany({});
    await Course.deleteMany({});
    await Grade.deleteMany({});
    await Attendance.deleteMany({});
    console.log('Cleared existing records.');

    // 1. Create Admin
    const admin = new Admin({
      name: 'System Administrator',
      username: 'admin',
      email: 'admin@school.com',
      password: 'admin123' // Will be hashed automatically by pre-save hook
    });
    await admin.save();
    console.log('Admin seeded (User: admin / Pass: admin123)');

    // 2. Create Courses
    const courses = [
      { courseName: 'Computer Programming', courseCode: 'CS101', credits: 4, facultyName: 'Dr. Alan Turing' },
      { courseName: 'Advanced Mathematics', courseCode: 'MATH201', credits: 3, facultyName: 'Prof. Emmy Noether' },
      { courseName: 'Database Management Systems', courseCode: 'CS302', credits: 4, facultyName: 'Dr. Edgar F. Codd' },
      { courseName: 'Quantum Mechanics', courseCode: 'PHYS103', credits: 3, facultyName: 'Prof. Richard Feynman' },
      { courseName: 'English Literature', courseCode: 'ENG110', credits: 2, facultyName: 'Dr. Virginia Woolf' }
    ];
    const seededCourses = await Course.insertMany(courses);
    console.log('Courses seeded.');

    // 3. Create Students
    const studentData = [
      {
        name: 'Jane Doe',
        rollNumber: 'CS202601',
        phone: '9876543210',
        email: 'jane.doe@school.com',
        department: 'Computer Science',
        semester: 'Semester 4',
        address: '123 University Lane, Campus Town',
        parentDetails: { name: 'John Doe', phone: '9876543211' }
      },
      {
        name: 'John Smith',
        rollNumber: 'CS202602',
        phone: '8765432109',
        email: 'john.smith@school.com',
        department: 'Computer Science',
        semester: 'Semester 4',
        address: '456 College Road, Campus Town',
        parentDetails: { name: 'Mary Smith', phone: '8765432108' }
      },
      {
        name: 'Alice Johnson',
        rollNumber: 'EE202601',
        phone: '7654321098',
        email: 'alice.j@school.com',
        department: 'Electrical Engineering',
        semester: 'Semester 2',
        address: '789 Hostels Block A, Campus Town',
        parentDetails: { name: 'Robert Johnson', phone: '7654321097' }
      },
      {
        name: 'Bob Miller',
        rollNumber: 'ME202603',
        phone: '6543210987',
        email: 'bob.m@school.com',
        department: 'Mechanical Engineering',
        semester: 'Semester 6',
        address: '321 Residential Quarter, Town Center',
        parentDetails: { name: 'Sarah Miller', phone: '6543210986' }
      }
    ];

    const seededStudents = [];
    for (let s of studentData) {
      const student = new Student(s);
      
      // Generate QR Code data-url
      const qrPayload = JSON.stringify({
        id: student._id,
        name: student.name,
        rollNumber: student.rollNumber,
        department: student.department,
        semester: student.semester
      });
      student.qrCode = await QRCode.toDataURL(qrPayload);
      
      const savedStudent = await student.save();
      seededStudents.push(savedStudent);
    }
    console.log('Students seeded with generated QR codes.');

    // 4. Create Grades (Mock records)
    const grades = [
      // Jane Doe CS202601
      { student: seededStudents[0]._id, course: seededCourses[0]._id, marks: 95 }, // CS101 -> O
      { student: seededStudents[0]._id, course: seededCourses[1]._id, marks: 82 }, // MATH201 -> A+
      { student: seededStudents[0]._id, course: seededCourses[2]._id, marks: 74 }, // CS302 -> A

      // John Smith CS202602
      { student: seededStudents[1]._id, course: seededCourses[0]._id, marks: 68 }, // CS101 -> B+
      { student: seededStudents[1]._id, course: seededCourses[2]._id, marks: 55 }, // CS302 -> B
      { student: seededStudents[1]._id, course: seededCourses[4]._id, marks: 44 }, // ENG110 -> C

      // Alice Johnson EE202601
      { student: seededStudents[2]._id, course: seededCourses[1]._id, marks: 91 }, // MATH201 -> O
      { student: seededStudents[2]._id, course: seededCourses[3]._id, marks: 79 }, // PHYS103 -> A

      // Bob Miller ME202603
      { student: seededStudents[3]._id, course: seededCourses[1]._id, marks: 35 }, // MATH201 -> F (below 40)
      { student: seededStudents[3]._id, course: seededCourses[4]._id, marks: 71 }  // ENG110 -> A
    ];

    // Save grades (triggers pre-save to populate letter grades)
    for (let g of grades) {
      const grade = new Grade(g);
      await grade.save();
    }
    console.log('Academic Grades seeded.');

    // 5. Create Attendance Logs (Past 3 days)
    const dates = [
      new Date(Date.now() - 2 * 24 * 60 * 60 * 1000), // 2 days ago
      new Date(Date.now() - 1 * 24 * 60 * 60 * 1000), // 1 day ago
      new Date() // Today
    ];

    // Clear hours to midnight UTC
    dates.forEach(d => d.setUTCHours(0, 0, 0, 0));

    const attendanceRecords = [];
    seededStudents.forEach((student, index) => {
      dates.forEach((date, dateIdx) => {
        // Deterministic present/absent mix
        let status = 'Present';
        if (index === 0 && dateIdx === 1) status = 'Late';
        if (index === 1 && dateIdx === 0) status = 'Absent';
        if (index === 3 && dateIdx === 2) status = 'Absent';

        attendanceRecords.push({
          student: student._id,
          date,
          status
        });
      });
    });

    await Attendance.insertMany(attendanceRecords);
    console.log('Attendance logs seeded.');

    console.log('Database Seeding Completed Successfully!');
    process.exit(0);
  } catch (error) {
    console.error('Seeding error:', error);
    process.exit(1);
  }
};

seedDatabase();
