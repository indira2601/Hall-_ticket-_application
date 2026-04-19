
import React, { useRef, useState } from 'react';
import { Student } from '../types';
import AcademicProfile from './AcademicProfile';
import { apiService } from '../apiService';
import { 
  Bell, 
  Lock, 
  HelpCircle, 
  LogOut, 
  Camera, 
  Plus,
  ChevronRight,
  GraduationCap,
  Loader2
} from 'lucide-react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

interface ProfileProps {
  student: Student | null;
  onLogout: () => void;
  onUpdateStudent: (updatedStudent: Student) => void;
  setHasUnsavedChanges: (hasChanges: boolean) => void;
}

const Profile: React.FC<ProfileProps> = ({ student, onLogout, onUpdateStudent, setHasUnsavedChanges }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [showAcademicProfile, setShowAcademicProfile] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [tempName, setTempName] = useState(student?.name || '');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!student) return null;

  const handleStartEdit = () => {
    setTempName(student.name);
    setIsEditing(true);
    setHasUnsavedChanges(true);
  };

  const handleSaveEdit = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const updated = await apiService.user.updateProfile({ name: tempName });
      onUpdateStudent(updated);
      setIsEditing(false);
      setHasUnsavedChanges(false);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCancelEdit = () => {
    setTempName(student.name);
    setIsEditing(false);
    setHasUnsavedChanges(false);
    setError(null);
  };

  const handleImageClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setIsLoading(true);
      setError(null);
      try {
        const { url } = await apiService.user.uploadFile(file, 'image');
        const updated = await apiService.user.updateProfile({ photoUrl: url });
        onUpdateStudent(updated);
      } catch (err: any) {
        setError(err.message);
      } finally {
        setIsLoading(false);
      }
    }
  };

  if (showAcademicProfile) {
    return <AcademicProfile student={student} onBack={() => setShowAcademicProfile(false)} />;
  }

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-500">
      {error && (
        <div className="bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 p-4 rounded-2xl text-xs font-bold border border-red-100 dark:border-red-900/30">
          {error}
        </div>
      )}

      {/* Profile Header Card */}
      <div className="bg-white dark:bg-slate-800 rounded-[2.5rem] p-8 border border-slate-100 dark:border-slate-700 shadow-sm text-center relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-24 bg-gradient-to-b from-blue-50/50 dark:from-blue-900/10 to-transparent" />
        
        <div className="relative inline-block mb-4 group cursor-pointer" onClick={handleImageClick}>
          <div className="w-32 h-32 rounded-[2.5rem] border-4 border-white dark:border-slate-800 shadow-xl overflow-hidden bg-slate-100 dark:bg-slate-900 transition-transform group-hover:scale-[1.02]">
            {isLoading ? (
              <div className="w-full h-full flex items-center justify-center">
                <Loader2 className="w-8 h-8 animate-spin text-blue-500" />
              </div>
            ) : (
              <img 
                src={student.photoUrl || `https://picsum.photos/seed/${student.username}/200/200`} 
                alt={student.name} 
                className="w-full h-full object-cover transition-transform group-hover:scale-110"
                referrerPolicy="no-referrer"
              />
            )}
          </div>
          {/* Edit Overlay */}
          <div className="absolute inset-0 flex items-center justify-center rounded-[2.5rem] bg-black/30 opacity-0 group-hover:opacity-100 transition-opacity">
            <Camera className="w-8 h-8 text-white" />
          </div>
          <div className="absolute -bottom-1 -right-1 w-10 h-10 bg-blue-600 border-4 border-white dark:border-slate-800 rounded-2xl flex items-center justify-center shadow-lg transition-transform group-hover:scale-110">
             <Plus className="w-5 h-5 text-white stroke-[3px]" />
          </div>
          <input 
            type="file" 
            ref={fileInputRef} 
            className="hidden" 
            accept="image/*" 
            onChange={handleFileChange} 
            disabled={isLoading}
          />
        </div>
        
        <div className="relative z-10">
          {isEditing ? (
            <div className="flex flex-col items-center space-y-3">
              <input 
                type="text" 
                value={tempName} 
                onChange={(e) => setTempName(e.target.value)}
                disabled={isLoading}
                className="text-2xl font-black text-center bg-slate-50 dark:bg-slate-900 border border-blue-200 dark:border-blue-900 rounded-xl px-4 py-1 outline-none focus:ring-2 focus:ring-blue-500"
              />
              <div className="flex gap-2">
                <button 
                  onClick={handleSaveEdit}
                  disabled={isLoading}
                  className="px-4 py-1.5 bg-emerald-500 text-white text-[10px] font-black rounded-full uppercase tracking-widest flex items-center gap-2"
                >
                  {isLoading && <Loader2 className="w-3 h-3 animate-spin" />}
                  Save
                </button>
                <button 
                  onClick={handleCancelEdit}
                  disabled={isLoading}
                  className="px-4 py-1.5 bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-300 text-[10px] font-black rounded-full uppercase tracking-widest"
                >
                  Cancel
                </button>
              </div>
            </div>
          ) : (
            <>
              <h3 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight flex items-center justify-center gap-2">
                {student.name}
                <button onClick={handleStartEdit} className="p-1 hover:bg-slate-100 dark:hover:bg-slate-900 rounded-lg transition-colors">
                  <Plus className="w-4 h-4 text-slate-400 rotate-45" />
                </button>
              </h3>
              <p className="text-sm font-bold text-slate-400 dark:text-slate-500 tracking-wide mt-0.5">{student.registerNumber || student.username}</p>
            </>
          )}
          
          <div className="mt-6 flex flex-wrap justify-center gap-2">
            <span className="px-4 py-1.5 bg-blue-600 text-white text-[10px] font-black rounded-full shadow-lg shadow-blue-200 dark:shadow-none uppercase tracking-widest">{student.role}</span>
            <span className="px-4 py-1.5 bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 text-[10px] font-black rounded-full border border-red-100 dark:border-red-900/30 uppercase tracking-widest">Verified</span>
          </div>
        </div>
      </div>

      {/* Settings Sections */}
      <div className="bg-white dark:bg-slate-800 rounded-[2.5rem] overflow-hidden border border-slate-100 dark:border-slate-700 shadow-sm">
        <div className="px-8 py-5 border-b border-slate-50 dark:border-slate-700/50 flex items-center justify-between bg-slate-50/30 dark:bg-slate-900/30">
          <h4 className="font-black text-slate-900 dark:text-white text-[10px] uppercase tracking-[0.2em]">Account Settings</h4>
          <div className="w-1.5 h-1.5 rounded-full bg-blue-500 animate-pulse" />
        </div>
        <div className="divide-y divide-slate-50 dark:divide-slate-700/50">
          {[
            { 
              label: 'Academic Profile', 
              icon: <GraduationCap className="w-5 h-5" />, 
              action: () => setShowAcademicProfile(true),
              highlight: true
            },
            { label: 'Notifications', icon: <Bell className="w-5 h-5" /> },
            { label: 'Privacy & Security', icon: <Lock className="w-5 h-5" /> },
            { label: 'Support & Help', icon: <HelpCircle className="w-5 h-5" /> }
          ].map((item, idx) => (
            <button 
              key={idx} 
              onClick={item.action}
              className="w-full flex items-center justify-between px-8 py-5 hover:bg-slate-50 dark:hover:bg-slate-900/50 transition-all group active:bg-slate-100 dark:active:bg-slate-900"
            >
              <div className="flex items-center space-x-5">
                <div className={cn(
                  "w-10 h-10 rounded-2xl flex items-center justify-center transition-colors",
                  item.highlight 
                    ? "bg-blue-50 dark:bg-blue-900/20 text-blue-600" 
                    : "bg-slate-50 dark:bg-slate-900 text-slate-400 group-hover:text-slate-600 dark:group-hover:text-slate-300"
                )}>
                  {item.icon}
                </div>
                <span className={cn(
                  "text-sm font-bold transition-colors",
                  item.highlight ? "text-slate-900 dark:text-white" : "text-slate-600 dark:text-slate-400 group-hover:text-slate-900 dark:group-hover:text-white"
                )}>
                  {item.label}
                </span>
              </div>
              <ChevronRight className="w-4 h-4 text-slate-300 group-hover:text-slate-400 group-hover:translate-x-0.5 transition-all" />
            </button>
          ))}
          
          <button 
            onClick={onLogout}
            className="w-full flex items-center space-x-5 px-8 py-6 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/10 transition-all active:bg-red-100 dark:active:bg-red-900/20 group"
          >
            <div className="w-10 h-10 rounded-2xl bg-red-50 dark:bg-red-900/20 flex items-center justify-center group-hover:scale-110 transition-transform">
              <LogOut className="w-5 h-5" />
            </div>
            <span className="text-sm font-black uppercase tracking-widest">Logout Session</span>
          </button>
        </div>
      </div>

      <div className="flex flex-col items-center space-y-2 pb-6">
        <p className="text-[10px] font-black text-slate-300 dark:text-slate-600 uppercase tracking-[0.3em]">ExamPass v2.4.0</p>
        <div className="flex space-x-1">
          <div className="w-1 h-1 rounded-full bg-slate-200 dark:bg-slate-800" />
          <div className="w-1 h-1 rounded-full bg-slate-200 dark:bg-slate-800" />
          <div className="w-1 h-1 rounded-full bg-slate-200 dark:bg-slate-800" />
        </div>
      </div>
    </div>
  );
};

export default Profile;
