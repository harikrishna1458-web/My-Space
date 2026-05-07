export interface Student {
  id?: string;
  name: string;
  rollNumber: string;
  email?: string;
  phone?: string;
  gender?: 'Male' | 'Female' | 'Other';
}

export interface Attendance {
  id?: string;
  studentId: string;
  date: string;
  status: 'Present' | 'Absent' | 'Late';
}

export interface Exam {
  id?: string;
  title: string;
  subject: string;
  date: string;
  time?: string;
  description?: string;
}
