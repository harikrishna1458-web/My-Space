import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  CalendarCheck, 
  ChevronLeft, 
  ChevronRight, 
  CheckCircle2, 
  XCircle, 
  Clock,
  Save,
  Search,
  Users,
  Filter
} from 'lucide-react';
import { useData } from '../hooks/useData';
import { db, collection, addDoc, updateDoc, doc, OperationType, handleFirestoreError } from '../firebase';
import { Attendance, Student } from '../types';
import { cn, getTodayDate, formatDate } from '../lib/utils';

export default function AttendanceRecorder() {
  const { students, attendance, loading } = useData();
  const [selectedDate, setSelectedDate] = useState(getTodayDate());
  const [searchTerm, setSearchTerm] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [filter, setFilter] = useState<'All' | 'Present' | 'Absent' | 'Late' | 'Not Marked'>('All');

  // Local state for current day's attendance to allow bulk saving
  const [localAttendance, setLocalAttendance] = useState<Record<string, 'Present' | 'Absent' | 'Late'>>({});

  // Sync local state when date or attendance data changes
  React.useEffect(() => {
    const dayAttendance = attendance.filter(a => a.date === selectedDate);
    const newLocal: Record<string, 'Present' | 'Absent' | 'Late'> = {};
    dayAttendance.forEach(a => {
      newLocal[a.studentId] = a.status;
    });
    setLocalAttendance(newLocal);
  }, [selectedDate, attendance]);

  const filteredStudents = useMemo(() => {
    return students.filter(s => {
      const matchesSearch = s.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                           s.rollNumber.toLowerCase().includes(searchTerm.toLowerCase());
      const status = localAttendance[s.id!];
      
      if (filter === 'All') return matchesSearch;
      if (filter === 'Not Marked') return matchesSearch && !status;
      return matchesSearch && status === filter;
    });
  }, [students, searchTerm, localAttendance, filter]);

  const handleStatusChange = (studentId: string, status: 'Present' | 'Absent' | 'Late') => {
    setLocalAttendance(prev => ({
      ...prev,
      [studentId]: prev[studentId] === status ? undefined : status as any
    }));
  };

  const saveAttendance = async () => {
    setIsSaving(true);
    try {
      const promises = students.map(async (student) => {
        const status = localAttendance[student.id!];
        if (!status) return;

        const existing = attendance.find(a => a.studentId === student.id && a.date === selectedDate);
        
        if (existing) {
          if (existing.status !== status) {
            await updateDoc(doc(db, 'attendance', existing.id!), { status });
          }
        } else {
          await addDoc(collection(db, 'attendance'), {
            studentId: student.id,
            date: selectedDate,
            status
          });
        }
      });

      await Promise.all(promises);
      alert('Attendance saved successfully!');
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'attendance');
    } finally {
      setIsSaving(false);
    }
  };

  const changeDate = (days: number) => {
    const date = new Date(selectedDate);
    date.setDate(date.getDate() + days);
    setSelectedDate(formatDate(date));
  };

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
      className="space-y-6"
    >
      <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Attendance Recorder</h1>
          <p className="text-gray-500 mt-1">Mark and manage daily attendance for your class.</p>
        </div>
        
        <div className="flex items-center gap-3 bg-white p-2 rounded-xl shadow-sm border border-gray-100">
          <button 
            onClick={() => changeDate(-1)}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <ChevronLeft className="w-5 h-5 text-gray-600" />
          </button>
          <input 
            type="date" 
            className="outline-none text-gray-900 font-medium bg-transparent cursor-pointer"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
          />
          <button 
            onClick={() => changeDate(1)}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <ChevronRight className="w-5 h-5 text-gray-600" />
          </button>
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Sidebar Filters */}
        <div className="lg:col-span-1 space-y-6">
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 space-y-4">
            <h3 className="font-bold text-gray-900 flex items-center gap-2">
              <Filter className="w-4 h-4 text-indigo-600" />
              Filters
            </h3>
            <div className="space-y-2">
              {['All', 'Present', 'Absent', 'Late', 'Not Marked'].map((f) => (
                <button
                  key={f}
                  onClick={() => setFilter(f as any)}
                  className={cn(
                    "w-full text-left px-3 py-2 rounded-lg text-sm font-medium transition-all",
                    filter === f 
                      ? "bg-indigo-50 text-indigo-700 border border-indigo-100" 
                      : "text-gray-600 hover:bg-gray-50"
                  )}
                >
                  {f}
                </button>
              ))}
            </div>
          </div>

          <div className="bg-indigo-600 p-6 rounded-2xl shadow-lg text-white space-y-4">
            <h3 className="font-bold text-lg">Summary</h3>
            <div className="space-y-2 text-sm opacity-90">
              <div className="flex justify-between">
                <span>Total Students:</span>
                <span className="font-bold">{students.length}</span>
              </div>
              <div className="flex justify-between">
                <span>Marked:</span>
                <span className="font-bold">{Object.keys(localAttendance).length}</span>
              </div>
              <div className="flex justify-between">
                <span>Remaining:</span>
                <span className="font-bold">{students.length - Object.keys(localAttendance).length}</span>
              </div>
            </div>
            <button
              onClick={saveAttendance}
              disabled={isSaving}
              className="w-full bg-white text-indigo-600 py-3 rounded-xl font-bold hover:bg-indigo-50 transition-all flex items-center justify-center gap-2 shadow-md disabled:opacity-50"
            >
              {isSaving ? (
                <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-indigo-600"></div>
              ) : (
                <>
                  <Save className="w-5 h-5" />
                  Save Changes
                </>
              )}
            </button>
          </div>
        </div>

        {/* Student List */}
        <div className="lg:col-span-3 space-y-4">
          <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 flex items-center gap-3">
            <Search className="w-5 h-5 text-gray-400" />
            <input
              type="text"
              placeholder="Search students..."
              className="flex-grow outline-none text-gray-700"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          <div className="space-y-3">
            {filteredStudents.length === 0 ? (
              <div className="bg-white p-12 rounded-2xl shadow-sm border border-gray-100 text-center text-gray-500">
                <Users className="w-12 h-12 text-gray-200 mx-auto mb-4" />
                <p>No students match your criteria.</p>
              </div>
            ) : (
              filteredStudents.map((student) => (
                <motion.div
                  layout
                  key={student.id}
                  className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 flex flex-col sm:flex-row justify-between items-center gap-4 hover:border-indigo-200 transition-all"
                >
                  <div className="flex items-center gap-4 w-full sm:w-auto">
                    <div className="bg-gray-100 p-3 rounded-full text-gray-600">
                      <Users className="w-5 h-5" />
                    </div>
                    <div>
                      <h4 className="font-bold text-gray-900">{student.name}</h4>
                      <p className="text-xs text-gray-500 font-mono">{student.rollNumber}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 w-full sm:w-auto justify-center">
                    <button
                      onClick={() => handleStatusChange(student.id!, 'Present')}
                      className={cn(
                        "flex-grow sm:flex-grow-0 px-4 py-2 rounded-lg text-sm font-bold flex items-center gap-2 transition-all border",
                        localAttendance[student.id!] === 'Present'
                          ? "bg-green-500 text-white border-green-500 shadow-md"
                          : "bg-white text-gray-600 border-gray-200 hover:border-green-500 hover:text-green-600"
                      )}
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      Present
                    </button>
                    <button
                      onClick={() => handleStatusChange(student.id!, 'Absent')}
                      className={cn(
                        "flex-grow sm:flex-grow-0 px-4 py-2 rounded-lg text-sm font-bold flex items-center gap-2 transition-all border",
                        localAttendance[student.id!] === 'Absent'
                          ? "bg-red-500 text-white border-red-500 shadow-md"
                          : "bg-white text-gray-600 border-gray-200 hover:border-red-500 hover:text-red-600"
                      )}
                    >
                      <XCircle className="w-4 h-4" />
                      Absent
                    </button>
                    <button
                      onClick={() => handleStatusChange(student.id!, 'Late')}
                      className={cn(
                        "flex-grow sm:flex-grow-0 px-4 py-2 rounded-lg text-sm font-bold flex items-center gap-2 transition-all border",
                        localAttendance[student.id!] === 'Late'
                          ? "bg-yellow-500 text-white border-yellow-500 shadow-md"
                          : "bg-white text-gray-600 border-gray-200 hover:border-yellow-500 hover:text-yellow-600"
                      )}
                    >
                      <Clock className="w-4 h-4" />
                      Late
                    </button>
                  </div>
                </motion.div>
              ))
            )}
          </div>
        </div>
      </div>
    </motion.div>
  );
}
