import { useState, useEffect } from 'react';
import {
  Play,
  Pause,
  RotateCcw,
  ShieldAlert,
  Sparkles,
  CheckCircle2,
  Circle,
  Briefcase,
  Dumbbell,
  Droplets,
  Shuffle,
  ArrowRight,
  StickyNote,
  Clock,
  Gamepad2,
  Cpu,
} from 'lucide-react';
import {
  DAILY_CATEGORIES,
  ANTI_DOOMSCROLL_ALTERNATIVES,
  DAILY_TIME_BLOCKS,
  STUDY_DAY_PLAN,
} from '../data/levelupData';

const CATEGORY_ICONS = {
  career: Briefcase,
  weight: Dumbbell,
  skin: Droplets,
};

const ACCENT_STYLES = {
  indigo: {
    badge: 'bg-indigo-500/15 text-indigo-300 border-indigo-500/30',
    icon: 'text-indigo-400',
    check: 'text-indigo-400',
    bar: 'bg-indigo-500',
  },
  emerald: {
    badge: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
    icon: 'text-emerald-400',
    check: 'text-emerald-400',
    bar: 'bg-emerald-500',
  },
  amber: {
    badge: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
    icon: 'text-amber-400',
    check: 'text-amber-400',
    bar: 'bg-amber-500',
  },
};

const POMODORO_SECONDS = 25 * 60;

