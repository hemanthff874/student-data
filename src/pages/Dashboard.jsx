import React, { useState, useEffect } from 'react';
import api from '../utils/api';
import { 
  Users, 
  BookOpen, 
  GraduationCap, 
  CheckCircle, 
  CalendarDays,
  ArrowUpRight,
  TrendingUp,
  AlertCircle
} from 'lucide-react';
import { Link } from 'react-router-dom';

export default function Dashboard() {
  const [stats, setStats] = useState({
    totalStudents: 0,
    totalCourses: 0,
    totalGrades: 0,
    avgAttendance: 0,
    deptDistribution: {},
    recentStudents: []
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const [studentsRes, coursesRes, gradesRes, attendanceRes] = await Promise.all([
          api.get('/api/students'),
          api.get('/api/courses'),
          api.get('/api/grades'),
          api.get('/api/attendance')
        ]);

        const students = studentsRes.data;
        const courses = coursesRes.data;
        const grades = gradesRes.data;
        const attendance = attendanceRes.data;

        // Calc average attendance
        let avgAtt = 0;
        if (attendance.length > 0) {
          const presentLogs = attendance.filter(log => log.status === 'Present' || log.status === 'Late');
          avgAtt = Math.round((presentLogs.length / attendance.length) * 100);
        }

        // Calc department distribution
        const depts = {};
        students.forEach(s => {
          depts[s.department] = (depts[s.department] || 0) + 1;
        });

        // Set state
        setStats({
          totalStudents: students.length,
          totalCourses: courses.length,
          totalGrades: grades.length,
          avgAttendance: avgAtt,
          deptDistribution: depts,
          recentStudents: students.slice(-4).reverse() // Last 4 added
        });
      } catch (err) {
        console.error('Error fetching dashboard stats', err);
        setError('Failed to load dashboard metrics.');
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="w-10 h-10 border-4 border-violet-500/20 border-t-violet-500 rounded-full animate-spin"></div>
      </div>
    );
  }

  const kpis = [
    { 
      title: 'Total Enrolled Students', 
      value: stats.totalStudents, 
      desc: 'Registered student database', 
      icon: Users, 
      color: 'from-blue-600/20 to-indigo-600/10 text-indigo-400 border-indigo-500/20' 
    },
    { 
      title: 'Active Courses', 
      value: stats.totalCourses, 
      desc: 'Departments curriculum', 
      icon: BookOpen, 
      color: 'from-violet-600/20 to-fuchsia-600/10 text-violet-400 border-violet-500/20' 
    },
    { 
      title: 'Grades Entered', 
      value: stats.totalGrades, 
      desc: 'Evaluated courses grades', 
      icon: GraduationCap, 
      color: 'from-emerald-600/20 to-teal-600/10 text-emerald-400 border-emerald-500/20' 
    },
    { 
      title: 'Avg. Attendance Rate', 
      value: `${stats.avgAttendance}%`, 
      desc: 'Based on logged classes', 
      icon: CheckCircle, 
      color: 'from-rose-600/20 to-pink-600/10 text-rose-400 border-rose-500/20' 
    }
  ];

  return (
    <div className="space-y-8">
      {/* Welcome header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between space-y-4 md:space-y-0">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-white text-glow">
            Console Overview
          </h1>
          <p className="text-slate-400 text-sm mt-1">
            Real-time analytics and management metrics.
          </p>
        </div>
        <div className="flex items-center space-x-2.5 p-3.5 bg-slate-900/60 border border-slate-800 rounded-2xl text-slate-300 text-sm">
          <CalendarDays className="h-5 w-5 text-violet-500" />
          <span className="font-medium">{new Date().toLocaleDateString(undefined, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</span>
        </div>
      </div>

      {error && (
        <div className="p-4 rounded-2xl bg-rose-500/10 border border-rose-500/20 text-rose-300 text-sm flex items-center space-x-2.5">
          <AlertCircle className="h-5 w-5 flex-shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {kpis.map((kpi, idx) => {
          const Icon = kpi.icon;
          return (
            <div 
              key={idx} 
              className={`glass-panel rounded-2xl p-6 border ${kpi.color} bg-gradient-to-br flex flex-col justify-between h-40 animate-float shadow-lg`}
              style={{ animationDelay: `${idx * 0.15}s` }}
            >
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">{kpi.title}</p>
                  <h3 className="text-3xl font-extrabold text-white mt-2 leading-none">{kpi.value}</h3>
                </div>
                <div className="p-3 rounded-xl bg-white/5 border border-white/10">
                  <Icon className="h-6 w-6" />
                </div>
              </div>
              <p className="text-xs text-slate-500 font-medium">{kpi.desc}</p>
            </div>
          );
        })}
      </div>

      {/* Second Row: Distribution and Recent activity */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Department Distribution */}
        <div className="lg:col-span-1 glass-panel rounded-3xl p-6 border border-white/5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-lg font-bold text-slate-200">Department Split</h2>
              <TrendingUp className="h-5 w-5 text-violet-400" />
            </div>
            
            <div className="space-y-4">
              {Object.keys(stats.deptDistribution).length > 0 ? (
                Object.entries(stats.deptDistribution).map(([dept, count]) => {
                  const percent = Math.round((count / stats.totalStudents) * 100);
                  return (
                    <div key={dept} className="space-y-1.5">
                      <div className="flex items-center justify-between text-sm">
                        <span className="font-semibold text-slate-300 text-xs truncate max-w-[70%]">{dept}</span>
                        <span className="text-xs text-slate-500 font-bold">{count} ({percent}%)</span>
                      </div>
                      <div className="w-full bg-slate-900/60 rounded-full h-2 border border-slate-800">
                        <div 
                          className="bg-gradient-to-r from-violet-600 to-indigo-500 h-full rounded-full shadow-[0_0_10px_rgba(139,92,246,0.3)] transition-all duration-1000"
                          style={{ width: `${percent}%` }}
                        ></div>
                      </div>
                    </div>
                  );
                })
              ) : (
                <p className="text-slate-500 text-sm text-center py-6">No department data available</p>
              )}
            </div>
          </div>
          
          <div className="pt-6 mt-6 border-t border-slate-900/80">
            <Link 
              to="/students" 
              className="text-xs text-violet-400 font-bold hover:text-violet-300 flex items-center space-x-1 transition-colors"
            >
              <span>Manage student database</span>
              <ArrowUpRight className="h-4 w-4" />
            </Link>
          </div>
        </div>

        {/* Recent Registered Students */}
        <div className="lg:col-span-2 glass-panel rounded-3xl p-6 border border-white/5">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-lg font-bold text-slate-200">Recent Registrations</h2>
            <Link 
              to="/students" 
              className="px-3.5 py-1.5 bg-white/5 border border-white/10 hover:bg-white/10 rounded-xl text-xs font-bold text-slate-300 hover:text-white transition-all duration-300"
            >
              View All
            </Link>
          </div>

          <div className="overflow-x-auto">
            {stats.recentStudents.length > 0 ? (
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-900 text-slate-500 text-[10px] font-bold uppercase tracking-wider">
                    <th className="pb-3 pl-2">Student</th>
                    <th className="pb-3">Roll Number</th>
                    <th className="pb-3">Department</th>
                    <th className="pb-3 pr-2 text-right">Registered</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-900/40">
                  {stats.recentStudents.map((student) => (
                    <tr key={student._id} className="text-slate-300 hover:bg-slate-900/10 transition-colors">
                      <td className="py-3.5 pl-2 flex items-center space-x-3">
                        <div className="h-8 w-8 rounded-full bg-slate-800 border border-slate-700/50 overflow-hidden flex-shrink-0 flex items-center justify-center font-bold text-xs text-violet-400">
                          {student.photoUrl ? (
                            <img src={student.photoUrl} alt="" className="h-full w-full object-cover" />
                          ) : (
                            student.name.charAt(0)
                          )}
                        </div>
                        <span className="font-semibold text-sm truncate max-w-[150px]">{student.name}</span>
                      </td>
                      <td className="py-3.5 text-sm font-mono text-slate-400">{student.rollNumber}</td>
                      <td className="py-3.5 text-sm text-slate-400">{student.department}</td>
                      <td className="py-3.5 text-sm text-slate-500 text-right pr-2 font-medium">
                        {new Date(student.createdAt).toLocaleDateString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <p className="text-slate-500 text-sm text-center py-10">No students registered yet</p>
            )}
          </div>
        </div>

      </div>
    </div>
  );
}
