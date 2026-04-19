
import { getUsers, saveUsers } from '../config/db';

export async function getAllStudents() {
  const users = getUsers();
  return users.filter(u => u.role === 'student');
}

export async function updateStudentFees(studentId: string, feesStatus: 'paid' | 'pending') {
  const users = getUsers();
  const userIndex = users.findIndex(u => u.id === studentId);
  if (userIndex !== -1) {
    users[userIndex].feesStatus = feesStatus;
    saveUsers(users);
  }
}
