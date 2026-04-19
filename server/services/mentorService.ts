
import { getUsers, saveUsers } from '../config/db';

export async function getMentorStudents(mentorId: string) {
  const users = getUsers();
  const mentor = users.find(u => u.id === mentorId);
  if (!mentor) return [];
  
  return users.filter(u => u.role === 'student' && u.mentorName === mentor.name);
}

export async function updateStudentAcademic(studentId: string, attendance: number, cgpa: number) {
  const users = getUsers();
  const userIndex = users.findIndex(u => u.id === studentId);
  if (userIndex !== -1) {
    const student = users[userIndex];
    student.attendance = attendance;
    
    if (!student.cgpaHistory) student.cgpaHistory = [];
    if (student.cgpaHistory.length > 0) {
      student.cgpaHistory[student.cgpaHistory.length - 1].cgpa = cgpa;
    } else {
      student.cgpaHistory.push({ semester: 'Current', cgpa: cgpa });
    }
    
    saveUsers(users);
  }
}
