export type Role = 'student' | 'mentor' | 'admin';

export interface User {
  id: string;
  username: string;
  role: Role;
  name: string;
  registerNumber?: string;
  department?: string;
  photoUrl?: string;
  subjects?: string[];
}

export interface Student extends User {
  course?: string;
  semester?: string;
  collegeName?: string;
  mentorName?: string;
  mentorPhone?: string;
  mentorId?: string;
  cgpaHistory?: { semester: string; cgpa: number }[];
  exams?: Exam[];
  feesStatus?: 'paid' | 'pending';
  attendance?: number;
}

export interface Exam {
  id: string;
  subjectCode: string;
  subjectName: string;
  date: string;
  time: string;
  venue: string;
}

export type View = 'login' | 'dashboard' | 'hall-ticket' | 'profile' | 'admin-panel' | 'mentor-dashboard';

export interface LoginResponse {
  user: User;
  token: string;
}
