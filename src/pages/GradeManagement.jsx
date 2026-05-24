import React, { useState, useEffect } from 'react';
import api from '../utils/api';
import { 
  GraduationCap, 
  CheckCircle2, 
  Calendar,
  Save, 
  Check, 
  AlertCircle,
  FileSpreadsheet,
  Clock
} from 'lucide-react';

export default function GradeManagement() {
  const [activeTab, setActiveTab] = useState('grades'); // 'grades' or 'attendance'
  const [courses, setCourses] = useState([]);
  const [students, setStudents] = useState([]);
  const [selectedCourseId, setSelectedCourseId] = useState('');
  
  // Loading & logs state
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Grades entry local state: mapping studentId -> marks
  const [marksState, setMarksState] = useState({});
  const [savedGrades, setSavedGrades] = useState({}); // studentId -> { marks, letterGrade }

  // Attendance entry local state: Date & mapping studentId -> 'Present'|'Absent'|'Late'
  const [attendanceDate, setAttendanceDate] = useState(new Date().toISOString().split('T')[0]);
  const [attendanceState, setAttendanceState] = useState({});

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const [coursesRes, studentsRes] = await Promise.all([
          api.get('/api/courses'),
          api.get('/api/students')
        ]);
        setCourses(coursesRes.data);
        setStudents(studentsRes.data);

        if (coursesRes.data.length > 0) {
          setSelectedCourseId(coursesRes.data[0]._id);
        }
      } catch (err) {
        console.error(err);
        setError('Failed to initialize student and course lists.');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  // Fetch grades whenever the course changes
  useEffect(() => {
    const fetchCourseGrades = async () => {
      if (!selectedCourseId) return;
      try {
        const res = await api.get('/api/grades');
        const filtered = res.data.filter(g => g.course?._id === selectedCourseId);
        
        const marksMap = {};
        const gradesMap = {};
        filtered.forEach(g => {
          if (g.student) {
            marksMap[g.student._id] = g.marks;
            gradesMap[g.student._id] = { marks: g.marks, grade: g.grade };
          }
        });
        
        setMarksState(marksMap);
        setSavedGrades(gradesMap);
      } catch (err) {
        console.error(err);
      }
    };
    fetchCourseGrades();
  }, [selectedCourseId]);

  // Fetch attendance records when date changes
  useEffect(() => {
    const fetchDailyAttendance = async () => {
      try {
        const res = await api.get(`/api/attendance?date=${attendanceDate}`);
        const attendanceMap = {};
        
        // Default everyone to present on first load
        students.forEach(s => {
          attendanceMap[s._id] = 'Present';
        });

        res.data.forEach(log => {
          if (log.student) {
            attendanceMap[log.student._id] = log.status;
          }
        });

        setAttendanceState(attendanceMap);
      } catch (err) {
        console.error(err);
      }
    };

    if (students.length > 0) {
      fetchDailyAttendance();
    }
  }, [attendanceDate, students]);

  const handleMarksChange = (studentId, value) => {
    setMarksState({ ...marksState, [studentId]: value });
  };

  const handleGradeSubmit = async (studentId) => {
    const marksValue = marksState[studentId];
    if (marksValue === undefined || marksValue === '') {
      setError('Please enter numeric marks first');
      return;
    }

    const marks = Number(marksValue);
    if (isNaN(marks) || marks < 0 || marks > 100) {
      setError('Marks must be a value between 0 and 100');
      return;
    }

    setError('');
    setActionLoading(true);
    try {
      const res = await api.post('/api/grades', {
        studentId,
        courseId: selectedCourseId,
        marks
      });

      setSavedGrades({
        ...savedGrades,
        [studentId]: { marks: res.data.marks, grade: res.data.grade }
      });
      setSuccess(`Grade updated for ${res.data.student.name}`);
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.message || 'Error updating marks');
    } finally {
      setActionLoading(false);
    }
  };

  const handleAttendanceChange = (studentId, status) => {
    setAttendanceState({ ...attendanceState, [studentId]: status });
  };

  const handleAttendanceSubmit = async () => {
    setError('');
    setActionLoading(true);
    try {
      const records = Object.entries(attendanceState).map(([studentId, status]) => ({
        studentId,
        status
      }));

      await api.post('/api/attendance/bulk', {
        records,
        date: attendanceDate
      });

      setSuccess('Attendance logs updated successfully.');
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      console.error(err);
      setError('Error uploading attendance data');
    } finally {
      setActionLoading(false);
    }
  };

  const getGradeColor = (g) => {
    switch (g) {
      case 'O': return 'text-violet-400 bg-violet-500/10 border-violet-500/20';
      case 'A+': case 'A': return 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20';
      case 'B+': case 'B': return 'text-blue-400 bg-blue-500/10 border-blue-500/20';
      case 'C': return 'text-amber-400 bg-amber-500/10 border-amber-500/20';
      default: return 'text-rose-400 bg-rose-500/10 border-rose-500/20';
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="w-10 h-10 border-4 border-violet-500/20 border-t-violet-500 rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight text-glow text-white">
          Registry Entries
        </h1>
        <p className="text-slate-400 text-sm mt-1">
          Input student exam marks and log attendance sheets.
        </p>
      </div>

      {/* Tabs Selector */}
      <div className="flex space-x-2.5 p-1 bg-slate-900 border border-slate-800 rounded-2xl w-fit">
        <button
          onClick={() => setActiveTab('grades')}
          className={`flex items-center space-x-2 px-5 py-2.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
            activeTab === 'grades' 
              ? 'bg-violet-600 text-white shadow-md' 
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <GraduationCap className="h-4 w-4" />
          <span>Grades Entry</span>
        </button>
        <button
          onClick={() => setActiveTab('attendance')}
          className={`flex items-center space-x-2 px-5 py-2.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
            activeTab === 'attendance' 
              ? 'bg-violet-600 text-white shadow-md' 
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <CheckCircle2 className="h-4 w-4" />
          <span>Attendance Logger</span>
        </button>
      </div>

      {/* Notifications */}
      {error && (
        <div className="p-4 rounded-2xl bg-rose-500/10 border border-rose-500/20 text-rose-300 text-sm flex items-center space-x-2.5">
          <AlertCircle className="h-5 w-5 flex-shrink-0" />
          <span>{error}</span>
        </div>
      )}
      {success && (
        <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-300 text-sm flex items-center space-x-2.5">
          <Check className="h-5 w-5 flex-shrink-0" />
          <span>{success}</span>
        </div>
      )}

      {/* Tab Contents */}
      <div className="glass-panel rounded-3xl border border-white/5 p-6 space-y-6">
        
        {/* GRADES TAB */}
        {activeTab === 'grades' && (
          <div className="space-y-6">
            
            {/* Course Selector bar */}
            <div className="flex flex-col md:flex-row md:items-center space-y-3 md:space-y-0 md:space-x-4 p-4 bg-slate-950/40 border border-slate-900 rounded-2xl">
              <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider md:mt-0.5">Selected Module:</label>
              <select
                value={selectedCourseId}
                onChange={(e) => setSelectedCourseId(e.target.value)}
                className="flex-1 max-w-md px-4 py-2.5 rounded-xl bg-slate-900 border border-slate-800 text-slate-200 focus:outline-none focus:border-violet-500/50 text-sm"
              >
                {courses.map(course => (
                  <option key={course._id} value={course._id}>
                    {course.courseCode} - {course.courseName}
                  </option>
                ))}
              </select>
            </div>

            {/* Students Grades List */}
            <div className="overflow-x-auto">
              {students.length > 0 ? (
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-900 text-slate-500 text-[10px] font-bold uppercase tracking-wider">
                      <th className="pb-3 pl-2">Student Name</th>
                      <th className="pb-3">Roll Number</th>
                      <th className="pb-3">Marks (0-100)</th>
                      <th className="pb-3 text-center">Auto Grade</th>
                      <th className="pb-3 pr-2 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-900/40">
                    {students.map((student) => {
                      const saved = savedGrades[student._id];
                      return (
                        <tr key={student._id} className="text-slate-300 hover:bg-slate-900/10 transition-colors">
                          <td className="py-4 pl-2 font-semibold text-sm">{student.name}</td>
                          <td className="py-4 font-mono text-xs text-slate-400">{student.rollNumber}</td>
                          <td className="py-4">
                            <input
                              type="number"
                              min="0"
                              max="100"
                              placeholder="Input marks"
                              value={marksState[student._id] !== undefined ? marksState[student._id] : ''}
                              onChange={(e) => handleMarksChange(student._id, e.target.value)}
                              className="w-28 px-3 py-1.5 rounded-xl bg-slate-900 border border-slate-800 text-slate-100 placeholder-slate-600 focus:outline-none focus:border-violet-500/50 text-sm transition-all"
                            />
                          </td>
                          <td className="py-4 text-center">
                            {saved ? (
                              <span className={`px-3 py-1 rounded-full border text-xs font-bold ${getGradeColor(saved.grade)} shadow-[0_0_10px_rgba(0,0,0,0.2)]`}>
                                {saved.grade}
                              </span>
                            ) : (
                              <span className="text-slate-600 text-xs italic">Ungraded</span>
                            )}
                          </td>
                          <td className="py-4 pr-2 text-right">
                            <button
                              onClick={() => handleGradeSubmit(student._id)}
                              disabled={actionLoading}
                              className="inline-flex items-center space-x-1.5 px-4 py-2 rounded-xl bg-violet-600/10 hover:bg-violet-600 border border-violet-500/20 hover:border-transparent text-violet-400 hover:text-white text-xs font-bold transition-all cursor-pointer disabled:opacity-50"
                            >
                              <Save className="h-3.5 w-3.5" />
                              <span>Submit</span>
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              ) : (
                <p className="text-slate-500 text-sm text-center py-6">Please add students to registration directory first</p>
              )}
            </div>

          </div>
        )}

        {/* ATTENDANCE TAB */}
        {activeTab === 'attendance' && (
          <div className="space-y-6">
            
            {/* Date selector and submit button */}
            <div className="flex flex-col md:flex-row md:items-center md:justify-between space-y-4 md:space-y-0 p-4 bg-slate-950/40 border border-slate-900 rounded-2xl">
              <div className="flex items-center space-x-3.5">
                <Calendar className="h-5 w-5 text-violet-400" />
                <input
                  type="date"
                  value={attendanceDate}
                  onChange={(e) => setAttendanceDate(e.target.value)}
                  className="px-4 py-2 rounded-xl bg-slate-900 border border-slate-800 text-slate-200 focus:outline-none focus:border-violet-500/50 text-sm"
                />
              </div>
              <button
                onClick={handleAttendanceSubmit}
                disabled={actionLoading || students.length === 0}
                className="flex items-center space-x-2 px-5 py-2.5 rounded-xl bg-violet-600 hover:bg-violet-500 text-white text-xs font-bold shadow-[0_4px_15px_rgba(139,92,246,0.3)] transition-all cursor-pointer disabled:opacity-50"
              >
                <Save className="h-4 w-4" />
                <span>Save Roster logs</span>
              </button>
            </div>

            {/* Attendance checklist table */}
            <div className="overflow-x-auto">
              {students.length > 0 ? (
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-900 text-slate-500 text-[10px] font-bold uppercase tracking-wider">
                      <th className="pb-3 pl-2">Student</th>
                      <th className="pb-3">Roll Number</th>
                      <th className="pb-3 pr-2 text-right">Attendance Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-900/40">
                    {students.map((student) => {
                      const activeStatus = attendanceState[student._id] || 'Present';
                      return (
                        <tr key={student._id} className="text-slate-300 hover:bg-slate-900/10 transition-colors">
                          <td className="py-4 pl-2 font-semibold text-sm">{student.name}</td>
                          <td className="py-4 font-mono text-xs text-slate-400">{student.rollNumber}</td>
                          <td className="py-4 pr-2 text-right">
                            
                            <div className="inline-flex p-1 bg-slate-950 border border-slate-900 rounded-xl space-x-1">
                              {['Present', 'Absent', 'Late'].map((status) => {
                                const active = activeStatus === status;
                                let colorClass = '';
                                if (active) {
                                  if (status === 'Present') colorClass = 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30';
                                  if (status === 'Absent') colorClass = 'bg-rose-500/20 text-rose-400 border-rose-500/30';
                                  if (status === 'Late') colorClass = 'bg-amber-500/20 text-amber-400 border-amber-500/30';
                                } else {
                                  colorClass = 'text-slate-500 hover:text-slate-300';
                                }

                                return (
                                  <button
                                    key={status}
                                    onClick={() => handleAttendanceChange(student._id, status)}
                                    className={`px-3 py-1.5 rounded-lg text-[10px] font-bold uppercase border transition-all cursor-pointer ${
                                      active ? `${colorClass} shadow-sm` : 'border-transparent'
                                    }`}
                                  >
                                    {status}
                                  </button>
                                );
                              })}
                            </div>

                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              ) : (
                <p className="text-slate-500 text-sm text-center py-6">Please add students to registration directory first</p>
              )}
            </div>

          </div>
        )}

      </div>
    </div>
  );
}
