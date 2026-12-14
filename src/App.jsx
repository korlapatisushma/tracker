import { useState } from 'react';
import {
  Zap,
  BookOpen,
  HeartPulse,
  BarChart3,
  Flame,
  Trophy,
  Download,
  Database,
  LogOut,
} from 'lucide-react';
import { useLevelUpState } from './hooks/useLevelUpState';
import CommandCenter from './components/CommandCenter';
import StudyHub from './components/StudyHub';
import HealthSkinTracker from './components/HealthSkinTracker';
import WeeklyAnalysis from './components/WeeklyAnalysis';
import SideChatbot from './components/SideChatbot';
import LoginPage from './components/LoginPage';

const AUTH_STORAGE_KEY = 'levelup_auth_user_v1';

const TABS = [
  { id: 'command', label: 'Today', icon: Zap },
  { id: 'study', label: 'Study & Prep', icon: BookOpen },
  { id: 'health', label: 'Body & Skin', icon: HeartPulse },
  { id: 'weekly', label: 'Weekly Report', icon: BarChart3 },
];

function Dashboard({ currentUser, onLogout }) {
  const [activeTab, setActiveTab] = useState('command');
  const [studySection, setStudySection] = useState('roadmap');

  const {
    state,
    dbSynced,
    dailyHistory,
    levelInfo,
    totalDailyTasks,
    completedDailyCount,
    completedRoadmapCount,
    totalRoadmapCount,
    roadmapPct,
    toggleDailyTask,
    setWaterGlasses,
    toggleDailyTrackerItem,
    toggleRoadmapItem,
    markFlashcardReviewed,
    completeFocusSession,
    defeatUrge,
    setDailyNote,
    awardXp,
  } = useLevelUpState(currentUser);

  const handleNavigate = (target) => {
    if (
      target === 'games' ||
      target === 'flashcards' ||
      target === 'roadmap' ||
      target === 'notes'
    ) {
      setStudySection(target);
      setActiveTab('study');
    } else {
      setActiveTab(target);
    }
  };

  const handleExportJson = () => {
    const blob = new Blob([JSON.stringify(state, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `levelup-2027-progress-${state.daily.date}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col">
      <header className="sticky top-0 z-30 bg-slate-950/90 backdrop-blur-md border-b border-slate-800/80">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-3.5 space-y-3">
          <div className="flex items-center justify-between gap-3 flex-wrap">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-500 to-cyan-400 flex items-center justify-center shadow-lg shadow-indigo-500/20">
                <Trophy className="w-5 h-5 text-slate-950" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h1 className="text-lg font-extrabold tracking-tight text-white">
                    LevelUp 2027
                  </h1>
                  <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-indigo-500/15 text-indigo-300 border border-indigo-500/30">
                    Lvl {levelInfo.current.level} · {levelInfo.current.title}
                  </span>
                </div>
                <p className="text-xs text-slate-400">
                  Jan 15, 2027 Switch Target · May 2027 Transformation
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2.5">
              <div
                title={
                  dbSynced
                    ? 'Connected to FastAPI + SQLite'
                    : 'Using browser localStorage (start backend to sync)'
                }
                className={`hidden md:inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border text-xs font-semibold ${
                  dbSynced
                    ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'
                    : 'bg-slate-900 border-slate-800 text-slate-400'
                }`}
              >
                <Database className="w-3.5 h-3.5" />
                {dbSynced ? 'SQLite Synced' : 'Local Mode'}
              </div>
              <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-500/10 border border-amber-500/25 text-amber-300 text-xs font-bold">
                <Flame className="w-4 h-4 text-amber-400" />
                {state.streak}d streak
              </div>
              <div className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-900 border border-slate-800 text-slate-300 text-xs font-semibold">
                Today: {completedDailyCount}/{totalDailyTasks}
              </div>
              <button
                onClick={handleExportJson}
                title="Export progress as JSON"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-300 text-xs font-medium transition cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Export</span>
              </button>
              <button
                onClick={onLogout}
                title={`Signed in as ${currentUser} — Click to sign out`}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-rose-950/60 border border-slate-800 hover:border-rose-500/40 text-slate-300 hover:text-rose-200 text-xs font-medium transition cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">
                  {currentUser === 'default' ? 'Guest' : `@${currentUser}`}
                </span>
              </button>
            </div>
          </div>

          <div className="space-y-1">
            <div className="flex items-center justify-between text-[11px] font-semibold">
              <span className="text-slate-300">{state.xp} XP</span>
              <span className="text-slate-400">
                {levelInfo.next
                  ? `${levelInfo.next.minXp - state.xp} XP to ${levelInfo.next.title}`
                  : 'Max Level Reached!'}
              </span>
            </div>
            <div className="h-2 w-full bg-slate-900 rounded-full overflow-hidden border border-slate-800/80">
              <div
                className={`h-full bg-gradient-to-r ${levelInfo.current.color} transition-all duration-500`}
                style={{ width: `${levelInfo.progressPct}%` }}
              />
            </div>
          </div>

          {/* Clean 4-Tab Navigation */}
          <nav className="grid grid-cols-4 gap-1.5 bg-slate-900/70 p-1 rounded-xl border border-slate-800/80">
            {TABS.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`inline-flex items-center justify-center gap-2 px-2.5 py-2 rounded-lg text-xs sm:text-sm font-semibold whitespace-nowrap transition cursor-pointer ${
                    isActive
                      ? 'bg-indigo-600 text-white shadow-md shadow-indigo-950/60'
                      : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span className="truncate">{tab.label}</span>
                </button>
              );
            })}
          </nav>
        </div>
      </header>

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-6">
        {activeTab === 'command' && (
          <CommandCenter
            state={state}
            toggleDailyTask={toggleDailyTask}
            completeFocusSession={completeFocusSession}
            defeatUrge={defeatUrge}
            setDailyNote={setDailyNote}
            onNavigateTab={handleNavigate}
          />
        )}

        {activeTab === 'study' && (
          <StudyHub
            initialSection={studySection}
            roadmapCompleted={state.roadmapCompleted}
            toggleRoadmapItem={toggleRoadmapItem}
            completedRoadmapCount={completedRoadmapCount}
            totalRoadmapCount={totalRoadmapCount}
            roadmapPct={roadmapPct}
            awardXp={awardXp}
            reviewedFlashcards={state.reviewedFlashcards}
            markFlashcardReviewed={markFlashcardReviewed}
          />
        )}

        {activeTab === 'health' && (
          <HealthSkinTracker
            daily={state.daily}
            setWaterGlasses={setWaterGlasses}
            toggleDailyTrackerItem={toggleDailyTrackerItem}
          />
        )}

        {activeTab === 'weekly' && (
          <WeeklyAnalysis
            state={state}
            dailyHistory={dailyHistory}
            totalDailyTasks={totalDailyTasks}
            roadmapPct={roadmapPct}
          />
        )}
      </main>

      <SideChatbot />
    </div>
  );
}

export default function App() {
  const [currentUser, setCurrentUser] = useState(() => {
    try {
      return localStorage.getItem(AUTH_STORAGE_KEY) || null;
    } catch {
      return null;
    }
  });

  const handleLogin = (username) => {
    try {
      localStorage.setItem(AUTH_STORAGE_KEY, username);
    } catch {
      // Ignore storage errors
    }
    setCurrentUser(username);
  };

  const handleLogout = () => {
    try {
      localStorage.removeItem(AUTH_STORAGE_KEY);
    } catch {
      // Ignore storage errors
    }
    setCurrentUser(null);
  };

  if (!currentUser) {
    return <LoginPage onLogin={handleLogin} />;
  }

  return <Dashboard currentUser={currentUser} onLogout={handleLogout} />;
}
