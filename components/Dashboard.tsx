
import React, { useState, useEffect, useMemo } from 'react';
import { Student } from '../types';
import { MOCK_EXAMS } from '../constants';

interface DashboardProps {
  student: Student | null;
  onOpenTicket: () => void;
}

const Dashboard: React.FC<DashboardProps> = ({ student, onOpenTicket }) => {
  const [timeLeft, setTimeLeft] = useState({
    days: 0,
    hours: 0,
    minutes: 0,
    seconds: 0
  });
  const [reminders, setReminders] = useState<string[]>(() => {
    const saved = localStorage.getItem('exam_reminders');
    return saved ? JSON.parse(saved) : [];
  });
  const [showToast, setShowToast] = useState<{show: boolean, msg: string}>({ show: false, msg: '' });

  const exams = useMemo(() => {
    if (student?.exams && student.exams.length > 0) return student.exams;
    if (student?.subjects && student.subjects.length > 0) {
      // Use register number to seed some variety in dates and venues
      const regSeed = student.registerNumber ? 
        student.registerNumber.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0) : 0;
      
      const venues = ['Main Block - Hall 101', 'Science Wing - Room 204', 'Tech Park - Floor 3', 'Library Hall - A', 'Main Auditorium'];
      
      return student.subjects.map((subject, index) => {
        const venueIdx = (regSeed + index) % venues.length;
        const dayOffset = (regSeed % 5) + (index * 2);
        
        return {
          id: `EX-S-${index}-${regSeed}`,
          subjectCode: `${student.department?.slice(0, 2).toUpperCase() || 'EX'}${200 + index}`,
          subjectName: subject,
          date: `2026-05-${10 + dayOffset}`,
          time: index % 2 === 0 ? '09:30 AM - 12:30 PM' : '02:00 PM - 05:00 PM',
          venue: venues[venueIdx],
        };
      });
    }
    return MOCK_EXAMS;
  }, [student?.exams, student?.subjects]);

  const nextExam = useMemo(() => {
    const now = new Date().getTime();
    const futureExams = exams
      .filter(e => new Date(`${e.date}T09:30:00`).getTime() > now)
      .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
    
    return futureExams.length > 0 ? futureExams[0] : exams[0];
  }, [exams]);

  const currentCgpa = useMemo(() => {
    if (!student?.cgpaHistory || student.cgpaHistory.length === 0) return null;
    return student.cgpaHistory[student.cgpaHistory.length - 1].cgpa;
  }, [student?.cgpaHistory]);

  useEffect(() => {
    const calculateTimeLeft = () => {
      const targetDate = new Date(`${nextExam.date}T09:30:00`).getTime();
      const now = new Date().getTime();
      const distance = targetDate - now;

      if (distance < 0) {
        return { days: 0, hours: 0, minutes: 0, seconds: 0 };
      }

      return {
        days: Math.floor(distance / (1000 * 60 * 60 * 24)),
        hours: Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60)),
        minutes: Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60)),
        seconds: Math.floor((distance % (1000 * 60)) / 1000)
      };
    };

    const interval = setInterval(() => {
      setTimeLeft(calculateTimeLeft());
    }, 1000);

    return () => clearInterval(interval);
  }, [nextExam.date]);

  useEffect(() => {
    localStorage.setItem('exam_reminders', JSON.stringify(reminders));
  }, [reminders]);

  const toggleReminder = async (examId: string, subjectName: string) => {
    if (reminders.includes(examId)) {
      setReminders(reminders.filter(id => id !== examId));
      triggerToast(`Reminder removed for ${subjectName}`);
    } else {
      // Request permission if not granted
      if ('Notification' in window && Notification.permission !== 'granted') {
        try {
          await Notification.requestPermission();
        } catch (e) {
          console.warn('Notifications blocked or not supported in this environment');
        }
      }
      
      setReminders([...reminders, examId]);
      triggerToast(`Reminder set for ${subjectName}!`);
    }
  };

  const triggerToast = (msg: string) => {
    setShowToast({ show: true, msg });
    setTimeout(() => setShowToast({ show: false, msg: '' }), 3000);
  };

  // Logic to hide units that are zero, but keep Minutes and Seconds always visible for the "ticker" effect
  const timerItems = [
    { label: 'Days', val: timeLeft.days, id: 'days' },
    { label: 'Hrs', val: timeLeft.hours, id: 'hrs' },
    { label: 'Min', val: timeLeft.minutes, id: 'min' },
    { label: 'Sec', val: timeLeft.seconds, id: 'sec' }
  ];

  const visibleItems = timerItems.filter((item, index) => {
    // Always show Minutes and Seconds
    if (item.id === 'min' || item.id === 'sec') return true;
    // Show Days/Hours only if they are > 0
    if (item.val > 0) return true;
    // Or show if a preceding unit is active (e.g., if Days > 0, show Hours even if 0)
    const precedingActive = timerItems.slice(0, index).some(p => p.val > 0);
    return precedingActive;
  });

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-500 relative">
      <style>{`
        @keyframes pulse-soft {
          0%, 100% { transform: scale(1); opacity: 1; }
          50% { transform: scale(1.05); opacity: 0.9; }
        }
        .animate-pulse-soft {
          animation: pulse-soft 2s infinite ease-in-out;
        }
        .sec-ticker {
          transition: transform 0.2s cubic-bezier(0.175, 0.885, 0.32, 1.275);
        }
        @keyframes slide-up {
          from { transform: translateY(100%); opacity: 0; }
          to { transform: translateY(0); opacity: 1; }
        }
        .animate-slide-up {
          animation: slide-up 0.3s ease-out forwards;
        }
      `}</style>

      {/* Toast Notification */}
      {showToast.show && (
        <div className="fixed top-20 left-1/2 -translate-x-1/2 z-50 w-[80%] max-w-xs bg-slate-900 dark:bg-white text-white dark:text-slate-900 px-4 py-3 rounded-2xl shadow-2xl flex items-center space-x-3 animate-slide-up border border-white/10 dark:border-slate-200">
          <div className="w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center flex-shrink-0">
            <BellIcon className="w-4 h-4 text-white" />
          </div>
          <p className="text-xs font-bold">{showToast.msg}</p>
        </div>
      )}
      
      <header className="space-y-1">
        {/* High contrast greeting for white background */}
        <h2 className="text-3xl font-extrabold tracking-tight">
          <span className="text-blue-600">Hello, </span>
          <span className="text-blue-900">{student?.name || 'Student'}</span> 👋
        </h2>
        <div className="flex flex-wrap gap-2 mt-2">
          {student?.mentorName && (
            <span className="text-[10px] font-bold bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-400 px-2 py-1 rounded-full border border-red-200 dark:border-red-900/50">
              Mentor: {student.mentorName}
            </span>
          )}
          {currentCgpa && (
            <span className="text-[10px] font-bold bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-400 px-2 py-1 rounded-full border border-red-200 dark:border-red-900/50">
              CGPA: {currentCgpa}
            </span>
          )}
        </div>
        
        {/* Alerts Section */}
        <div className="flex flex-col gap-2 mt-3">
          {student?.feesStatus === 'pending' && (
            <div className="flex items-center gap-2 p-3 bg-red-50 dark:bg-red-900/20 border border-red-100 dark:border-red-800 rounded-2xl text-red-600 dark:text-red-400 text-xs font-bold animate-pulse">
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" x2="12" y1="8" y2="12"/><line x1="12" x2="12.01" y1="16" y2="16"/></svg>
              FEES PENDING: Please clear your dues to avoid hall ticket issues.
            </div>
          )}
          {student?.attendance !== undefined && student.attendance < 75 && (
            <div className="flex items-center gap-2 p-3 bg-amber-50 dark:bg-amber-900/20 border border-amber-100 dark:border-amber-800 rounded-2xl text-amber-600 dark:text-amber-400 text-xs font-bold">
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" x2="12" y1="9" y2="13"/><line x1="12" x2="12.01" y1="17" y2="17"/></svg>
              LOW ATTENDANCE: {student.attendance}% (Required: 75%)
            </div>
          )}
        </div>
      </header>

      {/* Countdown Card */}
      <div className="bg-blue-600 rounded-3xl p-6 text-white shadow-xl shadow-blue-200 dark:shadow-none overflow-hidden relative animate-pulse-soft">
        <div className="absolute top-0 right-0 -mr-8 -mt-8 w-32 h-32 bg-white/10 rounded-full blur-2xl"></div>
        <div className="relative z-10">
          <div className="flex justify-between items-start mb-6">
            <div>
              <div className="flex items-center space-x-2 mb-1">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-red-500"></span>
                </span>
                <p className="text-blue-100 text-[10px] font-bold uppercase tracking-widest">Live Ticker</p>
              </div>
              <h3 className="text-xl font-bold leading-tight text-red-100">{nextExam.subjectName}</h3>
            </div>
            <span className="bg-white/20 px-2 py-1 rounded text-[10px] font-bold uppercase tracking-widest backdrop-blur-md border border-white/10">{nextExam.subjectCode}</span>
          </div>

          <div className={`grid gap-2 text-center transition-all duration-500`} style={{ gridTemplateColumns: `repeat(${visibleItems.length}, minmax(0, 1fr))` }}>
            {visibleItems.map((item) => (
              <div key={item.id} className="bg-white/10 backdrop-blur-md rounded-2xl py-4 border border-white/10 shadow-inner">
                <div className={`text-3xl font-black tabular-nums leading-none mb-1 drop-shadow-md text-red-100 ${item.id === 'sec' ? 'sec-ticker scale-110' : ''}`}>
                  {String(item.val).padStart(2, '0')}
                </div>
                <div className="text-[10px] opacity-70 uppercase font-bold tracking-widest">{item.label}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Quick Action */}
      <button 
        onClick={onOpenTicket}
        className="w-full flex items-center justify-between p-5 bg-white dark:bg-slate-800 rounded-3xl border border-slate-200 dark:border-slate-700 shadow-sm hover:border-blue-400 hover:shadow-md transition-all active:scale-95 group"
      >
        <div className="flex items-center space-x-4">
          <div className="w-12 h-12 bg-blue-50 dark:bg-blue-900/30 rounded-2xl flex items-center justify-center text-blue-600 group-hover:scale-110 transition-transform">
            <svg xmlns="http://www.w3.org/2000/svg" className="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="18" height="18" x="3" y="3" rx="2" ry="2"/><line x1="3" x2="21" y1="9" y2="9"/><line x1="9" x2="9" y1="21" y2="9"/></svg>
          </div>
          <div className="text-left">
            <p className="font-bold text-slate-900 dark:text-white">View Hall Ticket</p>
            <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">Digital verification & PDF</p>
          </div>
        </div>
        <div className="w-8 h-8 rounded-full bg-slate-50 dark:bg-slate-900 flex items-center justify-center text-slate-400 group-hover:text-blue-600 group-hover:bg-blue-50 transition-colors">
          <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5 transition-transform group-hover:translate-x-0.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m9 18 6-6-6-6"/></svg>
        </div>
      </button>

      {/* Schedule List */}
      <section className="space-y-4">
        <div className="flex items-center justify-between px-1">
          <h3 className="font-bold text-slate-900 dark:text-white">Exam Schedule</h3>
          <span className="text-[10px] font-black text-blue-900 bg-blue-50 dark:bg-blue-900/20 px-2 py-1 rounded-lg border border-blue-100 dark:border-blue-900/30 uppercase tracking-tighter">{exams.length} Papers</span>
        </div>
        
        <div className="space-y-3">
          {exams.map((exam) => (
            <div key={exam.id} className="bg-white dark:bg-slate-800 p-4 rounded-2xl border border-slate-100 dark:border-slate-700 flex items-center space-x-4 hover:border-blue-200 transition-colors cursor-default relative group">
              <div className="flex-shrink-0 w-12 h-12 bg-slate-50 dark:bg-slate-900 rounded-2xl flex flex-col items-center justify-center border border-slate-100 dark:border-slate-700 shadow-sm">
                <span className="text-[9px] text-slate-400 font-black uppercase tracking-tighter">{new Date(exam.date).toLocaleString('default', { month: 'short' })}</span>
                <span className="text-xl font-black text-slate-900 dark:text-white leading-none">{new Date(exam.date).getDate()}</span>
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-bold text-slate-900 dark:text-white truncate text-sm">{exam.subjectName}</p>
                <div className="flex items-center text-[11px] text-slate-500 dark:text-slate-400 space-x-3 mt-1 font-semibold">
                  <span className="flex items-center"><svg xmlns="http://www.w3.org/2000/svg" className="w-3 h-3 mr-1 text-blue-500/60" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>{exam.time?.split(' - ')[0] || exam.time}</span>
                  <span className="flex items-center"><svg xmlns="http://www.w3.org/2000/svg" className="w-3 h-3 mr-1 text-blue-500/60" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>{exam.venue?.split(' - ')[0] || exam.venue}</span>
                </div>
              </div>
              
              {/* Reminder Toggle */}
              <button 
                onClick={(e) => {
                  e.stopPropagation();
                  toggleReminder(exam.id, exam.subjectName);
                }}
                className={`p-2 rounded-xl transition-all ${reminders.includes(exam.id) ? 'bg-blue-600 text-white shadow-lg shadow-blue-200 dark:shadow-none' : 'bg-slate-50 dark:bg-slate-900 text-slate-400 hover:text-blue-600'}`}
                title={reminders.includes(exam.id) ? "Remove Reminder" : "Set Reminder"}
              >
                <BellIcon className={`w-5 h-5 ${reminders.includes(exam.id) ? 'animate-bounce' : ''}`} />
              </button>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};

const BellIcon = ({ className }: { className?: string }) => (
  <svg xmlns="http://www.w3.org/2000/svg" className={className} width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/></svg>
);

export default Dashboard;
