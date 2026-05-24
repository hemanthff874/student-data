import React, { useState, useEffect } from 'react';
import api from '../utils/api';
import { FileSpreadsheet, FileDown, Search, ArrowUpRight, Check, AlertCircle } from 'lucide-react';
import { utils, write } from 'xlsx';
import { saveAs } from 'file-saver';
import jsPDF from 'jspdf';
import 'jspdf-autotable';

export default function Results() {
  const [students, setStudents] = useState([]);
  const [courses, setCourses] = useState([]);
  const [grades, setGrades] = useState([]);
  
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  // Search & Filter
  const [search, setSearch] = useState('');
  const [semesterFilter, setSemesterFilter] = useState('');

  useEffect(() => {
    const fetchReportsData = async () => {
      setLoading(true);
      try {
        const [studentsRes, coursesRes, gradesRes] = await Promise.all([
          api.get('/api/students'),
          api.get('/api/courses'),
          api.get('/api/grades')
        ]);
        setStudents(studentsRes.data);
        setCourses(coursesRes.data);
        setGrades(gradesRes.data);
      } catch (err) {
        console.error(err);
        setError('Failed to fetch grades ledger.');
      } finally {
        setLoading(false);
      }
    };
    fetchReportsData();
  }, []);

  const semesters = [
    'Semester 1', 'Semester 2', 'Semester 3', 'Semester 4',
    'Semester 5', 'Semester 6', 'Semester 7', 'Semester 8'
  ];

  // Helper to map letter grade to scale point
  const getGradePoint = (letter) => {
    switch (letter) {
      case 'O': return 10;
      case 'A+': return 9;
      case 'A': return 8;
      case 'B+': return 7;
      case 'B': return 6;
      case 'C': return 5;
      case 'F': default: return 0;
    }
  };

  // Compile transcripts for rendering & exporting
  const compiledTranscripts = students.map(student => {
    const studentGrades = grades.filter(g => g.student?._id === student._id);
    
    let totalCredits = 0;
    let earnedPoints = 0;
    const courseGradesMap = {};

    studentGrades.forEach(g => {
      if (g.course) {
        const credits = g.course.credits;
        const gp = getGradePoint(g.grade);
        totalCredits += credits;
        earnedPoints += (gp * credits);
        courseGradesMap[g.course.courseCode] = {
          marks: g.marks,
          grade: g.grade
        };
      }
    });

    const gpa = totalCredits > 0 ? (earnedPoints / totalCredits).toFixed(2) : 'N/A';

    return {
      id: student._id,
      name: student.name,
      rollNumber: student.rollNumber,
      department: student.department,
      semester: student.semester,
      grades: courseGradesMap,
      gpa,
      totalCredits
    };
  }).filter(t => {
    const matchesSearch = t.name.toLowerCase().includes(search.toLowerCase()) || 
                          t.rollNumber.toLowerCase().includes(search.toLowerCase());
    const matchesSemester = semesterFilter ? t.semester === semesterFilter : true;
    return matchesSearch && matchesSemester;
  });

  // Export to Excel using SheetJS
  const handleExportExcel = () => {
    try {
      // Build rows
      const rows = compiledTranscripts.map(t => {
        const row = {
          'Roll Number': t.rollNumber,
          'Student Name': t.name,
          'Department': t.department,
          'Semester': t.semester,
          'GPA': t.gpa === 'N/A' ? '' : Number(t.gpa)
        };

        // Add dynamically course grades
        courses.forEach(c => {
          const entry = t.grades[c.courseCode];
          row[`${c.courseName} (${c.courseCode})`] = entry ? `${entry.marks} (${entry.grade})` : 'N/A';
        });

        return row;
      });

      const ws = utils.json_to_sheet(rows);
      const wb = utils.book_new();
      utils.book_append_sheet(wb, ws, 'Results Sheet');
      
      const excelBuffer = write(wb, { bookType: 'xlsx', type: 'array' });
      const data = new Blob([excelBuffer], { type: 'application/octet-stream' });
      saveAs(data, `Student_Results_${new Date().toISOString().split('T')[0]}.xlsx`);
    } catch (err) {
      console.error(err);
      setError('Excel export failed.');
    }
  };

  // Export to PDF using jsPDF + jsPDF-autotable
  const handleExportPDF = () => {
    try {
      const doc = new jsPDF('l', 'mm', 'a4'); // landscape
      
      // Title Section
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(18);
      doc.setTextColor(15, 23, 42); // dark slate
      doc.text('ACADEMY DATABASE MANAGEMENT SYSTEM', 14, 18);
      
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(10);
      doc.setTextColor(100, 116, 139);
      doc.text(`Official Academic Report Ledger - Generated on ${new Date().toLocaleDateString()}`, 14, 23);

      // Define table structure
      const headers = [['Roll No', 'Name', 'Department', 'Semester', 'GPA']];
      
      // Dynamic course headings in pdf
      const courseCodeList = courses.map(c => c.courseCode);
      headers[0].push(...courseCodeList);

      const tableData = compiledTranscripts.map(t => {
        const row = [t.rollNumber, t.name, t.department, t.semester, t.gpa];
        
        courses.forEach(c => {
          const entry = t.grades[c.courseCode];
          row.push(entry ? `${entry.marks} (${entry.grade})` : '-');
        });
        
        return row;
      });

      doc.autoTable({
        startY: 28,
        head: headers,
        body: tableData,
        theme: 'striped',
        styles: { fontSize: 8, cellPadding: 2.5 },
        headStyles: { fillColor: [99, 102, 241], textColor: [255, 255, 255] }, // violet header
        margin: { left: 14, right: 14 }
      });

      doc.save(`Student_Academic_Report_${new Date().toISOString().split('T')[0]}.pdf`);
    } catch (err) {
      console.error(err);
      setError('PDF export failed.');
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between space-y-4 md:space-y-0">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-glow text-white">
            Academic Reports
          </h1>
          <p className="text-slate-400 text-sm mt-1">
            Analyze GPAs, view grade sheets, and download spreadsheets/PDF reports.
          </p>
        </div>

        {/* Action exports */}
        <div className="flex items-center space-x-3.5">
          <button
            onClick={handleExportExcel}
            disabled={compiledTranscripts.length === 0}
            className="flex items-center space-x-2 px-4 py-2.5 rounded-xl bg-slate-900 border border-slate-800 hover:bg-slate-800 text-slate-300 hover:text-white text-xs font-bold transition-all cursor-pointer disabled:opacity-50"
          >
            <FileSpreadsheet className="h-4.5 w-4.5 text-emerald-500" />
            <span>Export Excel</span>
          </button>
          <button
            onClick={handleExportPDF}
            disabled={compiledTranscripts.length === 0}
            className="flex items-center space-x-2 px-4 py-2.5 rounded-xl bg-slate-900 border border-slate-800 hover:bg-slate-800 text-slate-300 hover:text-white text-xs font-bold transition-all cursor-pointer disabled:opacity-50"
          >
            <FileDown className="h-4.5 w-4.5 text-rose-500" />
            <span>Export PDF</span>
          </button>
        </div>
      </div>

      {/* Notifications */}
      {error && (
        <div className="p-4 rounded-2xl bg-rose-500/10 border border-rose-500/20 text-rose-300 text-sm flex items-center space-x-2.5">
          <AlertCircle className="h-5 w-5 flex-shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Filtering Toolbar */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 p-4 glass-panel rounded-2xl border border-white/5">
        
        {/* Search */}
        <div className="md:col-span-2 relative">
          <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-500">
            <Search className="h-4 w-4" />
          </div>
          <input
            type="text"
            placeholder="Search by student name or roll number..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-3 rounded-xl bg-slate-900/60 border border-slate-800/80 text-slate-100 placeholder-slate-500 focus:outline-none focus:border-violet-500/50 text-sm transition-all"
          />
        </div>

        {/* Semester Filter */}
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

      {/* Compiled Results Ledger */}
      <div className="glass-panel rounded-3xl border border-white/5 overflow-hidden shadow-lg">
        <div className="overflow-x-auto">
          {loading ? (
            <div className="flex items-center justify-center py-20">
              <div className="w-10 h-10 border-4 border-violet-500/20 border-t-violet-500 rounded-full animate-spin"></div>
            </div>
          ) : compiledTranscripts.length > 0 ? (
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-900 bg-slate-950/20 text-slate-500 text-[10px] font-bold uppercase tracking-wider">
                  <th className="py-4 px-6">Student</th>
                  <th className="py-4 px-6">Roll Number</th>
                  <th className="py-4 px-6">Semester</th>
                  
                  {/* Dynamic course headers */}
                  {courses.map(c => (
                    <th key={c._id} className="py-4 px-4 font-mono text-xs font-semibold" title={c.courseName}>
                      {c.courseCode}
                    </th>
                  ))}

                  <th className="py-4 px-6 text-right">GPA Score</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-900/40">
                {compiledTranscripts.map((t) => (
                  <tr key={t.id} className="hover:bg-slate-900/10 transition-colors text-slate-300">
                    <td className="py-4.5 px-6 font-bold text-sm text-slate-200">{t.name}</td>
                    <td className="py-4.5 px-6 font-mono text-xs text-slate-400">{t.rollNumber}</td>
                    <td className="py-4.5 px-6 text-sm text-slate-400">{t.semester}</td>

                    {/* Render matching grades */}
                    {courses.map(c => {
                      const entry = t.grades[c.courseCode];
                      return (
                        <td key={c._id} className="py-4.5 px-4 text-xs font-medium">
                          {entry ? (
                            <span className="flex items-center space-x-1">
                              <span className="text-slate-100 font-bold">{entry.marks}</span>
                              <span className="text-[10px] text-slate-500 font-semibold uppercase">({entry.grade})</span>
                            </span>
                          ) : (
                            <span className="text-slate-700">-</span>
                          )}
                        </td>
                      );
                    })}

                    {/* GPA */}
                    <td className="py-4.5 px-6 text-right">
                      <span className={`inline-flex px-3 py-1.5 rounded-xl border text-xs font-black shadow-md ${
                        t.gpa === 'N/A' 
                          ? 'text-slate-500 bg-slate-900 border-slate-800' 
                          : Number(t.gpa) >= 8.5 
                          ? 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20 text-glow'
                          : Number(t.gpa) >= 6.0 
                          ? 'text-violet-400 bg-violet-500/10 border-violet-500/20'
                          : 'text-rose-400 bg-rose-500/10 border-rose-500/20'
                      }`}>
                        {t.gpa}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <div className="text-center py-20 text-slate-500 text-sm">
              No academic records compiled for active search queries.
            </div>
          )}
        </div>
      </div>

    </div>
  );
}