export default function CommandCenter({
  state,
  toggleDailyTask,
  completeFocusSession,
  defeatUrge,
  setDailyNote,
  onNavigateTab,
}) {
  const [secondsLeft, setSecondsLeft] = useState(POMODORO_SECONDS);
  const [isRunning, setIsRunning] = useState(false);
  const [panicOpen, setPanicOpen] = useState(false);
  const [altIndex, setAltIndex] = useState(0);
  const [sessionToast, setSessionToast] = useState('');
  const [mlPlan, setMlPlan] = useState(null);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetch('/api/ml-recommend', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ state }),
      })
        .then((r) => (r.ok ? r.json() : null))
        .then((data) => {
          if (data) setMlPlan(data);
        })
        .catch(() => {});
    }, 350);
    return () => clearTimeout(timer);
  }, [state]);

  useEffect(() => {
    if (!isRunning) return;
    const timer = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setIsRunning(false);
          completeFocusSession();
          setSessionToast('25m Focus Sprint Complete! +40 XP');
          setTimeout(() => setSessionToast(''), 4000);
          return POMODORO_SECONDS;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [isRunning, completeFocusSession]);

  const mins = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const secs = String(secondsLeft % 60).padStart(2, '0');
  const timerPct = Math.round(((POMODORO_SECONDS - secondsLeft) / POMODORO_SECONDS) * 100);
  const currentAlt = ANTI_DOOMSCROLL_ALTERNATIVES[altIndex];

  const handleOpenPanic = () => {
    setAltIndex(Math.floor(Math.random() * ANTI_DOOMSCROLL_ALTERNATIVES.length));
    setPanicOpen(true);
  };

  const handleSwapAlt = () => {
    setAltIndex((prev) => (prev + 1) % ANTI_DOOMSCROLL_ALTERNATIVES.length);
  };

  const handleDefeatUrge = () => {
    defeatUrge(currentAlt.xp);
    setPanicOpen(false);
    if (currentAlt.actionTab) {
      onNavigateTab(currentAlt.actionTab);
    }
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-7 bg-slate-900/80 border border-slate-800 rounded-2xl p-5 flex flex-col justify-between">
          <div className="flex items-center justify-between gap-3">
            <div>
              <span className="text-xs font-semibold uppercase tracking-wider text-indigo-400">
                Deep Work Block
              </span>
              <h2 className="text-lg font-bold text-slate-100 mt-0.5">
                25-Minute Focus Sprint
              </h2>
            </div>
            <div className="text-right">
              <span className="text-xs text-slate-400">Completed Today/Total</span>
              <p className="text-sm font-semibold text-slate-200">
                {state.focusSessionsCompleted} sprints
              </p>
            </div>
          </div>

          <div className="my-5 flex items-center justify-between gap-4 flex-wrap">
            <div className="text-5xl font-mono font-bold tracking-tight text-white">
              {mins}:{secs}
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setIsRunning((r) => !r)}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 active:scale-[0.98] text-white font-semibold text-sm transition cursor-pointer"
              >
                {isRunning ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                {isRunning ? 'Pause' : 'Start Focus'}
              </button>
              <button
                onClick={() => {
                  setIsRunning(false);
                  setSecondsLeft(POMODORO_SECONDS);
                }}
                aria-label="Reset timer"
                className="p-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 transition cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="h-2 w-full bg-slate-800 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-indigo-500 to-cyan-400 transition-all duration-500"
                style={{ width: `${timerPct}%` }}
              />
            </div>
            <div className="flex items-center justify-between text-xs text-slate-400">
              <span>Finish a 25m block for +40 XP</span>
              {sessionToast && (
                <span className="text-emerald-400 font-semibold">{sessionToast}</span>
              )}
            </div>
          </div>
        </div>

        <div className="lg:col-span-5 bg-gradient-to-br from-rose-950/60 via-slate-900 to-slate-900 border border-rose-500/30 rounded-2xl p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-rose-400">
                <ShieldAlert className="w-4 h-4" />
                Scrolling Urge Blocker
              </span>
              <span className="text-xs px-2 py-0.5 rounded-full bg-rose-500/15 text-rose-300 border border-rose-500/25">
                {state.urgesDefeated} urges defeated
              </span>
            </div>
            <h2 className="text-lg font-bold text-slate-100 mt-1.5">
              Tempted to open Instagram or binge?
            </h2>
            <p className="text-sm text-slate-400 mt-1">
              Hit the panic button before you lose 2 hours. Swap the urge for a 5-minute win.
            </p>
          </div>

          <button
            onClick={handleOpenPanic}
            className="mt-5 w-full py-3 px-4 rounded-xl bg-rose-600 hover:bg-rose-500 active:scale-[0.99] text-white font-bold text-sm shadow-lg shadow-rose-950/50 transition flex items-center justify-center gap-2 cursor-pointer"
          >
            <ShieldAlert className="w-4 h-4" />
            STOP DOOMSCROLL — GIVE ME A 5-MIN WIN
          </button>
        </div>
      </div>

      {panicOpen && (
        <div className="bg-slate-900 border-2 border-amber-500/50 rounded-2xl p-5 shadow-xl shadow-black/40">
          <div className="flex items-start justify-between gap-4 flex-wrap">
            <div className="space-y-1 max-w-xl">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-amber-400">
                <Sparkles className="w-3.5 h-3.5" />
                5-Minute Micro-Alternative (+{currentAlt.xp} XP)
              </span>
              <h3 className="text-xl font-bold text-white">{currentAlt.title}</h3>
              <p className="text-sm text-slate-300">{currentAlt.detail}</p>
            </div>
            <div className="flex items-center gap-2 flex-wrap">
              <button
                onClick={handleSwapAlt}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-sm font-medium transition cursor-pointer"
              >
                <Shuffle className="w-4 h-4" />
                Another Idea
              </button>
              <button
                onClick={() => {
                  defeatUrge(10);
                  setPanicOpen(false);
                  onNavigateTab('games');
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-semibold transition cursor-pointer"
              >
                <Gamepad2 className="w-4 h-4" />
                Play 60s Game
              </button>
              <button
                onClick={handleDefeatUrge}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-semibold transition cursor-pointer"
              >
                {currentAlt.actionLabel}
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                onClick={() => setPanicOpen(false)}
                className="px-3 py-2 rounded-xl text-slate-400 hover:text-slate-200 text-sm transition cursor-pointer"
              >
                Dismiss
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Today's 4-Block Daily Plan */}
      <div className="bg-slate-900/70 border border-slate-800 rounded-2xl p-4 sm:p-5 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Clock className="w-4 h-4 text-cyan-400" />
            <h2 className="text-sm sm:text-base font-bold text-slate-100">
              Your Fixed Daily Schedule (Repeats Every Workday)
            </h2>
          </div>
          <span className="text-xs text-slate-400">Auto-resets at midnight</span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {DAILY_TIME_BLOCKS.map((block) => (
            <div
              key={block.id}
              className="bg-slate-950/60 border border-slate-800/80 rounded-xl p-3.5 space-y-1"
            >
              <span className="text-[11px] font-bold uppercase tracking-wider text-cyan-400">
                {block.time}
              </span>
              <h3 className="text-sm font-bold text-white">{block.title}</h3>
              <p className="text-xs text-slate-400 leading-relaxed">{block.detail}</p>
            </div>
          ))}
        </div>

        {/* Today & Tomorrow Study Topic Preview */}
        {(() => {
          const start = new Date('2026-12-14T00:00:00');
          const now = new Date();
          const dayIdx = Math.max(
            0,
            Math.floor((now - start) / (1000 * 60 * 60 * 24))
          ) % STUDY_DAY_PLAN.length;
          const todayPlan = STUDY_DAY_PLAN[dayIdx];
          const tomorrowPlan = STUDY_DAY_PLAN[(dayIdx + 1) % STUDY_DAY_PLAN.length];
          return (
            <div className="space-y-3 pt-2 border-t border-slate-800">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <span className="text-xs font-bold text-slate-300">
                  Daily Study Topics (Dec 14 – Jan 15)
                </span>
                <button
                  onClick={() => onNavigateTab('roadmap')}
                  className="text-xs font-bold text-cyan-300 hover:text-cyan-200 cursor-pointer"
                >
                  View All 33 Days (Dec 14 – Jan 15) →
                </button>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div className="bg-indigo-950/30 border border-indigo-500/30 rounded-xl p-3.5 space-y-1">
                <span className="text-[11px] font-bold uppercase tracking-wider text-indigo-300">
                  Today&apos;s Study Focus ({todayPlan.day})
                </span>
                <p className="text-xs text-slate-200">
                  <strong>Commute:</strong> {todayPlan.commute}
                </p>
                <p className="text-xs text-slate-300">
                  <strong>8:45 PM:</strong> {todayPlan.evening}
                </p>
              </div>
              <div className="bg-slate-950/60 border border-slate-800 rounded-xl p-3.5 space-y-1">
                <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-300">
                  Tomorrow&apos;s Study Focus ({tomorrowPlan.day})
                </span>
                <p className="text-xs text-slate-200">
                  <strong>Commute:</strong> {tomorrowPlan.commute}
                </p>
                <p className="text-xs text-slate-300">
                  <strong>8:45 PM:</strong> {tomorrowPlan.evening}
                </p>
              </div>
              </div>
            </div>
          );
        })()}

        {mlPlan && (
          <div className="bg-emerald-950/25 border border-emerald-500/30 rounded-xl p-3.5 space-y-2">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-emerald-300">
                <Cpu className="w-3.5 h-3.5" />
                ML Adaptive Schedule for Tomorrow ({mlPlan.days_analyzed}d trained)
              </span>
              <span className="text-xs font-bold text-cyan-300">
                Predicted Consistency: {mlPlan.predicted_consistency_pct}% ({mlPlan.trend_direction})
              </span>
            </div>
            <p className="text-xs text-slate-200">
              <strong>Adaptive Load:</strong> {mlPlan.adaptive_study_mode} — {mlPlan.coach_note}
            </p>
            <div className="space-y-1">
              {mlPlan.tomorrow_adjustments.map((adj, i) => (
                <p key={i} className="text-xs text-amber-200">
                  • {adj}
                </p>
              ))}
            </div>
          </div>
        )}
      </div>

      <div>
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-base font-bold text-slate-100">
            Today&apos;s Non-Negotiables (1-Click Checkoffs)
          </h2>
          <span className="text-xs text-slate-400">Resets automatically each day</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {DAILY_CATEGORIES.map((cat) => {
            const Icon = CATEGORY_ICONS[cat.id];
            const styles = ACCENT_STYLES[cat.accent];
            const doneCount = cat.tasks.filter(
              (t) => state.daily.completedTasks[t.id]
            ).length;
            const pct = Math.round((doneCount / cat.tasks.length) * 100);

            return (
              <div
                key={cat.id}
                className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-start justify-between gap-2 mb-3">
                    <div className="flex items-center gap-2.5">
                      <div className={`p-2 rounded-xl border ${styles.badge}`}>
                        <Icon className={`w-4 h-4 ${styles.icon}`} />
                      </div>
                      <div>
                        <h3 className="font-bold text-slate-100 text-sm">{cat.title}</h3>
                        <p className="text-xs text-slate-400">{cat.subtitle}</p>
                      </div>
                    </div>
                    <span className="text-xs font-semibold text-slate-300">
                      {doneCount}/{cat.tasks.length}
                    </span>
                  </div>

                  <div className="h-1.5 w-full bg-slate-800 rounded-full overflow-hidden mb-4">
                    <div
                      className={`h-full ${styles.bar} transition-all duration-300`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>

                  {cat.id === 'career' && (
                    <button
                      onClick={() => onNavigateTab('notes')}
                      className="w-full mb-3 py-2 px-3 rounded-xl bg-indigo-500/15 hover:bg-indigo-500/25 border border-indigo-500/30 text-indigo-300 text-xs font-bold transition cursor-pointer"
                    >
                      Open Simple English Commute Notes →
                    </button>
                  )}

                  <div className="space-y-2">
                    {cat.tasks.map((task) => {
                      const checked = !!state.daily.completedTasks[task.id];
                      return (
                        <button
                          key={task.id}
                          onClick={() => toggleDailyTask(task.id, task.xp)}
                          className={`w-full text-left p-2.5 rounded-xl border transition flex items-start gap-2.5 cursor-pointer ${
                            checked
                              ? 'bg-slate-800/70 border-slate-700/80 text-slate-400'
                              : 'bg-slate-950/50 border-slate-800 hover:border-slate-700 text-slate-200'
                          }`}
                        >
                          {checked ? (
                            <CheckCircle2
                              className={`w-5 h-5 shrink-0 mt-0.5 ${styles.check}`}
                            />
                          ) : (
                            <Circle className="w-5 h-5 shrink-0 mt-0.5 text-slate-600" />
                          )}
                          <div className="flex-1 min-w-0 space-y-1">
                            {task.time && (
                              <span className="inline-block text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-md bg-slate-800/90 text-cyan-300 border border-slate-700/70">
                                {task.time}
                              </span>
                            )}
                            <p
                              className={`text-sm leading-snug ${
                                checked ? 'line-through text-slate-500' : 'text-slate-200'
                              }`}
                            >
                              {task.label}
                            </p>
                          </div>
                          <span className="text-[11px] font-semibold text-slate-400 shrink-0 mt-0.5">
                            +{task.xp}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-4">
        <div className="flex items-center gap-2 text-xs font-semibold text-slate-400 mb-2">
          <StickyNote className="w-4 h-4 text-indigo-400" />
          Quick Daily Win / Study Note (auto-saved)
        </div>
        <input
          type="text"
          value={state.daily.note}
          onChange={(e) => setDailyNote(e.target.value)}
          placeholder="e.g., Built FastAPI + Bedrock streaming endpoint, drank 650 kcal shake..."
          className="w-full bg-slate-950/70 border border-slate-800 focus:border-indigo-500/60 rounded-xl px-3.5 py-2.5 text-sm text-slate-200 placeholder:text-slate-600 outline-none transition"
        />
      </div>
    </div>
  );
}

