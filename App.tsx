
import React, { useState, useEffect } from 'react';
import { View, User, Student } from './types';
import Login from './components/Login';
import Dashboard from './components/Dashboard';
import HallTicket from './components/HallTicket';
import Navbar from './components/Navbar';
import Profile from './components/Profile';
import AdminPortal from './components/AdminPortal';
import MentorPortal from './components/MentorPortal';
import ConfirmationDialog from './components/ConfirmationDialog';

const App: React.FC = () => {
  const [view, setView] = useState<View>('login');
  const [isDarkMode, setIsDarkMode] = useState<boolean>(false);
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(localStorage.getItem('token'));
  
  // Unsaved changes state
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState<boolean>(false);
  const [pendingView, setPendingView] = useState<View | null>(null);
  const [showConfirmDialog, setShowConfirmDialog] = useState<boolean>(false);

  // Sync dark mode class
  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [isDarkMode]);

  // Check for existing session
  useEffect(() => {
    const checkSession = async () => {
      if (!token) return;
      
      try {
        const response = await fetch('/api/user/profile', {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        
        if (response.ok) {
          const userData = await response.json();
          setUser(userData);
          
          // Set initial view based on role
          if (userData.role === 'admin') setView('admin-panel');
          else if (userData.role === 'mentor') setView('mentor-dashboard');
          else setView('dashboard');
        } else {
          handleLogout();
        }
      } catch (err) {
        handleLogout();
      }
    };
    
    checkSession();
  }, [token]);

  const handleLogin = (userData: User, authToken: string) => {
    setUser(userData);
    setToken(authToken);
    localStorage.setItem('token', authToken);
    
    // Set view based on role
    if (userData.role === 'admin') setView('admin-panel');
    else if (userData.role === 'mentor') setView('mentor-dashboard');
    else setView('dashboard');
  };

  const handleLogout = () => {
    setUser(null);
    setToken(null);
    localStorage.removeItem('token');
    setView('login');
  };

  const toggleDarkMode = () => setIsDarkMode(!isDarkMode);

  const handleNavigate = (newView: View) => {
    if (newView === view) return;
    
    if (hasUnsavedChanges) {
      setPendingView(newView);
      setShowConfirmDialog(true);
    } else {
      setView(newView);
    }
  };

  const confirmNavigation = () => {
    if (pendingView) {
      setView(pendingView);
      setHasUnsavedChanges(false);
      setPendingView(null);
    }
    setShowConfirmDialog(false);
  };

  const cancelNavigation = () => {
    setPendingView(null);
    setShowConfirmDialog(false);
  };

  // Helper to cast user to student for student-specific components
  const studentData = user?.role === 'student' ? user as Student : null;

  return (
    <div className={`min-h-screen transition-colors duration-300 ${isDarkMode ? 'bg-slate-900 text-slate-100' : 'bg-white text-slate-900'}`}>
      {view !== 'login' && (
        <Navbar 
          currentView={view} 
          setView={handleNavigate} 
          isDarkMode={isDarkMode} 
          toggleDarkMode={toggleDarkMode} 
          user={user}
        />
      )}
      
      <main className="max-w-md mx-auto px-4 pb-24 pt-6">
        {view === 'login' && <Login onLogin={handleLogin} />}
        
        {/* Student Views */}
        {view === 'dashboard' && user?.role === 'student' && (
          <Dashboard student={studentData} onOpenTicket={() => handleNavigate('hall-ticket')} />
        )}
        {view === 'hall-ticket' && user?.role === 'student' && (
          <HallTicket student={studentData} />
        )}
        
        {/* Mentor Views */}
        {view === 'mentor-dashboard' && user?.role === 'mentor' && (
          <MentorPortal />
        )}

        {/* Admin Views */}
        {view === 'admin-panel' && user?.role === 'admin' && (
          <AdminPortal />
        )}

        {view === 'profile' && (
          <Profile 
            student={user as Student} 
            onLogout={handleLogout} 
            onUpdateStudent={(u) => setUser(u)}
            setHasUnsavedChanges={setHasUnsavedChanges}
          />
        )}
      </main>

      {/* Confirmation Dialog */}
      <ConfirmationDialog 
        isOpen={showConfirmDialog}
        onConfirm={confirmNavigation}
        onCancel={cancelNavigation}
        title="Unsaved Changes"
        message="You have unsaved changes in your profile. If you leave now, your progress will be lost. Are you sure you want to continue?"
      />

      {/* Floating Bottom Navigation for Mobile */}
      {view !== 'login' && (
        <nav className="fixed bottom-6 left-1/2 -translate-x-1/2 w-[90%] max-w-sm bg-white dark:bg-slate-800 shadow-xl border border-slate-200 dark:border-slate-700 rounded-full flex items-center justify-around py-3 px-6 z-50">
          <button 
            onClick={() => {
              if (user?.role === 'admin') handleNavigate('admin-panel');
              else if (user?.role === 'mentor') handleNavigate('mentor-dashboard');
              else handleNavigate('dashboard');
            }}
            className={`p-2 rounded-full transition-colors ${['dashboard', 'admin-panel', 'mentor-dashboard'].includes(view) ? 'text-blue-600 bg-blue-50 dark:bg-blue-900/20' : 'text-slate-400'}`}
          >
            <HomeIcon />
          </button>
          {user?.role === 'student' && (
            <button 
              onClick={() => handleNavigate('hall-ticket')}
              className={`p-2 rounded-full transition-colors ${view === 'hall-ticket' ? 'text-blue-600 bg-blue-50 dark:bg-blue-900/20' : 'text-slate-400'}`}
            >
              <TicketIcon />
            </button>
          )}
          <button 
            onClick={() => handleNavigate('profile')}
            className={`p-2 rounded-full transition-colors ${view === 'profile' ? 'text-blue-600 bg-blue-50 dark:bg-blue-900/20' : 'text-slate-400'}`}
          >
            <UserIcon />
          </button>
        </nav>
      )}
    </div>
  );
};

// Simple SVG Icons
const HomeIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>
);
const TicketIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M2 9a3 3 0 0 1 0 6v2a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-2a3 3 0 0 1 0-6V7a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2Z"/><path d="M13 5v2"/><path d="M13 17v2"/><path d="M13 11v2"/></svg>
);
const UserIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
);

export default App;
