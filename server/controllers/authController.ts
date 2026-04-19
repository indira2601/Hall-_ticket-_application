
import { Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import { UserService } from '../services/userService';

import { config } from '../config/config';

const JWT_SECRET = config.JWT_SECRET;

const getProfileForUser = (username: string) => {
  const profiles = [
    {
      dept: 'Computer Science & Engineering',
      mentor: 'Dr. Alan Turing',
      subjects: ['Data Structures', 'Operating Systems', 'Cloud Computing', 'Database Management', 'Computer Networks']
    },
    {
      dept: 'Mechanical Engineering',
      mentor: 'Dr. Nikola Tesla',
      subjects: ['Solid Mechanics', 'Fluid Dynamics', 'Thermodynamics', 'Machine Design', 'Engineering Graphics']
    },
    {
      dept: 'Bio-Technology',
      mentor: 'Dr. Rosalind Franklin',
      subjects: ['Microbiology', 'Biochemistry', 'Genetics', 'Organic Chemistry', 'Molecular Biology']
    },
    {
      dept: 'Finance & Accounts',
      mentor: 'Prof. Adam Smith',
      subjects: ['Financial Accounting', 'Business Statistics', 'Macroeconomics', 'Taxation Law', 'Banking Systems']
    },
    {
      dept: 'Applied Psychology',
      mentor: 'Dr. Sigmund Freud',
      subjects: ['Cognitive Psychology', 'Social Behavior', 'Developmental Studies', 'Research Methods', 'Neuroscience']
    }
  ];

  // Simple deterministic hash based on username
  let hashValue = 0;
  for (let i = 0; i < username.length; i++) {
    hashValue = username.charCodeAt(i) + ((hashValue << 5) - hashValue);
  }
  const index = Math.abs(hashValue) % profiles.length;
  return {
    ...profiles[index],
    hash: hashValue
  };
};

export class AuthController {
  static async login(req: Request, res: Response) {
    const { username, password } = req.body;
    console.log(`Login attempt for username: "${username}"`);
    let user = await UserService.findByUsername(username);

    const specialCharRegex = /[!@#$%^&*(),.?":{}|<>]/;

    if (!user) {
      console.log(`User not found: "${username}". Attempting auto-signup...`);
      // Validate password for auto-signup
      if (!password || !specialCharRegex.test(password)) {
        return res.status(401).json({ message: 'Invalid credentials or missing special character' });
      }

      const profile = getProfileForUser(username);

      // Create a default student user
      user = await UserService.createUser({
        username,
        passwordHash: password,
        role: 'student',
        name: username.charAt(0).toUpperCase() + username.slice(1),
        registerNumber: 'REG-' + (10000 + (Math.abs(profile.hash) % 90000)),
        department: profile.dept,
        mentorName: profile.mentor,
        cgpaHistory: [{ semester: 'Current', cgpa: 7.5 + (Math.abs(profile.hash) % 25) / 10 }],
        subjects: profile.subjects
      });
      console.log(`Auto-signup successful for: ${username} in ${profile.dept}`);
    } else {
      console.log(`User found: ${user.username}, role: ${user.role}`);
      try {
        const isMatch = bcrypt.compareSync(password, user.passwordHash);
        if (!isMatch) {
          return res.status(401).json({ message: 'Invalid credentials' });
        }
      } catch (error) {
        console.error(`Error during password comparison for "${username}":`, error);
        return res.status(500).json({ message: 'Internal server error during authentication' });
      }
    }

    const token = jwt.sign(
      { id: user.id, username: user.username, role: user.role },
      JWT_SECRET,
      { expiresIn: '24h' }
    );

    res.json({
      token,
      user: {
        id: user.id,
        username: user.username,
        role: user.role,
        name: user.name,
        registerNumber: user.registerNumber,
        department: user.department,
        course: user.course,
        semester: user.semester,
        collegeName: user.collegeName,
        mentorName: user.mentorName,
        mentorPhone: user.mentorPhone,
        cgpaHistory: user.cgpaHistory
      }
    });
  }

  static async signup(req: Request, res: Response) {
    const { username, password, role, name, registerNumber, department, mentorName, cgpa, subjects } = req.body;
    
    // Password validation
    const specialCharRegex = /[!@#$%^&*(),.?":{}|<>]/;
    if (!password || !specialCharRegex.test(password)) {
      return res.status(400).json({ message: 'Password must contain at least one special character' });
    }

    const existingUser = await UserService.findByUsername(username);
    if (existingUser) {
      return res.status(400).json({ message: 'Username already exists' });
    }

    const newUser = await UserService.createUser({
      username,
      passwordHash: password, // UserService will hash it
      role,
      name,
      registerNumber,
      department,
      mentorName,
      cgpaHistory: cgpa ? [{ semester: 'Current', cgpa: parseFloat(cgpa) }] : [],
      subjects: subjects ? subjects.split(',').map((s: string) => s.trim()) : []
    });

    const token = jwt.sign(
      { id: newUser.id, username: newUser.username, role: newUser.role },
      JWT_SECRET,
      { expiresIn: '24h' }
    );

    res.status(201).json({
      token,
      user: {
        id: newUser.id,
        username: newUser.username,
        role: newUser.role,
        name: newUser.name,
        registerNumber: newUser.registerNumber,
        department: newUser.department,
        course: newUser.course,
        semester: newUser.semester,
        collegeName: newUser.collegeName,
        mentorName: newUser.mentorName,
        mentorPhone: newUser.mentorPhone,
        cgpaHistory: newUser.cgpaHistory
      }
    });
  }
}
