
import React, { useState, useEffect } from 'react';
import { Student } from '../types';
import { apiService } from '../apiService';
import { Search, UserCheck, BookOpen, Star, Save, AlertCircle, Loader2 } from 'lucide-react';

const MentorPortal: React.FC = () => {
  const [students, setStudents] = useState<Student[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [editData, setEditData] = useState<{ attendance: number; cgpa: number }>({ attendance: 0, cgpa: 0 });

  useEffect(() => {
    fetchStudents();
  }, []);

  const fetchStudents = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await apiService.mentor.getAssignedStudents();
      setStudents(data);
    } catch (err: any) {
      setError(err.message || 'Failed to fetch mentees');
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (student: Student) => {
    setEditingId(student.id);
    const lastCgpa = student.cgpaHistory && student.cgpaHistory.length > 0 
      ? student.cgpaHistory[student.cgpaHistory.length - 1].cgpa 
      : 0;
    setEditData({ 
      attendance: student.attendance || 0, 
      cgpa: lastCgpa 
    });
  };

  const saveUpdates = async (studentId: string) => {
    setUpdatingId(studentId);
    try {
      await apiService.mentor.updateStudent(studentId, editData);
      setStudents(students.map(s => {
        if (s.id === studentId) {
          const newHistory = [...(s.cgpaHistory || [])];
          if (newHistory.length > 0) {
            newHistory[newHistory.length - 1].cgpa = editData.cgpa;
          } else {
            newHistory.push({ semester: 'Current', cgpa: editData.cgpa });
          }
          return { ...s, attendance: editData.attendance, cgpaHistory: newHistory };
        }
        return s;
      }));
      setEditingId(null);
    } catch (err: any) {
      setError(err.message || 'Failed to update student record');
    } finally {
      setUpdatingId(null);
    }
  };

  const filteredStudents = students.filter(s => 
    s.name.toLowerCase().includes(search.toLowerCase()) || 
    s.registerNumber?.toLowerCase().includes(search.toLowerCase())
  );

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-20 space-y-4">
        <Loader2 className="w-10 h-10 animate-spin text-emerald-600" />
        <p className="text-xs font-black text-slate-400 uppercase tracking-widest">Initializing Mentor Panel...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex items-center justify-between">
        <div className="space-y-1">
          <h2 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight uppercase">Mentor Portal</h2>
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Academic Guidance & Review</p>
        </div>
        <div className="bg-emerald-600 text-white px-4 py-1.5 rounded-full text-[10px] font-black flex items-center gap-2 shadow-lg shadow-emerald-200 dark:shadow-none uppercase tracking-widest">
          <UserCheck className="w-3 h-3" />
          {students.length} Mentees
        </div>
      </div>

      {error && (
        <div className="bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 p-4 rounded-2xl text-xs font-bold border border-red-100 dark:border-red-900/30 flex items-center gap-3">
          <AlertCircle className="w-4 h-4" />
          {error}
        </div>
      )}

      {/* Search Bar */}
      <div className="relative group">
        <Search className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-400 w-5 h-5 transition-colors group-focus-within:text-emerald-500" />
        <input
          type="text"
          placeholder="Search your mentees..."
          className="w-full pl-14 pr-6 py-4 bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-[2rem] focus:ring-2 focus:ring-emerald-500 outline-none transition-all shadow-sm font-bold text-sm"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {/* Student List */}
      <div className="space-y-4">
        {filteredStudents.map(student => (
          <div key={student.id} className="bg-white dark:bg-slate-800 p-6 rounded-[2.5rem] border border-slate-100 dark:border-slate-700 shadow-sm transition-all hover:shadow-md hover:scale-[1.01]">
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 rounded-2xl bg-slate-100 dark:bg-slate-900 flex items-center justify-center overflow-hidden border-2 border-white dark:border-slate-800 shadow-sm">
                  {student.photoUrl ? (
                    <img src={student.photoUrl} alt={student.name} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                  ) : (
                    <UserCheck className="w-6 h-6 text-slate-400" />
                  )}
                </div>
                <div>
                  <h3 className="font-black text-slate-900 dark:text-white text-lg tracking-tight">{student.name}</h3>
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{student.registerNumber || student.username}</p>
                </div>
              </div>
              
              <div className="text-right">
                <div className={`inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest ${
                  (student.attendance || 0) < 75 
                    ? 'bg-red-50 text-red-600 dark:bg-red-900/20 border border-red-100 dark:border-red-900/30' 
                    : 'bg-emerald-50 text-emerald-600 dark:bg-emerald-900/20 border border-emerald-100 dark:border-emerald-900/30'
                }`}>
                  {student.attendance || 0}% Attendance
                </div>
              </div>
            </div>

            {editingId === student.id ? (
              <div className="mt-6 pt-5 border-t border-slate-50 dark:border-slate-700/50 space-y-4 animate-in slide-in-from-top-2 duration-300">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Attendance %</label>
                    <input
                      type="number"
                      max="100"
                      min="0"
                      className="w-full p-3 bg-slate-50 dark:bg-slate-900 border border-slate-100 dark:border-slate-700 rounded-2xl text-sm font-bold outline-none focus:ring-2 focus:ring-emerald-500"
                      value={editData.attendance}
                      onChange={(e) => setEditData({ ...editData, attendance: parseInt(e.target.value) || 0 })}
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Current CGPA</label>
                    <input
                      type="number"
                      step="0.01"
                      max="10"
                      min="0"
                      className="w-full p-3 bg-slate-50 dark:bg-slate-900 border border-slate-100 dark:border-slate-700 rounded-2xl text-sm font-bold outline-none focus:ring-2 focus:ring-emerald-500"
                      value={editData.cgpa}
                      onChange={(e) => setEditData({ ...editData, cgpa: parseFloat(e.target.value) || 0 })}
                    />
                  </div>
                </div>
                <div className="flex gap-3">
                  <button
                    onClick={() => saveUpdates(student.id)}
                    disabled={updatingId === student.id}
                    className="flex-1 py-3 bg-emerald-600 text-white rounded-2xl text-[10px] font-black uppercase tracking-widest flex items-center justify-center gap-2 shadow-lg shadow-emerald-200 dark:shadow-none active:scale-95 transition-all"
                  >
                    {updatingId === student.id ? <Loader2 className="w-3 h-3 animate-spin" /> : <Save className="w-3 h-3" />}
                    Save Record
                  </button>
                  <button
                    onClick={() => setEditingId(null)}
                    className="px-6 py-3 bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 rounded-2xl text-[10px] font-black uppercase tracking-widest active:scale-95 transition-all"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            ) : (
              <div className="mt-6 pt-5 border-t border-slate-50 dark:border-slate-700/50 flex justify-between items-center">
                <div className="flex items-center gap-4">
                  <div className="flex items-center gap-1.5 text-[10px] font-black text-slate-400 uppercase tracking-widest">
                    <BookOpen className="w-3 h-3" />
                    <span>{student.department || 'General'}</span>
                  </div>
                  <div className="flex items-center gap-1.5 text-[10px] font-black text-slate-400 uppercase tracking-widest">
                    <Star className="w-3 h-3 text-amber-500" />
                    <span>{student.cgpaHistory && student.cgpaHistory.length > 0 ? student.cgpaHistory[student.cgpaHistory.length - 1].cgpa : 'N/A'} CGPA</span>
                  </div>
                </div>
                <button
                  onClick={() => handleEdit(student)}
                  className="px-6 py-2.5 bg-slate-900 dark:bg-slate-700 text-white rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all active:scale-95 shadow-sm"
                >
                  Review & Update
                </button>
              </div>
            )}
            
            {(student.attendance || 0) < 75 && !editingId && (
              <div className="mt-4 p-3 bg-red-50 dark:bg-red-900/20 rounded-2xl flex items-center gap-2 text-[10px] text-red-600 dark:text-red-400 font-black uppercase tracking-widest border border-red-100 dark:border-red-900/30">
                <AlertCircle className="w-3 h-3" />
                Critical: Low Attendance Warning
              </div>
            )}
          </div>
        ))}

        {filteredStudents.length === 0 && (
          <div className="text-center py-20 bg-slate-50 dark:bg-slate-900/50 rounded-[2.5rem] border-2 border-dashed border-slate-200 dark:border-slate-800">
            <UserCheck className="w-12 h-12 text-slate-300 dark:text-slate-700 mx-auto mb-4" />
            <p className="text-xs font-black text-slate-400 uppercase tracking-widest">No mentees found matching your search.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default MentorPortal;
