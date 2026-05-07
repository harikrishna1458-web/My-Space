import React, { useState, useEffect } from 'react';
import { collection, onSnapshot, query, orderBy, db, OperationType, handleFirestoreError } from '../firebase';
import { Student, Attendance, Exam } from '../types';

export function useData() {
  const [students, setStudents] = useState<Student[]>([]);
  const [attendance, setAttendance] = useState<Attendance[]>([]);
  const [exams, setExams] = useState<Exam[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const studentsQuery = query(collection(db, 'students'), orderBy('name'));
    const unsubscribeStudents = onSnapshot(studentsQuery, (snapshot) => {
      setStudents(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Student)));
    }, (error) => handleFirestoreError(error, OperationType.LIST, 'students'));

    const attendanceQuery = query(collection(db, 'attendance'), orderBy('date', 'desc'));
    const unsubscribeAttendance = onSnapshot(attendanceQuery, (snapshot) => {
      setAttendance(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Attendance)));
    }, (error) => handleFirestoreError(error, OperationType.LIST, 'attendance'));

    const examsQuery = query(collection(db, 'exams'), orderBy('date'));
    const unsubscribeExams = onSnapshot(examsQuery, (snapshot) => {
      setExams(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Exam)));
      setLoading(false);
    }, (error) => handleFirestoreError(error, OperationType.LIST, 'exams'));

    return () => {
      unsubscribeStudents();
      unsubscribeAttendance();
      unsubscribeExams();
    };
  }, []);

  return { students, attendance, exams, loading };
}
