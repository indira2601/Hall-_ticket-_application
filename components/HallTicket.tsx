
import React, { useRef, useState } from 'react';
import { Student } from '../types';
import { MOCK_EXAMS } from '../constants';
import { QRCodeSVG } from 'qrcode.react';
import html2canvas from 'html2canvas';
import { jsPDF } from 'jspdf';

interface HallTicketProps {
  student: Student | null;
}

const HallTicket: React.FC<HallTicketProps> = ({ student }) => {
  const ticketRef = useRef<HTMLDivElement>(null);
  const [downloading, setDownloading] = useState(false);

  const handleDownload = async () => {
    if (!ticketRef.current) return;
    
    setDownloading(true);
    try {
      const element = ticketRef.current;
      
      const originalStyle = element.getAttribute('style') || '';
      element.style.borderRadius = '0';
      element.style.boxShadow = 'none';
      element.style.border = '1px solid #e2e8f0';

      const canvas = await html2canvas(element, {
        scale: 2,
        useCORS: true,
        backgroundColor: '#ffffff',
        logging: false,
      });

      element.setAttribute('style', originalStyle);

      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF({
        orientation: 'portrait',
        unit: 'px',
        format: [canvas.width / 2, canvas.height / 2],
      });

      pdf.addImage(imgData, 'PNG', 0, 0, canvas.width / 2, canvas.height / 2);
      pdf.save(`HallTicket_${student?.registerNumber || 'Student'}.pdf`);
    } catch (error) {
      console.error('PDF Generation failed', error);
      alert('Failed to generate PDF. Please try again.');
    } finally {
      setDownloading(false);
    }
  };

  if (!student) return null;

  const exams = (() => {
    if (student.exams && student.exams.length > 0) return student.exams;
    if (student.subjects && student.subjects.length > 0) {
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
  })();

  const isBlocked = student.feesStatus === 'pending' || (student.attendance !== undefined && student.attendance < 75);

  return (
    <div className="space-y-6 animate-in fade-in zoom-in-95 duration-500">
      <div className="flex items-center justify-between mb-2">
        <h2 className="text-xl font-bold text-slate-900 dark:text-white">Examination Ticket</h2>
        {!isBlocked && (
          <button 
            onClick={handleDownload}
            disabled={downloading}
            className="flex items-center space-x-2 text-sm font-semibold text-blue-600 hover:text-blue-700 bg-blue-50 dark:bg-blue-900/20 px-4 py-2 rounded-full transition-all active:scale-95"
          >
            {downloading ? (
               <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
            ) : (
              <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" x2="12" y1="15" y2="3"/></svg>
            )}
            <span>{downloading ? 'Preparing...' : 'Download'}</span>
          </button>
        )}
      </div>

      {isBlocked ? (
        <div className="bg-white dark:bg-slate-800 p-10 rounded-3xl border-2 border-dashed border-red-200 dark:border-red-900/50 text-center space-y-6 shadow-sm">
          <div className="w-20 h-20 bg-red-50 dark:bg-red-900/20 rounded-full flex items-center justify-center mx-auto text-red-600">
            <svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><line x1="15" x2="9" y1="9" y2="15"/><line x1="9" x2="15" y1="9" y2="15"/></svg>
          </div>
          <div className="space-y-2">
            <h3 className="text-2xl font-bold text-slate-900 dark:text-white">Hall Ticket Blocked</h3>
            <p className="text-sm text-slate-500 dark:text-slate-400 max-w-xs mx-auto">
              Your examination hall ticket has been temporarily restricted due to the following reasons:
            </p>
          </div>
          <div className="bg-red-50/50 dark:bg-red-900/10 p-4 rounded-2xl border border-red-100 dark:border-red-900/30 inline-block text-left min-w-[240px]">
            <ul className="space-y-2">
              {student.feesStatus === 'pending' && (
                <li className="flex items-center gap-2 text-xs font-bold text-red-600 dark:text-red-400">
                  <div className="w-1.5 h-1.5 rounded-full bg-red-600"></div>
                  Pending Fee Dues
                </li>
              )}
              {student.attendance !== undefined && student.attendance < 75 && (
                <li className="flex items-center gap-2 text-xs font-bold text-red-600 dark:text-red-400">
                  <div className="w-1.5 h-1.5 rounded-full bg-red-600"></div>
                  Low Attendance ({student.attendance}%)
                </li>
              )}
            </ul>
          </div>
          <div className="pt-4">
            <p className="text-[10px] text-slate-400 uppercase font-black tracking-widest">Please contact the Controller of Examinations</p>
          </div>
        </div>
      ) : (
        <div 
          ref={ticketRef}
          className="bg-white dark:bg-slate-800 rounded-3xl border border-slate-200 dark:border-slate-700 shadow-sm overflow-hidden relative"
        >
          {/* Academic Header */}
          <div className="p-6 bg-slate-50/50 dark:bg-slate-900/50 border-b border-slate-200 dark:border-slate-700 text-center">
            <p className="text-[10px] font-bold text-blue-600 dark:text-blue-400 tracking-[0.2em] uppercase mb-1">Official Hall Ticket</p>
            <h3 className="text-lg font-bold text-slate-900 dark:text-white leading-tight uppercase">{student.collegeName}</h3>
            <p className="text-[10px] text-slate-500 dark:text-slate-400 mt-1">End Semester Examinations - May 2026</p>
          </div>

          {/* Student Details Section */}
          <div className="p-6">
            <div className="flex items-start space-x-4 mb-6">
              <div className="relative">
                <img 
                  src={student.photoUrl} 
                  alt={student.name} 
                  className="w-24 h-28 object-cover rounded-xl border-2 border-slate-200 dark:border-slate-600 shadow-sm bg-white"
                />
                <div className="absolute -bottom-2 -right-2 bg-white dark:bg-slate-800 p-1.5 rounded-lg border border-slate-100 dark:border-slate-700 shadow-sm">
                   <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4 text-green-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M20 6 9 17l-5-5"/></svg>
                </div>
              </div>
              <div className="flex-1 space-y-3 pt-1">
                <div>
                  <p className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Name of Candidate</p>
                  <p className="font-bold text-slate-900 dark:text-white text-base leading-none">{student.name}</p>
                </div>
                <div>
                  <p className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Register Number</p>
                  <p className="font-mono text-sm font-semibold text-slate-900 dark:text-white">{student.registerNumber}</p>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-y-4 mb-6">
              <div>
                <p className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Course</p>
                <p className="text-xs font-semibold text-slate-800 dark:text-slate-200">{student.course?.split(' - ')[0] || student.course || 'N/A'}</p>
              </div>
              <div>
                <p className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Semester</p>
                <p className="text-xs font-semibold text-slate-800 dark:text-slate-200">{student.semester}</p>
              </div>
              <div className="col-span-2">
                <p className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Department</p>
                <p className="text-xs font-semibold text-slate-800 dark:text-slate-200">{student.department}</p>
              </div>
            </div>

            {/* Exam Table */}
            <div className="space-y-2 mb-6">
               <p className="text-[10px] uppercase font-bold text-slate-400 tracking-wider mb-2">Permitted Subjects</p>
               <div className="overflow-hidden border border-slate-100 dark:border-slate-700 rounded-xl">
                 <table className="w-full text-left text-[10px]">
                   <thead className="bg-slate-50 dark:bg-slate-900/50 text-slate-400 font-bold uppercase">
                     <tr>
                       <th className="px-3 py-2">Code</th>
                       <th className="px-3 py-2">Subject</th>
                       <th className="px-3 py-2">Date</th>
                       <th className="px-3 py-2">Time</th>
                     </tr>
                   </thead>
                   <tbody className="divide-y divide-slate-100 dark:divide-slate-700">
                     {exams.map(exam => (
                       <tr key={exam.id}>
                         <td className="px-3 py-2.5 font-mono font-bold text-slate-700 dark:text-slate-300 whitespace-nowrap">{exam.subjectCode}</td>
                         <td className="px-3 py-2.5 font-medium text-slate-900 dark:text-white">{exam.subjectName}</td>
                         <td className="px-3 py-2.5 text-slate-600 dark:text-slate-400 whitespace-nowrap">{exam.date}</td>
                         <td className="px-3 py-2.5 text-slate-600 dark:text-slate-400 whitespace-nowrap">{exam.time?.split(' - ')[0] || exam.time}</td>
                       </tr>
                     ))}
                   </tbody>
                 </table>
               </div>
            </div>

            {/* Verification & Signature Section */}
            <div className="space-y-4">
              <div className="flex items-center justify-between p-4 bg-slate-50 dark:bg-slate-900/50 rounded-2xl border border-slate-100 dark:border-slate-700">
                <div className="space-y-1">
                  <p className="text-[10px] uppercase font-bold text-blue-600 dark:text-blue-400">Digital Verification</p>
                  <p className="text-[9px] text-slate-500 dark:text-slate-400 leading-tight pr-4">Scan QR code for authentic hall ticket verification by authorities.</p>
                </div>
                <div className="flex-shrink-0 bg-white p-1.5 rounded-lg shadow-sm border border-slate-200">
                   <QRCodeSVG value={`VERIFY:${student.registerNumber}:${student.name}`} size={56} level="L" marginSize={1} />
                </div>
              </div>

              <div className="flex justify-end pt-4 pb-2">
                <div className="text-center">
                  <div className="w-48 border-b border-dashed border-slate-300 dark:border-slate-600 mb-2"></div>
                  <p className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest">Candidate Signature</p>
                </div>
              </div>
            </div>
          </div>

          {/* Footer / Instructions */}
          <div className="px-6 py-4 bg-slate-50 dark:bg-slate-900/50 border-t border-slate-200 dark:border-slate-700">
            <ul className="text-[9px] text-slate-500 dark:text-slate-400 space-y-1 list-disc pl-3">
              <li>Candidates must carry a physical valid Photo ID.</li>
              <li>Entry permitted 30 mins before exam start time.</li>
              <li>No electronic gadgets or mobile phones allowed in hall.</li>
            </ul>
          </div>
        </div>
      )}

      <div className="text-center pb-8">
        <p className="text-[10px] text-slate-400">System Generated | IP: 192.168.1.45 | {new Date().toLocaleString()}</p>
      </div>
    </div>
  );
};

export default HallTicket;
