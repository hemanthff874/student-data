import React, { useState, useEffect } from 'react';
import api from '../utils/api';
import { Plus, Edit2, Trash2, BookOpen, User, CreditCard, Code, X, Check, AlertCircle } from 'lucide-react';

export default function CourseManagement() {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState('add'); // 'add' or 'edit'
  const [selectedCourse, setSelectedCourse] = useState(null);

  // Form State
  const [formData, setFormData] = useState({
    courseName: '',
    courseCode: '',
    credits: 3,
    facultyName: ''
  });

  const fetchCourses = async () => {
    setLoading(true);
    try {
      const res = await api.get('/api/courses');
      setCourses(res.data);
    } catch (err) {
      console.error(err);
      setError('Failed to fetch courses data.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCourses();
  }, []);

  const handleInputChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const openAddModal = () => {
    setModalMode('add');
    setFormData({
      courseName: '',
      courseCode: '',
      credits: 3,
      facultyName: ''
    });
    setError('');
    setIsModalOpen(true);
  };

  const openEditModal = (course) => {
    setModalMode('edit');
    setSelectedCourse(course);
    setFormData({
      courseName: course.courseName,
      courseCode: course.courseCode,
      credits: course.credits,
      facultyName: course.facultyName
    });
    setError('');
    setIsModalOpen(true);
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    setError('');

    try {
      if (modalMode === 'add') {
        await api.post('/api/courses', formData);
        setSuccess('Course registered successfully.');
      } else {
        await api.put(`/api/courses/${selectedCourse._id}`, formData);
        setSuccess('Course updated successfully.');
      }
      setIsModalOpen(false);
      fetchCourses();
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.message || 'Error processing course.');
    }
  };

  const handleDelete = async (courseId) => {
    if (window.confirm('Are you sure you want to delete this course and all student grades registered under it?')) {
      try {
        await api.delete(`/api/courses/${courseId}`);
        setSuccess('Course deleted.');
        fetchCourses();
        setTimeout(() => setSuccess(''), 3000);
      } catch (err) {
        console.error(err);
        setError('Error deleting course.');
      }
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between space-y-4 md:space-y-0">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-glow text-white">
            Curriculum Management
          </h1>
          <p className="text-slate-400 text-sm mt-1">
            Define subjects, set academic credits, and assign faculty heads.
          </p>
        </div>
        <button
          onClick={openAddModal}
          className="flex items-center space-x-2 px-5 py-3 rounded-2xl bg-violet-600 hover:bg-violet-500 text-white font-semibold text-sm shadow-[0_4px_20px_rgba(139,92,246,0.35)] transition-all duration-300 cursor-pointer"
        >
          <Plus className="h-5 w-5" />
          <span>Add New Course</span>
        </button>
      </div>

      {/* Notifications */}
      {success && (
        <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-300 text-sm flex items-center space-x-2.5">
          <Check className="h-5 w-5 flex-shrink-0" />
          <span>{success}</span>
        </div>
      )}

      {/* Courses Grid */}
      {loading ? (
        <div className="flex items-center justify-center py-20">
          <div className="w-10 h-10 border-4 border-violet-500/20 border-t-violet-500 rounded-full animate-spin"></div>
        </div>
      ) : courses.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {courses.map((course) => (
            <div 
              key={course._id} 
              className="glass-panel glass-panel-hover rounded-3xl p-6 border border-white/5 flex flex-col justify-between h-56 shadow-md"
            >
              <div>
                <div className="flex items-start justify-between">
                  <div className="p-3 bg-violet-600/10 border border-violet-500/20 rounded-2xl text-violet-400">
                    <BookOpen className="h-6 w-6" />
                  </div>
                  <span className="px-2.5 py-1 bg-slate-900 border border-slate-800 text-slate-400 rounded-full text-xs font-semibold">
                    {course.credits} Credits
                  </span>
                </div>

                <h3 className="text-lg font-bold text-slate-100 mt-4 leading-snug line-clamp-1">
                  {course.courseName}
                </h3>
                
                <div className="mt-3 space-y-1">
                  <div className="flex items-center space-x-2 text-xs text-slate-400">
                    <Code className="h-3.5 w-3.5 text-slate-500" />
                    <span className="font-mono text-slate-500">{course.courseCode}</span>
                  </div>
                  <div className="flex items-center space-x-2 text-xs text-slate-400">
                    <User className="h-3.5 w-3.5 text-slate-500" />
                    <span>{course.facultyName}</span>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center justify-end space-x-2 pt-4 border-t border-slate-900/60 mt-4">
                <button
                  onClick={() => openEditModal(course)}
                  className="p-2 rounded-xl bg-slate-900 border border-slate-800 hover:bg-slate-800 text-slate-400 hover:text-slate-200 transition-colors cursor-pointer"
                  title="Edit Course"
                >
                  <Edit2 className="h-3.5 w-3.5" />
                </button>
                <button
                  onClick={() => handleDelete(course._id)}
                  className="p-2 rounded-xl bg-rose-500/10 border border-rose-500/20 hover:bg-rose-500/20 text-rose-400 hover:text-rose-300 transition-colors cursor-pointer"
                  title="Delete Course"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>

            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-20 text-slate-500 text-sm glass-panel rounded-3xl border border-white/5">
          No courses have been added to the system yet.
        </div>
      )}

      {/* ADD / EDIT COURSE MODAL */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center px-4 bg-black/75 backdrop-blur-sm">
          <div className="relative w-full max-w-md bg-slate-950 border border-slate-800 rounded-3xl p-6 md:p-8 animate-fadeIn shadow-2xl">
            <button
              onClick={() => setIsModalOpen(false)}
              className="absolute top-5 right-5 p-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-400 hover:text-slate-200 transition-colors"
            >
              <X className="h-5 w-5" />
            </button>

            <h3 className="text-xl font-bold text-white mb-6">
              {modalMode === 'add' ? 'Create Course Module' : 'Modify Course Settings'}
            </h3>

            {error && (
              <div className="mb-5 p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-300 text-sm flex items-center space-x-2.5">
                <AlertCircle className="h-5 w-5 flex-shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleFormSubmit} className="space-y-5">
              
              {/* Name */}
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">Course Name</label>
                <input
                  type="text"
                  name="courseName"
                  value={formData.courseName}
                  onChange={handleInputChange}
                  required
                  placeholder="Database Management Systems"
                  className="w-full px-4 py-3 rounded-xl bg-slate-900 border border-slate-800 text-slate-100 placeholder-slate-600 focus:outline-none focus:border-violet-500/50 text-sm transition-all"
                />
              </div>

              {/* Code */}
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">Course Code</label>
                <input
                  type="text"
                  name="courseCode"
                  value={formData.courseCode}
                  onChange={handleInputChange}
                  required
                  placeholder="CS302"
                  className="w-full px-4 py-3 rounded-xl bg-slate-900 border border-slate-800 text-slate-100 placeholder-slate-600 focus:outline-none focus:border-violet-500/50 text-sm transition-all"
                />
              </div>

              {/* Credits */}
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">Academic Credits</label>
                <input
                  type="number"
                  name="credits"
                  value={formData.credits}
                  onChange={handleInputChange}
                  required
                  min="1"
                  max="6"
                  placeholder="4"
                  className="w-full px-4 py-3 rounded-xl bg-slate-900 border border-slate-800 text-slate-100 placeholder-slate-600 focus:outline-none focus:border-violet-500/50 text-sm transition-all"
                />
              </div>

              {/* Faculty */}
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">Faculty Head</label>
                <input
                  type="text"
                  name="facultyName"
                  value={formData.facultyName}
                  onChange={handleInputChange}
                  required
                  placeholder="Dr. Edgar F. Codd"
                  className="w-full px-4 py-3 rounded-xl bg-slate-900 border border-slate-800 text-slate-100 placeholder-slate-600 focus:outline-none focus:border-violet-500/50 text-sm transition-all"
                />
              </div>

              {/* Submit Buttons */}
              <div className="flex items-center justify-end space-x-3 pt-4 border-t border-slate-900">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-5 py-3 rounded-xl bg-slate-900 border border-slate-800 hover:bg-slate-800 text-slate-400 hover:text-slate-200 text-xs font-semibold transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-3 rounded-xl bg-violet-600 hover:bg-violet-500 text-white text-xs font-semibold transition-all shadow-[0_4px_15px_rgba(139,92,246,0.3)] cursor-pointer"
                >
                  Save Course
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

    </div>
  );
}
