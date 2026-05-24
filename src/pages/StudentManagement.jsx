import React, { useState, useEffect } from 'react';
import api from '../utils/api';
import { 
  Plus, 
  Search, 
  Edit2, 
  Trash2, 
  QrCode, 
  Upload, 
  X, 
  UserPlus, 
  AlertCircle,
  FileSpreadsheet,
  Download,
  Check,
  User
} from 'lucide-react';

export default function StudentManagement() {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  
  // Search & Filters state
  const [search, setSearch] = useState('');
  const [departmentFilter, setDepartmentFilter] = useState('');
  const [semesterFilter, setSemesterFilter] = useState('');

  // Modal States
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isQrModalOpen, setIsQrModalOpen] = useState(false);
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [modalMode, setModalMode] = useState('add'); // 'add' or 'edit'

  // Form State
  const [formData, setFormData] = useState({
    name: '',
    rollNumber: '',
    phone: '',
    email: '',
    department: 'Computer Science',
    semester: 'Semester 1',
    address: '',
    parentName: '',
    parentPhone: ''
  });
  const [photoFile, setPhotoFile] = useState(null);
  const [photoPreview, setPhotoPreview] = useState('');

  // Departments list for consistent filters
  const departments = [
    'Computer Science',
    'Electrical Engineering',
    'Mechanical Engineering',
    'Civil Engineering',
    'Information Technology',
    'Business Administration'
  ];

  const semesters = [
    'Semester 1', 'Semester 2', 'Semester 3', 'Semester 4',
    'Semester 5', 'Semester 6', 'Semester 7', 'Semester 8'
  ];

  const fetchStudents = async () => {
    setLoading(true);
    try {
      const params = {};
      if (search) params.search = search;
      if (departmentFilter) params.department = departmentFilter;
      if (semesterFilter) params.semester = semesterFilter;

      const res = await api.get('/api/students', { params });
      setStudents(res.data);
    } catch (err) {
      console.error(err);
      setError('Failed to fetch student database.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStudents();
  }, [search, departmentFilter, semesterFilter]);

  const handleInputChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setPhotoFile(file);
      setPhotoPreview(URL.createObjectURL(file));
    }
  };

  const openAddModal = () => {
    setModalMode('add');
    setFormData({
      name: '',
      rollNumber: '',
      phone: '',
      email: '',
      department: 'Computer Science',
      semester: 'Semester 1',
      address: '',
      parentName: '',
      parentPhone: ''
    });
    setPhotoFile(null);
    setPhotoPreview('');
    setError('');
    setIsModalOpen(true);
  };

  const openEditModal = (student) => {
    setModalMode('edit');
    setSelectedStudent(student);
    setFormData({
      name: student.name,
      rollNumber: student.rollNumber,
      phone: student.phone,
      email: student.email,
      department: student.department,
      semester: student.semester,
      address: student.address,
      parentName: student.parentDetails?.name || '',
      parentPhone: student.parentDetails?.phone || ''
    });
    setPhotoFile(null);
    setPhotoPreview(student.photoUrl || '');
    setError('');
    setIsModalOpen(true);
  };

  const openQrModal = (student) => {
    setSelectedStudent(student);
    setIsQrModalOpen(true);
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    setError('');

    // Prepare multipart data
    const data = new FormData();
    Object.keys(formData).forEach(key => {
      data.append(key, formData[key]);
    });
    if (photoFile) {
      data.append('photo', photoFile);
    }

    try {
      if (modalMode === 'add') {
        await api.post('/api/students', data, {
          headers: { 'Content-Type': 'multipart/form-data' }
        });
        setSuccess('Student registered successfully.');
      } else {
        await api.put(`/api/students/${selectedStudent._id}`, data, {
          headers: { 'Content-Type': 'multipart/form-data' }
        });
        setSuccess('Student profile updated.');
      }
      setIsModalOpen(false);
      fetchStudents();
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.message || 'Error processing request.');
    }
  };

  const handleDelete = async (studentId) => {
    if (window.confirm('Are you sure you want to delete this student and all their academic records?')) {
      try {
        await api.delete(`/api/students/${studentId}`);
        setSuccess('Student profile deleted.');
        fetchStudents();
        setTimeout(() => setSuccess(''), 3000);
      } catch (err) {
        console.error(err);
        setError('Error deleting student.');
      }
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between space-y-4 md:space-y-0">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-glow text-white">
            Student Register
          </h1>
          <p className="text-slate-400 text-sm mt-1">
            Browse, manage, and edit profiles in the database.
          </p>
        </div>
        <button
          onClick={openAddModal}
          className="flex items-center space-x-2 px-5 py-3 rounded-2xl bg-violet-600 hover:bg-violet-500 text-white font-semibold text-sm shadow-[0_4px_20px_rgba(139,92,246,0.35)] transition-all duration-300 cursor-pointer"
        >
          <UserPlus className="h-5 w-5" />
          <span>Register Student</span>
        </button>
      </div>

      {/* Notifications */}
      {success && (
        <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-300 text-sm flex items-center space-x-2.5">
          <Check className="h-5 w-5 flex-shrink-0" />
          <span>{success}</span>
        </div>
      )}

      {/* Search & Filter Toolbar */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 p-4 glass-panel rounded-2xl border border-white/5">
        
        {/* Search */}
        <div className="md:col-span-2 relative">
          <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-500">
            <Search className="h-4 w-4" />
          </div>
          <input
            type="text"
            placeholder="Search by name, roll number, email..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-3 rounded-xl bg-slate-900/60 border border-slate-800/80 text-slate-100 placeholder-slate-500 focus:outline-none focus:border-violet-500/50 text-sm transition-all"
          />
        </div>

        {/* Dept filter */}
        <div>
          <select
            value={departmentFilter}
            onChange={(e) => setDepartmentFilter(e.target.value)}
            className="w-full px-4 py-3 rounded-xl bg-slate-900/60 border border-slate-800/80 text-slate-300 focus:outline-none focus:border-violet-500/50 text-sm transition-all"
          >
            <option value="">All Departments</option>
            {departments.map((dept) => (
              <option key={dept} value={dept}>{dept}</option>
            ))}
          </select>
        </div>

        {/* Sem filter */}
        <div>
          <select
            value={semesterFilter}
            onChange={(e) => setSemesterFilter(e.target.value)}
            className="w-full px-4 py-3 rounded-xl bg-slate-900/60 border border-slate-800/80 text-slate-300 focus:outline-none focus:border-violet-500/50 text-sm transition-all"
          >
            <option value="">All Semesters</option>
            {semesters.map((sem) => (
              <option key={sem} value={sem}>{sem}</option>
            ))}
          </select>
        </div>

      </div>

      {/* Main Student Table */}
      <div className="glass-panel rounded-3xl border border-white/5 overflow-hidden">
        <div className="overflow-x-auto">
          {loading ? (
            <div className="flex items-center justify-center py-20">
              <div className="w-10 h-10 border-4 border-violet-500/20 border-t-violet-500 rounded-full animate-spin"></div>
            </div>
          ) : students.length > 0 ? (
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-900 bg-slate-950/20 text-slate-500 text-[11px] font-bold uppercase tracking-wider">
                  <th className="py-4 px-6">Student info</th>
                  <th className="py-4 px-6">Roll Number</th>
                  <th className="py-4 px-6">Contact / Parent</th>
                  <th className="py-4 px-6">Department</th>
                  <th className="py-4 px-6">Semester</th>
                  <th className="py-4 px-6 text-center">ID Card</th>
                  <th className="py-4 px-6 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-900/40">
                {students.map((student) => (
                  <tr key={student._id} className="hover:bg-slate-900/10 transition-colors text-slate-300">
                    
                    {/* Info */}
                    <td className="py-4 px-6 flex items-center space-x-3.5">
                      <div className="h-10 w-10 rounded-xl bg-slate-900 border border-slate-800 overflow-hidden flex-shrink-0 flex items-center justify-center font-bold text-sm text-violet-400">
                        {student.photoUrl ? (
                          <img src={student.photoUrl} alt="" className="h-full w-full object-cover" />
                        ) : (
                          <User className="h-5 w-5" />
                        )}
                      </div>
                      <div>
                        <h4 className="font-bold text-sm text-slate-200">{student.name}</h4>
                        <p className="text-xs text-slate-500">{student.email}</p>
                      </div>
                    </td>

                    {/* Roll */}
                    <td className="py-4 px-6 font-mono text-sm text-slate-400">
                      {student.rollNumber}
                    </td>

                    {/* Phone / Parent */}
                    <td className="py-4 px-6 text-xs text-slate-400 space-y-0.5">
                      <div><span className="text-slate-500">Ph:</span> {student.phone}</div>
                      <div><span className="text-slate-500">Parent:</span> {student.parentDetails?.name} ({student.parentDetails?.phone})</div>
                    </td>

                    {/* Dept */}
                    <td className="py-4 px-6 text-sm text-slate-400">
                      {student.department}
                    </td>

                    {/* Sem */}
                    <td className="py-4 px-6 text-sm text-slate-400">
                      <span className="px-2.5 py-1 bg-slate-900 border border-slate-800 text-slate-400 rounded-full text-xs font-semibold">
                        {student.semester}
                      </span>
                    </td>

                    {/* ID Card (QR code) */}
                    <td className="py-4 px-6 text-center">
                      <button
                        onClick={() => openQrModal(student)}
                        className="p-2 rounded-xl bg-violet-600/10 hover:bg-violet-600/20 text-violet-400 border border-violet-500/20 hover:border-violet-500/40 transition-all duration-300 cursor-pointer"
                        title="View Student QR ID Card"
                      >
                        <QrCode className="h-4 w-4" />
                      </button>
                    </td>

                    {/* Actions */}
                    <td className="py-4 px-6 text-right">
                      <div className="flex items-center justify-end space-x-2.5">
                        <button
                          onClick={() => openEditModal(student)}
                          className="p-2.5 rounded-xl bg-slate-900 border border-slate-800 hover:bg-slate-800 text-slate-400 hover:text-slate-200 transition-colors cursor-pointer"
                          title="Edit Profile"
                        >
                          <Edit2 className="h-3.5 w-3.5" />
                        </button>
                        <button
                          onClick={() => handleDelete(student._id)}
                          className="p-2.5 rounded-xl bg-rose-500/10 border border-rose-500/20 hover:bg-rose-500/20 text-rose-400 hover:text-rose-300 transition-colors cursor-pointer"
                          title="Delete Student"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>

                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <div className="text-center py-16 text-slate-500 text-sm">
              No students found in the database.
            </div>
          )}
        </div>
      </div>

      {/* ADD / EDIT STUDENT MODAL */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center px-4 bg-black/75 backdrop-blur-sm overflow-y-auto">
          <div className="relative w-full max-w-2xl bg-slate-950 border border-slate-800 rounded-3xl p-6 md:p-8 max-h-[90vh] overflow-y-auto animate-fadeIn shadow-2xl">
            <button
              onClick={() => setIsModalOpen(false)}
              className="absolute top-5 right-5 p-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-400 hover:text-slate-200 transition-colors"
            >
              <X className="h-5 w-5" />
            </button>

            <h3 className="text-xl font-bold text-white mb-6">
              {modalMode === 'add' ? 'Register New Student' : 'Modify Student Profile'}
            </h3>

            {error && (
              <div className="mb-5 p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-300 text-sm flex items-center space-x-2.5">
                <AlertCircle className="h-5 w-5 flex-shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleFormSubmit} className="space-y-6">
              
              {/* Photo Upload Section */}
              <div className="flex flex-col md:flex-row items-center space-y-4 md:space-y-0 md:space-x-6 pb-6 border-b border-slate-900">
                <div className="h-24 w-24 rounded-2xl bg-slate-900 border border-slate-800 overflow-hidden flex items-center justify-center text-slate-600 font-bold text-2xl">
                  {photoPreview ? (
                    <img src={photoPreview} alt="Preview" className="h-full w-full object-cover" />
                  ) : (
                    <User className="h-10 w-10 text-slate-500" />
                  )}
                </div>
                <div className="flex-1 text-center md:text-left">
                  <span className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">Student Photo</span>
                  <label className="inline-flex items-center space-x-2 px-4 py-2.5 rounded-xl bg-slate-900 border border-slate-800 hover:bg-slate-800 text-slate-300 text-xs font-bold transition-all cursor-pointer">
                    <Upload className="h-4 w-4" />
                    <span>Upload Image</span>
                    <input 
                      type="file" 
                      accept="image/*" 
                      onChange={handleFileChange} 
                      className="hidden" 
                    />
                  </label>
                  <span className="block text-[10px] text-slate-500 mt-1.5">Max size: 5MB (PNG, JPG, WEBP)</span>
                </div>
              </div>

              {/* Input grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                
                {/* Name */}
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">Full Name</label>
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleInputChange}
                    required
                    placeholder="Jane Doe"
                    className="w-full px-4 py-3 rounded-xl bg-slate-900 border border-slate-800 text-slate-100 placeholder-slate-600 focus:outline-none focus:border-violet-500/50 text-sm transition-all"
                  />
                </div>

                {/* Roll */}
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">Roll Number</label>
                  <input
                    type="text"
                    name="rollNumber"
                    value={formData.rollNumber}
                    onChange={handleInputChange}
                    required
                    placeholder="CS202601"
                    className="w-full px-4 py-3 rounded-xl bg-slate-900 border border-slate-800 text-slate-100 placeholder-slate-600 focus:outline-none focus:border-violet-500/50 text-sm transition-all"
                  />
                </div>

                {/* Email */}
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">Email Address</label>
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleInputChange}
                    required
                    placeholder="jane.doe@school.com"
                    className="w-full px-4 py-3 rounded-xl bg-slate-900 border border-slate-800 text-slate-100 placeholder-slate-600 focus:outline-none focus:border-violet-500/50 text-sm transition-all"
                  />
                </div>

                {/* Phone */}
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">Phone Number</label>
                  <input
                    type="tel"
                    name="phone"
                    value={formData.phone}
                    onChange={handleInputChange}
                    required
                    placeholder="9876543210"
                    className="w-full px-4 py-3 rounded-xl bg-slate-900 border border-slate-800 text-slate-100 placeholder-slate-600 focus:outline-none focus:border-violet-500/50 text-sm transition-all"
                  />
                </div>

                {/* Department */}
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">Department</label>
                  <select
                    name="department"
                    value={formData.department}
                    onChange={handleInputChange}
                    className="w-full px-4 py-3 rounded-xl bg-slate-900 border border-slate-800 text-slate-300 focus:outline-none focus:border-violet-500/50 text-sm transition-all"
                  >
                    {departments.map((dept) => (
                      <option key={dept} value={dept}>{dept}</option>
                    ))}
                  </select>
                </div>

                {/* Semester */}
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">Semester</label>
                  <select
                    name="semester"
                    value={formData.semester}
                    onChange={handleInputChange}
                    className="w-full px-4 py-3 rounded-xl bg-slate-900 border border-slate-800 text-slate-300 focus:outline-none focus:border-violet-500/50 text-sm transition-all"
                  >
                    {semesters.map((sem) => (
                      <option key={sem} value={sem}>{sem}</option>
                    ))}
                  </select>
                </div>

                {/* Parent Name */}
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">Parent / Guardian Name</label>
                  <input
                    type="text"
                    name="parentName"
                    value={formData.parentName}
                    onChange={handleInputChange}
                    required
                    placeholder="John Doe"
                    className="w-full px-4 py-3 rounded-xl bg-slate-900 border border-slate-800 text-slate-100 placeholder-slate-600 focus:outline-none focus:border-violet-500/50 text-sm transition-all"
                  />
                </div>

                {/* Parent Phone */}
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">Parent Contact Phone</label>
                  <input
                    type="tel"
                    name="parentPhone"
                    value={formData.parentPhone}
                    onChange={handleInputChange}
                    required
                    placeholder="9876543211"
                    className="w-full px-4 py-3 rounded-xl bg-slate-900 border border-slate-800 text-slate-100 placeholder-slate-600 focus:outline-none focus:border-violet-500/50 text-sm transition-all"
                  />
                </div>

              </div>

              {/* Address */}
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">Residential Address</label>
                <textarea
                  name="address"
                  value={formData.address}
                  onChange={handleInputChange}
                  required
                  rows="3"
                  placeholder="123 University Lane, Campus Town..."
                  className="w-full px-4 py-3 rounded-xl bg-slate-900 border border-slate-800 text-slate-100 placeholder-slate-600 focus:outline-none focus:border-violet-500/50 text-sm transition-all resize-none"
                ></textarea>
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
                  Save Profile
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

      {/* STUDENT QR CODE ID CARD MODAL */}
      {isQrModalOpen && selectedStudent && (
        <div className="fixed inset-0 z-50 flex items-center justify-center px-4 bg-black/75 backdrop-blur-sm">
          <div className="relative w-full max-w-sm bg-gradient-to-b from-slate-900 to-slate-950 border border-slate-800 rounded-3xl p-6 text-center animate-fadeIn shadow-2xl">
            <button
              onClick={() => setIsQrModalOpen(false)}
              className="absolute top-4 right-4 p-2 rounded-xl bg-slate-900/60 hover:bg-slate-800 text-slate-400 hover:text-slate-200 transition-colors"
            >
              <X className="h-4 w-4" />
            </button>

            {/* ID Card Graphic header */}
            <div className="mb-4 text-xs font-bold text-slate-500 tracking-widest uppercase">Student Identity Card</div>
            
            {/* Profile Avatar */}
            <div className="mx-auto h-20 w-20 rounded-full border-2 border-violet-500 overflow-hidden mb-3 bg-slate-800 flex items-center justify-center text-slate-600 font-bold">
              {selectedStudent.photoUrl ? (
                <img src={selectedStudent.photoUrl} alt="" className="h-full w-full object-cover" />
              ) : (
                <User className="h-8 w-8 text-slate-500" />
              )}
            </div>

            <h3 className="text-lg font-bold text-white leading-tight">{selectedStudent.name}</h3>
            <p className="text-xs font-mono text-violet-400 mt-1">{selectedStudent.rollNumber}</p>
            
            <div className="my-5 p-4 bg-white rounded-2xl inline-block shadow-lg border border-slate-100">
              {selectedStudent.qrCode ? (
                <img 
                  src={selectedStudent.qrCode} 
                  alt="Student ID QR Code" 
                  className="h-40 w-40 object-contain mx-auto" 
                />
              ) : (
                <div className="h-40 w-40 flex items-center justify-center text-slate-400 text-xs">No QR Code generated</div>
              )}
            </div>

            <div className="space-y-1.5 text-xs text-slate-400 border-t border-slate-900/80 pt-4 text-left">
              <div><span className="font-semibold text-slate-500">Dept:</span> {selectedStudent.department}</div>
              <div><span className="font-semibold text-slate-500">Sem:</span> {selectedStudent.semester}</div>
              <div><span className="font-semibold text-slate-500">Email:</span> {selectedStudent.email}</div>
            </div>

            <button
              onClick={() => {
                const link = document.createElement('a');
                link.href = selectedStudent.qrCode;
                link.download = `QR_${selectedStudent.rollNumber}.png`;
                link.click();
              }}
              className="mt-6 w-full py-2.5 px-4 rounded-xl bg-violet-600 hover:bg-violet-500 text-white font-semibold text-xs transition-colors flex items-center justify-center space-x-2 cursor-pointer shadow-md"
            >
              <Download className="h-4 w-4" />
              <span>Download QR Image</span>
            </button>
          </div>
        </div>
      )}

    </div>
  );
}
