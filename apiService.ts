
import { User, Student, LoginResponse } from './types';

const API_BASE_URL = '/api';

const getHeaders = () => {
  const token = localStorage.getItem('token');
  return {
    'Content-Type': 'application/json',
    ...(token ? { 'Authorization': `Bearer ${token}` } : {}),
  };
};

const handleResponse = async (response: Response) => {
  if (!response.ok) {
    const errorData = await response.json().catch(() => ({ message: 'An unknown error occurred' }));
    throw new Error(errorData.message || `HTTP error! status: ${response.status}`);
  }
  return response.json();
};

export const apiService = {
  auth: {
    login: async (email: string, password: string): Promise<LoginResponse> => {
      const response = await fetch(`${API_BASE_URL}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: email, password }), // The backend uses 'username'
      });
      return handleResponse(response);
    },
    signup: async (data: any): Promise<LoginResponse> => {
      const response = await fetch(`${API_BASE_URL}/auth/signup`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      return handleResponse(response);
    },
    logout: () => {
      localStorage.removeItem('token');
    },
  },
  user: {
    getProfile: async (): Promise<User> => {
      const response = await fetch(`${API_BASE_URL}/user/profile`, {
        headers: getHeaders(),
      });
      return handleResponse(response);
    },
    updateProfile: async (data: Partial<Student>): Promise<Student> => {
      const response = await fetch(`${API_BASE_URL}/user/profile`, {
        method: 'PUT',
        headers: getHeaders(),
        body: JSON.stringify(data),
      });
      return handleResponse(response);
    },
    uploadFile: async (file: File, type: 'image' | 'pdf'): Promise<{ url: string }> => {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('type', type);
      
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_BASE_URL}/user/upload`, {
        method: 'POST',
        headers: {
          ...(token ? { 'Authorization': `Bearer ${token}` } : {}),
        },
        body: formData,
      });
      return handleResponse(response);
    },
  },
  admin: {
    getStudents: async (): Promise<Student[]> => {
      const response = await fetch(`${API_BASE_URL}/admin/students`, {
        headers: getHeaders(),
      });
      return handleResponse(response);
    },
    createStudent: async (data: any): Promise<Student> => {
      const response = await fetch(`${API_BASE_URL}/admin/students`, {
        method: 'POST',
        headers: getHeaders(),
        body: JSON.stringify(data),
      });
      return handleResponse(response);
    },
    deleteStudent: async (id: string): Promise<void> => {
      const response = await fetch(`${API_BASE_URL}/admin/students/${id}`, {
        method: 'DELETE',
        headers: getHeaders(),
      });
      if (!response.ok) throw new Error('Failed to delete student');
    },
    updateFees: async (studentId: string, feesStatus: string): Promise<void> => {
      const response = await fetch(`${API_BASE_URL}/admin/update-fees/${studentId}`, {
        method: 'POST',
        headers: getHeaders(),
        body: JSON.stringify({ feesStatus }),
      });
      if (!response.ok) throw new Error('Failed to update fee status');
    },
  },
  mentor: {
    getAssignedStudents: async (): Promise<Student[]> => {
      const response = await fetch(`${API_BASE_URL}/mentor/students`, {
        headers: getHeaders(),
      });
      return handleResponse(response);
    },
    approveHallTicket: async (studentId: string): Promise<void> => {
      const response = await fetch(`${API_BASE_URL}/mentor/students/${studentId}/approve`, {
        method: 'POST',
        headers: getHeaders(),
      });
      if (!response.ok) throw new Error('Failed to approve hall ticket');
    },
    updateStudent: async (studentId: string, data: { attendance: number; cgpa: number }): Promise<void> => {
      const response = await fetch(`${API_BASE_URL}/mentor/update-student/${studentId}`, {
        method: 'POST',
        headers: getHeaders(),
        body: JSON.stringify(data),
      });
      if (!response.ok) throw new Error('Failed to update student');
    },
  },
};
