
import { getUsers, saveUsers, User } from '../config/db';
import bcrypt from 'bcryptjs';

export class UserService {
  static async findByUsername(username: string): Promise<User | undefined> {
    const users = getUsers();
    return users.find(u => u.username === username);
  }

  static async findById(id: string): Promise<User | undefined> {
    const users = getUsers();
    return users.find(u => u.id === id);
  }

  static async createUser(userData: Partial<User>): Promise<User> {
    const users = getUsers();
    const newUser: User = {
      id: Math.random().toString(36).substr(2, 9),
      username: userData.username!,
      passwordHash: bcrypt.hashSync(userData.passwordHash!, 10),
      role: userData.role || 'student',
      name: userData.name!,
      registerNumber: userData.registerNumber,
      department: userData.department,
      course: userData.course,
      semester: userData.semester,
      collegeName: userData.collegeName || 'Metropolitan Institute of Technology',
      mentorName: userData.mentorName,
      mentorPhone: userData.mentorPhone,
      cgpaHistory: userData.cgpaHistory || [],
      subjects: userData.subjects || []
    };

    users.push(newUser);
    saveUsers(users);
    return newUser;
  }

  static async updateUser(id: string, data: Partial<User>): Promise<User> {
    const users = getUsers();
    const index = users.findIndex(u => u.id === id);
    if (index === -1) throw new Error('User not found');

    // Don't allow updating sensitive fields via this method
    const { id: _, passwordHash: __, role: ___, ...updateData } = data;
    
    users[index] = { ...users[index], ...updateData };
    saveUsers(users);
    return users[index];
  }
}
