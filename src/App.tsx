import { useEffect, useState } from 'react';
import { SessionManager, type UserSession } from './auth/SessionManager';
import { WelcomePage } from './components/auth/WelcomePage';
import { DashboardView } from './components/dashboard/DashboardView';
import { ExperimentWorkspace, type ExperimentTab } from './components/experiment/ExperimentWorkspace';
import { HistoryView } from './components/history/HistoryView';
import { SidebarNav } from './components/layout/SidebarNav';
import { TopHeader, type AppView } from './components/layout/TopHeader';
import { SafetyView } from './components/safety/SafetyView';
import { getExperimentById } from './data/experiments';
import type { LabUser } from './firebase/FirebaseUserService';
import type { ExperimentId, ExperimentRecord, StudentProfile } from './types/lab';
import {
  createInitialRecord,
  loadAllExperimentRecords,
  loadStudentProfile,
  saveAllExperimentRecords,
  saveStudentProfile,
} from './utils/storage';

export default function App() {
  const [session, setSession] = useState<UserSession | null>(() => SessionManager.loadSession());
  const [activeView, setActiveView] = useState<AppView>('dashboard');
  const [activeExperimentId, setActiveExperimentId] = useState<ExperimentId>(1);
  const [experimentTab, setExperimentTab] = useState<ExperimentTab>('sim');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [profile, setProfile] = useState<StudentProfile>(() => loadStudentProfile());
  const [records, setRecords] = useState<Record<ExperimentId, ExperimentRecord>>(() =>
    loadAllExperimentRecords()
  );

  useEffect(() => {
    saveStudentProfile(profile);
  }, [profile]);

  useEffect(() => {
    saveAllExperimentRecords(records);
  }, [records]);

  const handleAuthenticated = (user: LabUser) => {
    const newSession = SessionManager.saveSession(user);
    setSession(newSession);
    setProfile((prev) => ({
      ...prev,
      studentName: prev.studentName.trim() ? prev.studentName : user.fullName,
    }));
    setActiveView('dashboard');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleLogout = () => {
    SessionManager.clearSession();
    setSession(null);
    setMobileMenuOpen(false);
  };

  if (!session) {
    return <WelcomePage onAuthenticated={handleAuthenticated} />;
  }

  const handleNavigate = (
    view: AppView,
    expId?: ExperimentId,
    initialTab: ExperimentTab = 'sim'
  ) => {
    if (expId !== undefined) {
      setActiveExperimentId(expId);
      setExperimentTab(initialTab);
      setRecords((prev) => ({
        ...prev,
        [expId]: {
          ...prev[expId],
          lastVisited: new Date().toISOString(),
        },
      }));
    }
    setActiveView(view);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleUpdateRecord = (
    expId: ExperimentId,
    updater: (prev: ExperimentRecord) => ExperimentRecord
  ) => {
    setRecords((prev) => ({
      ...prev,
      [expId]: updater(prev[expId]),
    }));
  };

  const handleResetAllHistory = () => {
    const fresh = {} as Record<ExperimentId, ExperimentRecord>;
    ([1, 2, 3, 4, 5, 6, 7, 8, 9, 10] as ExperimentId[]).forEach((id) => {
      fresh[id] = createInitialRecord(id);
    });
    setRecords(fresh);
  };

  const activeExperiment = getExperimentById(activeExperimentId);
  const activeRecord = records[activeExperimentId];

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      <TopHeader
        activeView={activeView}
        activeExperimentId={activeExperimentId}
        session={session}
        onNavigate={(v, id) => handleNavigate(v, id, 'sim')}
        onToggleMobileMenu={() => setMobileMenuOpen((o) => !o)}
        onLogout={handleLogout}
      />

      <div className="flex flex-1">
        <SidebarNav
          activeView={activeView}
          activeExperimentId={activeExperimentId}
          records={records}
          mobileOpen={mobileMenuOpen}
          onCloseMobile={() => setMobileMenuOpen(false)}
          onNavigate={(v, id) => handleNavigate(v, id, 'sim')}
        />

        <main className="flex-1 min-w-0">
          {activeView === 'dashboard' && (
            <DashboardView
              records={records}
              onStartExperiment={(id) => handleNavigate('experiment', id, 'sim')}
            />
          )}

          {activeView === 'experiment' && (
            <ExperimentWorkspace
              experiment={activeExperiment}
              record={activeRecord}
              profile={profile}
              initialTab={experimentTab}
              onUpdateRecord={(updater) => handleUpdateRecord(activeExperimentId, updater)}
              onUpdateProfile={setProfile}
            />
          )}

          {activeView === 'history' && (
            <HistoryView
              records={records}
              onOpenExperiment={(id, tab) => handleNavigate('experiment', id, tab ?? 'sim')}
              onResetAllHistory={handleResetAllHistory}
            />
          )}

          {activeView === 'safety' && (
            <SafetyView
              onOpenExperiment={(id) => handleNavigate('experiment', id, 'theory')}
            />
          )}
        </main>
      </div>
    </div>
  );
}
