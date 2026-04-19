
import { Student, Exam } from './types';

export const MOCK_STUDENT: Student = {
  id: 'STU-101',
  username: 'alex_j',
  role: 'student',
  name: 'Alex Johnson',
  registerNumber: '2021CSE084',
  course: 'B.Tech - Computer Science & Engineering',
  department: 'School of Engineering',
  semester: '6th Semester',
  collegeName: 'Metropolitan Institute of Technology',
  photoUrl: 'https://picsum.photos/seed/student/200/200',
  mentorName: 'Dr. Sarah Wilson',
  mentorPhone: '+1 (555) 012-3456',
  cgpaHistory: [
    { semester: 'Semester 1', cgpa: 8.5 },
    { semester: 'Semester 2', cgpa: 8.7 },
    { semester: 'Semester 3', cgpa: 8.4 },
    { semester: 'Semester 4', cgpa: 8.9 },
    { semester: 'Semester 5', cgpa: 9.1 },
  ],
};

export const MOCK_STUDENT_2: Student = {
  id: 'STU-102',
  username: 'priya_s',
  role: 'student',
  name: 'Priya Sharma',
  registerNumber: '2021ECE042',
  course: 'B.Tech - Electronics & Communication',
  department: 'School of Engineering',
  semester: '4th Semester',
  collegeName: 'Metropolitan Institute of Technology',
  photoUrl: 'https://picsum.photos/seed/priya/200/200',
  mentorName: 'Prof. Michael Chen',
  mentorPhone: '+1 (555) 098-7654',
  cgpaHistory: [
    { semester: 'Semester 1', cgpa: 9.2 },
    { semester: 'Semester 2', cgpa: 9.0 },
    { semester: 'Semester 3', cgpa: 9.4 },
  ],
};

export const MOCK_EXAMS: Exam[] = [
  {
    id: 'EX-001',
    subjectCode: 'CS601',
    subjectName: 'Compiler Design',
    date: '2026-05-15',
    time: '09:30 AM - 12:30 PM',
    venue: 'Block A - Hall 302',
  },
  {
    id: 'EX-002',
    subjectCode: 'CS602',
    subjectName: 'Artificial Intelligence',
    date: '2026-05-18',
    time: '09:30 AM - 12:30 PM',
    venue: 'Block B - Lab 101',
  },
  {
    id: 'EX-003',
    subjectCode: 'CS603',
    subjectName: 'Computer Networks',
    date: '2026-05-21',
    time: '02:00 PM - 05:00 PM',
    venue: 'Block A - Hall 401',
  },
  {
    id: 'EX-004',
    subjectCode: 'HS102',
    subjectName: 'Professional Ethics',
    date: '2026-05-24',
    time: '09:30 AM - 11:00 AM',
    venue: 'Main Auditorium',
  },
  {
    id: 'EX-005',
    subjectCode: 'CS604',
    subjectName: 'Software Engineering',
    date: '2026-05-27',
    time: '09:30 AM - 12:30 PM',
    venue: 'Block C - Hall 205',
  },
  {
    id: 'EX-006',
    subjectCode: 'CS605',
    subjectName: 'Cloud Computing',
    date: '2026-05-30',
    time: '02:00 PM - 05:00 PM',
    venue: 'Block B - Lab 102',
  }
];

export const APP_THEME = {
  primary: '#2563eb', // Blue-600
  secondary: '#1d4ed8', // Blue-700
  bgLight: '#f8fafc',
  bgDark: '#0f172a',
};
