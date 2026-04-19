
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import bcrypt from 'bcryptjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const DB_FILE = path.join(__dirname, '../../db.json');

export interface User {
  id: string;
  username: string;
  passwordHash: string;
  role: 'student' | 'mentor' | 'admin';
  name: string;
  registerNumber?: string;
  department?: string;
  course?: string;
  semester?: string;
  collegeName?: string;
  mentorName?: string;
  mentorPhone?: string;
  cgpaHistory?: { semester: string; cgpa: number }[];
  subjects?: string[];
  feesStatus?: 'paid' | 'pending';
  attendance?: number;
}

export const getUsers = (): User[] => {
  console.log(`Reading users from ${DB_FILE}`);
  if (!fs.existsSync(DB_FILE)) {
    console.log('Database file not found, creating initial data...');
    const initialUsers: User[] = [];
    fs.writeFileSync(DB_FILE, JSON.stringify({ users: initialUsers }, null, 2));
    return initialUsers;
  }
  try {
    const data = fs.readFileSync(DB_FILE, 'utf-8');
    const parsed = JSON.parse(data);
    const users = parsed.users || [];
    console.log(`Loaded ${users.length} users`);
    return users;
  } catch (error) {
    console.error('Error reading database file, resetting to empty:', error);
    return [];
  }
};

export const saveUsers = (users: User[]) => {
  console.log(`Saving ${users.length} users to ${DB_FILE}`);
  fs.writeFileSync(DB_FILE, JSON.stringify({ users }, null, 2));
};
