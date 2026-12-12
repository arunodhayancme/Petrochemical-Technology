import React from 'react';
import { motion } from 'motion/react';
import { COURSE_INFO } from '../../data/experiments';
import type { LabUser } from '../../firebase/FirebaseUserService';
import { RegistrationForm } from './RegistrationForm';

interface WelcomePageProps {
  onAuthenticated: (user: LabUser) => void;
}

export const WelcomePage: React.FC<WelcomePageProps> = ({ onAuthenticated }) => {
  return (
    <div className="min-h-screen bg-white flex flex-col justify-between">
      {/* Subtle Top Academic Accent Bar */}
      <header className="border-b border-slate-200 px-6 py-4 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          {/* Custom Inline SVG Lab Emblem */}
          <svg viewBox="0 0 36 36" className="w-9 h-9 shrink-0" aria-hidden="true">
            <rect x="1" y="1" width="34" height="34" rx="8" fill="#0f2547" />
            <path
              d="M14 9h8M16 9v5.5l-4.8 8.2A2.5 2.5 0 0 0 13.4 26h9.2a2.5 2.5 0 0 0 2.2-3.3L20 14.5V9"
              fill="none"
              stroke="#ffffff"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path d="M12.5 22h11" stroke="#14b8a6" strokeWidth="2" strokeLinecap="round" />
          </svg>
          <div>
            <div className="text-sm font-bold text-navy-900 leading-tight">
              {COURSE_INFO.laboratoryName}
            </div>
            <div className="text-xs text-slate-500">
              {COURSE_INFO.departmentName} · {COURSE_INFO.courseCode}
            </div>
          </div>
        </div>

        <div className="hidden sm:block text-xs font-mono text-slate-500">
          {COURSE_INFO.courseName} · {COURSE_INFO.totalExperiments} Experiments
        </div>
      </header>

      {/* Main Centered Registration Workspace */}
      <main className="flex-1 flex items-center justify-center px-4 py-10 bg-slate-50/70">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.2 }}
          className="w-full max-w-md bg-white border border-slate-200 rounded-xl p-6 sm:p-8 shadow-sm space-y-6"
        >
          <div className="space-y-2 text-center">
            <h1 className="text-2xl font-bold text-navy-900 tracking-tight text-balance">
              Welcome to the Virtual Laboratory
            </h1>
            <p className="text-sm text-slate-600 leading-relaxed">
              Please provide your basic information to access the digital laboratory and perform interactive experiments.
            </p>
          </div>

          <RegistrationForm onSuccess={onAuthenticated} />
        </motion.div>
      </main>

      {/* Quiet Academic Footer */}
      <footer className="border-t border-slate-200 px-6 py-3.5 text-center text-xs text-slate-500 bg-white">
        {COURSE_INFO.departmentName} · Course {COURSE_INFO.courseCode}: {COURSE_INFO.courseName} ({COURSE_INFO.structure})
      </footer>
    </div>
  );
};
