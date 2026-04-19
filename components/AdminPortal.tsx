
import React, { useState, useEffect } from 'react';
import { Student } from '../types';
import { apiService } from '../apiService';
import { Search, CheckCircle, XCircle, DollarSign, Users, Loader2, AlertCircle } from 'lucide-react';

const AdminPortal: React.FC = () => {
  const [students, setStudents] = useState<Student[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  useEffect(() => {
    fetchStudents();
  }, []);

  const fetchStudents = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await apiService.admin.getStudents();
      setStudents(data);
    } catch (err: any) {
      setError(err.message || 'Failed to fetch students');
    } finally {
      setLoading(false);
    }
  };

  const toggleFeeStatus = async (studentId: string, currentStatus: string) => {
    const newStatus = currentStatus === 'paid' ? 'pending' : 'paid';
    setUpdatingId(studentId);
    try {
      await apiService.admin.updateFees(studentId, newStatus);
      setStudents(students.map(s => s.id === studentId ? { ...s, feesStatus: newStatus as any } : s));
    } catch (err: any) {
      setError(err.message || 'Failed to update fee status');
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
        <Loader2 className="w-10 h-10 animate-spin text-blue-600" />
        <p className="text-xs font-black text-slate-400 uppercase tracking-widest">Initializing Admin Panel...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex items-center justify-between">
        <div className="space-y-1">
          <h2 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight uppercase">Admin Portal</h2>
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Manage Student Records</p>
        </div>
        <div className="bg-blue-600 text-white px-4 py-1.5 rounded-full text-[10px] font-black flex items-center gap-2 shadow-lg shadow-blue-200 dark:shadow-none uppercase tracking-widest">
          <Users className="w-3 h-3" />
          {students.length} Students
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
        <Search className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-400 w-5 h-5 transition-colors group-focus-within:text-blue-500" />
        <input
          type="text"
          placeholder="Search by name or register number..."
          className="w-full pl-14 pr-6 py-4 bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-[2rem] focus:ring-2 focus:ring-blue-500 outline-none transition-all shadow-sm font-bold text-sm"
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
                    <Users className="w-6 h-6 text-slate-400" />
                  )}
                </div>
                <div>
                  <h3 className="font-black text-slate-900 dark:text-white text-lg tracking-tight">{student.name}</h3>
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{student.registerNumber || student.username}</p>
                </div>
              </div>
              
              <div className="text-right">
                <div className={`inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest ${
                  student.feesStatus === 'paid' 
                    ? 'bg-emerald-50 text-emerald-600 dark:bg-emerald-900/20 border border-emerald-100 dark:border-emerald-900/30' 
                    : 'bg-red-50 text-red-600 dark:bg-red-900/20 border border-red-100 dark:border-red-900/30'
                }`}>
                  {student.feesStatus === 'paid' ? <CheckCircle className="w-3 h-3" /> : <XCircle className="w-3 h-3" />}
                  Fees {student.feesStatus || 'Pending'}
                </div>
              </div>
            </div>

            <div className="mt-6 pt-5 border-t border-slate-50 dark:border-slate-700/50 flex justify-between items-center">
              <div className="flex items-center gap-2 text-[10px] font-black text-slate-400 uppercase tracking-widest">
                <DollarSign className="w-3 h-3" />
                <span>Payment Control</span>
              </div>
              <button
                onClick={() => toggleFeeStatus(student.id, student.feesStatus || 'pending')}
                disabled={updatingId === student.id}
                className={`px-6 py-2.5 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all active:scale-95 flex items-center gap-2 ${
                  student.feesStatus === 'paid' 
                    ? 'bg-red-50 text-red-600 hover:bg-red-100 dark:bg-red-900/20' 
                    : 'bg-emerald-50 text-emerald-600 hover:bg-emerald-100 dark:bg-emerald-900/20'
                }`}
              >
                {updatingId === student.id && <Loader2 className="w-3 h-3 animate-spin" />}
                Mark as {student.feesStatus === 'paid' ? 'Pending' : 'Paid'}
              </button>
            </div>
          </div>
        ))}

        {filteredStudents.length === 0 && (
          <div className="text-center py-20 bg-slate-50 dark:bg-slate-900/50 rounded-[2.5rem] border-2 border-dashed border-slate-200 dark:border-slate-800">
            <Users className="w-12 h-12 text-slate-300 dark:text-slate-700 mx-auto mb-4" />
            <p className="text-xs font-black text-slate-400 uppercase tracking-widest">No students found matching your search.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminPortal;
