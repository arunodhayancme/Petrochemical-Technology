import React, { useEffect, useRef, useState } from 'react';
import { User, LogOut, ChevronDown, Mail, Briefcase } from 'lucide-react';
import type { UserSession } from '../../auth/SessionManager';

interface UserProfileProps {
  session: UserSession;
  onLogout: () => void;
}

export const UserProfile: React.FC<UserProfileProps> = ({ session, onLogout }) => {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const handleOutsideClick = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-haspopup="menu"
        className="inline-flex items-center gap-2 px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-200 bg-slate-50 text-navy-900 hover:border-teal-600 transition-colors cursor-pointer whitespace-nowrap shrink-0"
      >
        <User className="w-3.5 h-3.5 text-teal-700 shrink-0" />
        <span className="max-w-[140px] truncate font-semibold">{session.fullName}</span>
        <ChevronDown className="w-3.5 h-3.5 text-slate-500 shrink-0" />
      </button>

      {open && (
        <div
          role="menu"
          className="absolute right-0 mt-2 w-72 bg-white border border-slate-200 rounded-xl shadow-lg p-4 z-50 space-y-3"
        >
          <div className="border-b border-slate-200 pb-2.5">
            <div className="text-xs font-mono text-teal-700 font-medium">Active Laboratory Profile</div>
            <div className="text-sm font-bold text-navy-900 mt-0.5 truncate">{session.fullName}</div>
          </div>

          <div className="space-y-2 text-xs text-slate-700">
            <div className="flex items-start gap-2">
              <Mail className="w-3.5 h-3.5 text-slate-400 shrink-0 mt-0.5" />
              <div className="min-w-0">
                <div className="text-[11px] text-slate-400">Email ID</div>
                <div className="font-mono text-slate-800 break-all">{session.email}</div>
              </div>
            </div>

            <div className="flex items-start gap-2">
              <Briefcase className="w-3.5 h-3.5 text-slate-400 shrink-0 mt-0.5" />
              <div>
                <div className="text-[11px] text-slate-400">Occupation</div>
                <div className="font-medium text-slate-800">{session.occupation}</div>
              </div>
            </div>
          </div>

          <div className="pt-2 border-t border-slate-200">
            <button
              type="button"
              onClick={() => {
                setOpen(false);
                onLogout();
              }}
              className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-lg border border-red-200 bg-red-50 text-red-700 hover:bg-red-100 transition-colors cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              Logout
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
