import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  BookOpen, 
  Plus, 
  Calendar, 
  Clock, 
  MapPin, 
  Edit2, 
  Trash2, 
  X,
  AlertCircle,
  FileText
} from 'lucide-react';
import { useData } from '../hooks/useData';
import { db, collection, addDoc, deleteDoc, doc, updateDoc, OperationType, handleFirestoreError } from '../firebase';
import { Exam } from '../types';
import { cn, getTodayDate } from '../lib/utils';

export default function ExamScheduler() {
  const { exams, loading } = useData();
  const [isAdding, setIsAdding] = useState(false);
  const [editingExam, setEditingExam] = useState<Exam | null>(null);
  const [formData, setFormData] = useState<Partial<Exam>>({
    title: '',
    subject: '',
    date: getTodayDate(),
    time: '',
    description: ''
  });

  const today = getTodayDate();
  const upcomingExams = exams.filter(e => e.date >= today).sort((a, b) => a.date.localeCompare(b.date));
  const pastExams = exams.filter(e => e.date < today).sort((a, b) => b.date.localeCompare(a.date));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingExam) {
        await updateDoc(doc(db, 'exams', editingExam.id!), formData);
      } else {
        await addDoc(collection(db, 'exams'), formData);
      }
      setIsAdding(false);
      setEditingExam(null);
      setFormData({ title: '', subject: '', date: getTodayDate(), time: '', description: '' });
    } catch (error) {
      handleFirestoreError(error, editingExam ? OperationType.UPDATE : OperationType.CREATE, 'exams');
    }
  };

  const handleDelete = async (id: string) => {
    if (window.confirm('Are you sure you want to delete this exam?')) {
      try {
        await deleteDoc(doc(db, 'exams', id));
      } catch (error) {
        handleFirestoreError(error, OperationType.DELETE, 'exams');
      }
    }
  };

  const openEdit = (exam: Exam) => {
    setEditingExam(exam);
    setFormData(exam);
    setIsAdding(true);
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
      className="space-y-8"
    >
      <header className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Exam Schedule</h1>
          <p className="text-gray-500 mt-1">Plan and manage upcoming examinations.</p>
        </div>
        <button
          onClick={() => { setIsAdding(true); setEditingExam(null); setFormData({ title: '', subject: '', date: getTodayDate(), time: '', description: '' }); }}
          className="bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 transition-all flex items-center gap-2 shadow-sm"
        >
          <Plus className="w-5 h-5" />
          Schedule Exam
        </button>
      </header>

      <div className="space-y-12">
        {/* Upcoming Exams Section */}
        <section>
          <h2 className="text-xl font-bold text-gray-900 mb-6 flex items-center gap-2">
            <Calendar className="w-5 h-5 text-indigo-600" />
            Upcoming Exams
          </h2>
          
          {upcomingExams.length === 0 ? (
            <div className="bg-white p-12 rounded-2xl shadow-sm border border-gray-100 text-center text-gray-500">
              <BookOpen className="w-12 h-12 text-gray-200 mx-auto mb-4" />
              <p>No upcoming exams scheduled.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {upcomingExams.map((exam) => (
                <motion.div
                  key={exam.id}
                  layout
                  className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-md transition-all group"
                >
                  <div className="bg-indigo-600 p-4 text-white">
                    <div className="flex justify-between items-start">
                      <span className="text-xs font-bold uppercase tracking-wider opacity-80">{exam.subject}</span>
                      <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button onClick={() => openEdit(exam)} className="p-1 hover:bg-white/20 rounded"><Edit2 className="w-4 h-4" /></button>
                        <button onClick={() => handleDelete(exam.id!)} className="p-1 hover:bg-white/20 rounded"><Trash2 className="w-4 h-4" /></button>
                      </div>
                    </div>
                    <h3 className="text-xl font-bold mt-1 leading-tight">{exam.title}</h3>
                  </div>
                  <div className="p-5 space-y-4">
                    <div className="flex items-center gap-3 text-gray-600">
                      <Calendar className="w-4 h-4 text-indigo-500" />
                      <span className="text-sm font-medium">{new Date(exam.date).toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</span>
                    </div>
                    <div className="flex items-center gap-3 text-gray-600">
                      <Clock className="w-4 h-4 text-indigo-500" />
                      <span className="text-sm font-medium">{exam.time || 'Time not set'}</span>
                    </div>
                    {exam.description && (
                      <div className="pt-3 border-t border-gray-50">
                        <p className="text-sm text-gray-500 line-clamp-2 italic">"{exam.description}"</p>
                      </div>
                    )}
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </section>

        {/* Past Exams Section */}
        {pastExams.length > 0 && (
          <section>
            <h2 className="text-xl font-bold text-gray-900 mb-6 flex items-center gap-2 opacity-60">
              <Clock className="w-5 h-5 text-gray-400" />
              Past Exams
            </h2>
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead className="bg-gray-50 border-b border-gray-100">
                    <tr>
                      <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">Exam</th>
                      <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">Subject</th>
                      <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">Date</th>
                      <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {pastExams.map((exam) => (
                      <tr key={exam.id} className="hover:bg-gray-50 transition-colors opacity-70">
                        <td className="px-6 py-4 font-medium text-gray-900">{exam.title}</td>
                        <td className="px-6 py-4 text-gray-600">{exam.subject}</td>
                        <td className="px-6 py-4 text-gray-500 text-sm">{exam.date}</td>
                        <td className="px-6 py-4 text-right">
                          <button 
                            onClick={() => handleDelete(exam.id!)}
                            className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </section>
        )}
      </div>

      {/* Add/Edit Modal */}
      <AnimatePresence>
        {isAdding && (
          <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden"
            >
              <div className="p-6 border-b border-gray-100 flex justify-between items-center bg-indigo-50/50">
                <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2">
                  <BookOpen className="w-5 h-5 text-indigo-600" />
                  {editingExam ? 'Edit Exam' : 'Schedule New Exam'}
                </h2>
                <button 
                  onClick={() => setIsAdding(false)}
                  className="p-2 hover:bg-gray-200 rounded-full transition-colors"
                >
                  <X className="w-5 h-5 text-gray-500" />
                </button>
              </div>
              <form onSubmit={handleSubmit} className="p-6 space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Exam Title *</label>
                  <input
                    required
                    type="text"
                    placeholder="e.g. Midterm Examination"
                    className="w-full px-4 py-2 rounded-lg border border-gray-200 focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Subject *</label>
                  <input
                    required
                    type="text"
                    placeholder="e.g. Mathematics"
                    className="w-full px-4 py-2 rounded-lg border border-gray-200 focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
                    value={formData.subject}
                    onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Date *</label>
                    <input
                      required
                      type="date"
                      className="w-full px-4 py-2 rounded-lg border border-gray-200 focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
                      value={formData.date}
                      onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Time</label>
                    <input
                      type="text"
                      placeholder="e.g. 10:00 AM"
                      className="w-full px-4 py-2 rounded-lg border border-gray-200 focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
                      value={formData.time}
                      onChange={(e) => setFormData({ ...formData, time: e.target.value })}
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                  <textarea
                    rows={3}
                    placeholder="Additional details, syllabus, or instructions..."
                    className="w-full px-4 py-2 rounded-lg border border-gray-200 focus:ring-2 focus:ring-indigo-500 outline-none transition-all resize-none"
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  />
                </div>
                <div className="pt-4 flex gap-3">
                  <button
                    type="button"
                    onClick={() => setIsAdding(false)}
                    className="flex-grow py-2 px-4 border border-gray-200 rounded-lg text-gray-600 hover:bg-gray-50 transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="flex-grow py-2 px-4 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-all shadow-md"
                  >
                    {editingExam ? 'Update' : 'Schedule'}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
