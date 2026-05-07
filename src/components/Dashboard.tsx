import React from 'react';
import { motion } from 'motion/react';
import { 
  Users, 
  CalendarCheck, 
  BookOpen, 
  TrendingUp,
  AlertCircle,
  CheckCircle2,
  Clock
} from 'lucide-react';
import { useData } from '../hooks/useData';
import { getTodayDate, cn } from '../lib/utils';

export default function Dashboard() {
  const { students, attendance, exams, loading } = useData();
  const today = getTodayDate();

  const todayAttendance = attendance.filter(a => a.date === today);
  const presentCount = todayAttendance.filter(a => a.status === 'Present').length;
  const absentCount = todayAttendance.filter(a => a.status === 'Absent').length;
  const lateCount = todayAttendance.filter(a => a.status === 'Late').length;
  const notMarkedCount = students.length - todayAttendance.length;

  const upcomingExams = exams
    .filter(e => e.date >= today)
    .sort((a, b) => a.date.localeCompare(b.date))
    .slice(0, 3);

  const stats = [
    { name: 'Total Students', value: students.length, icon: Users, color: 'text-blue-600', bg: 'bg-blue-100' },
    { name: 'Present Today', value: presentCount, icon: CheckCircle2, color: 'text-green-600', bg: 'bg-green-100' },
    { name: 'Absent Today', value: absentCount, icon: AlertCircle, color: 'text-red-600', bg: 'bg-red-100' },
    { name: 'Upcoming Exams', value: upcomingExams.length, icon: BookOpen, color: 'text-indigo-600', bg: 'bg-indigo-100' },
  ];

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="space-y-8"
    >
      <header>
        <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-gray-500 mt-1">Welcome back! Here's what's happening today.</p>
      </header>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, index) => (
          <motion.div
            key={stat.name}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: index * 0.1 }}
            className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex items-center gap-4"
          >
            <div className={cn("p-3 rounded-xl", stat.bg)}>
              <stat.icon className={cn("w-6 h-6", stat.color)} />
            </div>
            <div>
              <p className="text-sm font-medium text-gray-500">{stat.name}</p>
              <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
            </div>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Attendance Summary */}
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2">
              <CalendarCheck className="w-5 h-5 text-indigo-600" />
              Today's Attendance
            </h2>
            <span className="text-sm text-gray-500">{today}</span>
          </div>
          
          {students.length === 0 ? (
            <div className="text-center py-10 text-gray-500">
              No students added yet.
            </div>
          ) : (
            <div className="space-y-4">
              <div className="relative pt-1">
                <div className="flex mb-2 items-center justify-between">
                  <div>
                    <span className="text-xs font-semibold inline-block py-1 px-2 uppercase rounded-full text-indigo-600 bg-indigo-200">
                      Progress
                    </span>
                  </div>
                  <div className="text-right">
                    <span className="text-xs font-semibold inline-block text-indigo-600">
                      {Math.round((todayAttendance.length / students.length) * 100)}%
                    </span>
                  </div>
                </div>
                <div className="overflow-hidden h-2 mb-4 text-xs flex rounded bg-indigo-100">
                  <div 
                    style={{ width: `${(todayAttendance.length / students.length) * 100}%` }} 
                    className="shadow-none flex flex-col text-center whitespace-nowrap text-white justify-center bg-indigo-500 transition-all duration-500"
                  ></div>
                </div>
              </div>
              
              <div className="grid grid-cols-3 gap-4 text-center">
                <div className="p-3 rounded-xl bg-green-50 border border-green-100">
                  <p className="text-xs text-green-600 font-medium uppercase">Present</p>
                  <p className="text-xl font-bold text-green-700">{presentCount}</p>
                </div>
                <div className="p-3 rounded-xl bg-red-50 border border-red-100">
                  <p className="text-xs text-red-600 font-medium uppercase">Absent</p>
                  <p className="text-xl font-bold text-red-700">{absentCount}</p>
                </div>
                <div className="p-3 rounded-xl bg-yellow-50 border border-yellow-100">
                  <p className="text-xs text-yellow-600 font-medium uppercase">Late</p>
                  <p className="text-xl font-bold text-yellow-700">{lateCount}</p>
                </div>
              </div>
              
              {notMarkedCount > 0 && (
                <div className="flex items-center gap-2 text-sm text-amber-600 bg-amber-50 p-3 rounded-lg border border-amber-100">
                  <Clock className="w-4 h-4" />
                  <span>{notMarkedCount} students' attendance not marked yet.</span>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Upcoming Exams */}
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2">
              <BookOpen className="w-5 h-5 text-indigo-600" />
              Upcoming Exams
            </h2>
          </div>
          
          {upcomingExams.length === 0 ? (
            <div className="text-center py-10 text-gray-500">
              No upcoming exams scheduled.
            </div>
          ) : (
            <div className="space-y-4">
              {upcomingExams.map((exam, idx) => (
                <div key={exam.id} className="flex items-start gap-4 p-4 rounded-xl border border-gray-100 hover:bg-gray-50 transition-colors">
                  <div className="bg-indigo-50 p-3 rounded-lg text-indigo-600 font-bold text-center min-w-[60px]">
                    <span className="block text-xs uppercase">{new Date(exam.date).toLocaleString('default', { month: 'short' })}</span>
                    <span className="text-xl">{new Date(exam.date).getDate()}</span>
                  </div>
                  <div>
                    <h3 className="font-bold text-gray-900">{exam.title}</h3>
                    <p className="text-sm text-gray-500">{exam.subject} • {exam.time || 'TBA'}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
}

