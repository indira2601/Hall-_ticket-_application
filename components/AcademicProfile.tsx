
import React from 'react';
import { Student } from '../types';
import { 
  ChevronLeft, 
  UserCircle, 
  Phone, 
  TrendingUp, 
  Award, 
  BookOpen,
  Info
} from 'lucide-react';
import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  AreaChart,
  Area
} from 'recharts';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

interface AcademicProfileProps {
  student: Student;
  onBack: () => void;
}

const AcademicProfile: React.FC<AcademicProfileProps> = ({ student, onBack }) => {
  const cgpaData = student.cgpaHistory || [];
  const averageCgpa = cgpaData.length > 0
    ? (cgpaData.reduce((acc, curr) => acc + curr.cgpa, 0) / cgpaData.length).toFixed(2)
    : 'N/A';

  // Prepare data for chart
  const chartData = cgpaData.map((item, index) => ({
    name: `S${index + 1}`,
    cgpa: item.cgpa,
    fullSemester: item.semester
  }));

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-500 pb-10">
      {/* Header */}
      <div className="flex items-center justify-between">
        <button 
          onClick={onBack}
          className="p-2 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700 transition-all active:scale-90"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>
        <h2 className="text-lg font-bold text-slate-900 dark:text-white tracking-tight">Academic Profile</h2>
        <div className="w-9" /> {/* Spacer for centering */}
      </div>

      {/* Student Summary Card - Minimal & Clean */}
      <div className="bg-white dark:bg-slate-800 rounded-[2rem] p-6 border border-slate-100 dark:border-slate-700 shadow-sm">
        <div className="flex items-center space-x-4">
          <div className="w-16 h-16 rounded-2xl bg-blue-50 dark:bg-blue-900/20 flex items-center justify-center text-blue-600">
            <UserCircle className="w-10 h-10" />
          </div>
          <div>
            <h3 className="text-xl font-bold text-slate-900 dark:text-white">{student.name}</h3>
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">{student.registerNumber}</p>
            <p className="text-[10px] text-blue-900 dark:text-blue-200 font-bold uppercase tracking-wider mt-1">{student.course?.split(' - ')[0]}</p>
          </div>
        </div>
      </div>

      {/* Performance Overview - Minimalist Color Changes */}
      <div className="grid grid-cols-2 gap-4">
        <div className="bg-emerald-500 rounded-[2rem] p-5 text-white shadow-lg shadow-emerald-200 dark:shadow-none overflow-hidden relative">
          <div className="absolute -right-4 -top-4 w-20 h-20 bg-white/10 rounded-full blur-xl" />
          <div className="relative z-10">
            <Award className="w-5 h-5 mb-2 opacity-80" />
            <p className="text-[10px] font-bold uppercase tracking-widest opacity-80">Current CGPA</p>
            <div className="flex items-baseline space-x-1">
              <span className="text-3xl font-black">{averageCgpa}</span>
              <span className="text-[10px] font-bold opacity-80">/ 10.0</span>
            </div>
          </div>
        </div>

        <div className="bg-slate-900 dark:bg-slate-950 rounded-[2rem] p-5 text-white shadow-lg shadow-slate-200 dark:shadow-none overflow-hidden relative">
          <div className="absolute -right-4 -top-4 w-20 h-20 bg-white/10 rounded-full blur-xl" />
          <div className="relative z-10">
            <TrendingUp className="w-5 h-5 mb-2 opacity-80" />
            <p className="text-[10px] font-bold uppercase tracking-widest opacity-80">Semester</p>
            <div className="flex items-baseline space-x-1">
              <span className="text-3xl font-black">{student.semester?.match(/\d+/)?.[0] || '0'}</span>
              <span className="text-[10px] font-bold opacity-80">Active</span>
            </div>
          </div>
        </div>
      </div>

      {/* CGPA Trend Chart - Technical & Precise */}
      <div className="bg-white dark:bg-slate-800 rounded-[2rem] p-6 border border-slate-100 dark:border-slate-700 shadow-sm">
        <div className="flex items-center justify-between mb-6">
          <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest">Performance Trend</h4>
          <TrendingUp className="w-4 h-4 text-emerald-500" />
        </div>
        <div className="h-40 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData}>
              <defs>
                <linearGradient id="colorCgpa" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#10b981" stopOpacity={0.3}/>
                  <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
              <XAxis 
                dataKey="name" 
                axisLine={false} 
                tickLine={false} 
                tick={{ fontSize: 10, fontWeight: 600, fill: '#94a3b8' }}
              />
              <YAxis 
                domain={[0, 10]} 
                hide 
              />
              <Tooltip 
                contentStyle={{ 
                  borderRadius: '12px', 
                  border: 'none', 
                  boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)',
                  fontSize: '10px',
                  fontWeight: 'bold'
                }}
                cursor={{ stroke: '#10b981', strokeWidth: 1 }}
              />
              <Area 
                type="monotone" 
                dataKey="cgpa" 
                stroke="#10b981" 
                strokeWidth={3} 
                fillOpacity={1} 
                fill="url(#colorCgpa)" 
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Mentor Information - Specialist Tool Feel */}
      <div className="bg-white dark:bg-slate-800 rounded-[2rem] p-6 border border-slate-100 dark:border-slate-700 shadow-sm">
        <div className="flex items-center justify-between mb-4">
          <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest">Assigned Mentor</h4>
          <div className="w-8 h-8 rounded-full bg-emerald-50 dark:bg-emerald-900/20 flex items-center justify-center text-emerald-600">
            <BookOpen className="w-4 h-4" />
          </div>
        </div>
        <div className="flex items-center justify-between">
          <div>
            <p className="text-lg font-bold text-red-600 dark:text-red-400">{student.mentorName || 'Not Assigned'}</p>
            <div className="flex items-center space-x-2 mt-1">
              <Phone className="w-3 h-3 text-slate-400" />
              <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">{student.mentorPhone || 'N/A'}</p>
            </div>
          </div>
          <button className="px-4 py-2 bg-slate-900 dark:bg-slate-700 text-white text-[10px] font-bold uppercase tracking-widest rounded-xl active:scale-95 transition-transform">
            Contact
          </button>
        </div>
      </div>

      {/* Current Subjects */}
      {student.subjects && student.subjects.length > 0 && (
        <div className="bg-white dark:bg-slate-800 rounded-[2rem] p-6 border border-slate-100 dark:border-slate-700 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest">Current Subjects</h4>
            <div className="w-8 h-8 rounded-full bg-blue-50 dark:bg-blue-900/20 flex items-center justify-center text-blue-600">
              <BookOpen className="w-4 h-4" />
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            {student.subjects.map((subject, idx) => (
              <span key={idx} className="px-3 py-1.5 bg-slate-100 dark:bg-slate-900 text-slate-700 dark:text-slate-300 text-[10px] font-bold rounded-lg border border-slate-200 dark:border-slate-700">
                {subject}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Semester History - Data Grid Style */}
      <div className="bg-white dark:bg-slate-800 rounded-[2rem] overflow-hidden border border-slate-100 dark:border-slate-700 shadow-sm">
        <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-700 flex justify-between items-center bg-slate-50/50 dark:bg-slate-900/50">
          <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Semester History</h4>
          <span className="text-[10px] font-black text-blue-900 bg-blue-50 dark:bg-blue-900/20 px-2 py-1 rounded-lg border border-blue-100 dark:border-blue-900/30">
            {cgpaData.length} RECORDS
          </span>
        </div>
        <div className="divide-y divide-slate-50 dark:divide-slate-700">
          {cgpaData.map((item, idx) => (
            <div key={idx} className="px-6 py-4 flex items-center justify-between hover:bg-slate-50 dark:hover:bg-slate-900/30 transition-colors group">
              <div className="flex items-center space-x-4">
                <div className="w-10 h-10 rounded-xl bg-slate-100 dark:bg-slate-900 flex items-center justify-center text-slate-400 font-mono text-xs group-hover:bg-blue-500 group-hover:text-white transition-colors">
                  0{idx + 1}
                </div>
                <div>
                  <p className="text-sm font-bold text-slate-900 dark:text-white">{item.semester}</p>
                  <p className="text-[9px] text-slate-400 font-bold uppercase tracking-tighter">Academic Year 2023-24</p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-lg font-black text-slate-900 dark:text-white tabular-nums">{item.cgpa.toFixed(2)}</p>
                <div className="flex items-center justify-end space-x-1">
                  <div className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                  <p className="text-[9px] text-emerald-500 font-bold uppercase tracking-tighter">Cleared</p>
                </div>
              </div>
            </div>
          ))}
          {cgpaData.length === 0 && (
            <div className="p-10 text-center">
              <Info className="w-8 h-8 text-slate-300 mx-auto mb-2" />
              <p className="text-slate-400 text-xs font-medium italic">No academic history found.</p>
            </div>
          )}
        </div>
      </div>

      {/* Footer Note */}
      <div className="flex items-start space-x-3 px-2">
        <div className="p-1 bg-amber-50 dark:bg-amber-900/20 rounded-lg text-amber-500">
          <Info className="w-3 h-3" />
        </div>
        <p className="text-[10px] text-slate-500 dark:text-slate-400 font-medium leading-relaxed">
          Data reflected here is verified by the Office of Academic Affairs. For corrections, please submit a request through the portal.
        </p>
      </div>
    </div>
  );
};

export default AcademicProfile;
