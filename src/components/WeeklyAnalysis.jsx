import {
  BarChart3,
  CheckCircle2,
  Droplets,
  Utensils,
  Dumbbell,
  TrendingUp,
  Clock,
  AlertCircle,
} from 'lucide-react';
import { DAILY_TIME_BLOCKS } from '../data/levelupData';

function getLast7Days() {
  const days = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    const key = `${y}-${m}-${day}`;
    const label = d.toLocaleDateString('en-US', { weekday: 'short' });
    days.push({ key, label, isToday: i === 0 });
  }
  return days;
}

export default function WeeklyAnalysis({
  state,
  dailyHistory,
  totalDailyTasks,
  roadmapPct,
}) {
  const last7 = getLast7Days();
  const rows = last7.map((d) => ({
    ...d,
    data: dailyHistory[d.key] || { tasks: 0, water: 0, meals: 0, workout: 0 },
  }));

  const activeDays = rows.filter(
    (r) => r.data.tasks > 0 || r.data.water > 0 || r.data.meals > 0 || r.data.workout > 0
  ).length;
  const totalTasksWeek = rows.reduce((acc, r) => acc + r.data.tasks, 0);
  const avgWater = (
    rows.reduce((acc, r) => acc + r.data.water, 0) / 7
  ).toFixed(1);
  const totalMealsWeek = rows.reduce((acc, r) => acc + r.data.meals, 0);
  const workoutDays = rows.filter((r) => r.data.workout >= 2).length;

  // Dynamic Coach Insights
  const insights = [];
  if (activeDays >= 5) {
    insights.push('Strong consistency: active on ' + activeDays + '/7 days this week.');
  } else {
    insights.push(
      `You logged activity on ${activeDays}/7 days. Aim for at least 5 active days next week—even 15 mins counts.`
    );
  }
  if (Number(avgWater) < 5) {
    insights.push(
      `Water average is ${avgWater}/8 glasses. Keep a 1L bottle at your desk during 9:30 AM–6:30 PM work hours.`
    );
  } else {
    insights.push(`Great hydration: averaging ${avgWater}/8 glasses per day.`);
  }
  if (workoutDays < 3) {
    insights.push(
      `Home workouts: ${workoutDays}/3 target days hit. Schedule Mon/Wed/Fri at 6:45 PM before your shake.`
    );
  } else {
    insights.push(`Fitness target hit: ${workoutDays} home workout sessions this week!`);
  }
  if (roadmapPct < 30) {
    insights.push(
      `Jan 2027 Sprint is at ${roadmapPct}%. Protect your 7:45–9:00 PM deep study block.`
    );
  }

  return (
    <div className="space-y-6">
      {/* Top Weekly Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-4">
          <div className="flex items-center gap-2 text-xs text-indigo-400 font-semibold">
            <CheckCircle2 className="w-4 h-4" />
            Weekly Tasks
          </div>
          <p className="text-2xl font-extrabold text-white mt-1">
            {totalTasksWeek}
          </p>
          <p className="text-xs text-slate-400">{activeDays}/7 active days</p>
        </div>

        <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-4">
          <div className="flex items-center gap-2 text-xs text-cyan-400 font-semibold">
            <Droplets className="w-4 h-4" />
            Avg Water / Day
          </div>
          <p className="text-2xl font-extrabold text-white mt-1">
            {avgWater} / 8
          </p>
          <p className="text-xs text-slate-400">Glasses per day</p>
        </div>

        <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-4">
          <div className="flex items-center gap-2 text-xs text-emerald-400 font-semibold">
            <Utensils className="w-4 h-4" />
            Surplus Meals
          </div>
          <p className="text-2xl font-extrabold text-white mt-1">
            {totalMealsWeek}
          </p>
          <p className="text-xs text-slate-400">Out of 35 weekly slots</p>
        </div>

        <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-4">
          <div className="flex items-center gap-2 text-xs text-rose-400 font-semibold">
            <Dumbbell className="w-4 h-4" />
            Home Workouts
          </div>
          <p className="text-2xl font-extrabold text-white mt-1">
            {workoutDays} / 3
          </p>
          <p className="text-xs text-slate-400">Weekly target days</p>
        </div>
      </div>

      {/* 7-Day Consistency Chart */}
      <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5 space-y-4">
        <div className="flex items-center justify-between gap-3 flex-wrap">
          <div className="flex items-center gap-2">
            <BarChart3 className="w-5 h-5 text-indigo-400" />
            <h2 className="text-lg font-bold text-white">
              Last 7 Days Progress Log
            </h2>
          </div>
          <span className="text-xs text-slate-400">
            Stored automatically in localStorage
          </span>
        </div>

        <div className="grid grid-cols-7 gap-2 items-end pt-2">
          {rows.map((r) => {
            const pct = Math.min(
              100,
              Math.round((r.data.tasks / Math.max(1, totalDailyTasks)) * 100)
            );
            return (
              <div key={r.key} className="flex flex-col items-center gap-2">
                <span className="text-[11px] font-semibold text-slate-400">
                  {r.data.tasks}/{totalDailyTasks}
                </span>
                <div className="w-full max-w-[44px] h-28 bg-slate-950 border border-slate-800 rounded-xl flex items-end overflow-hidden p-1">
                  <div
                    className={`w-full rounded-lg transition-all duration-500 ${
                      r.isToday
                        ? 'bg-gradient-to-t from-indigo-600 to-cyan-400'
                        : 'bg-indigo-500/70'
                    }`}
                    style={{ height: `${Math.max(8, pct)}%` }}
                  />
                </div>
                <span
                  className={`text-xs font-bold ${
                    r.isToday ? 'text-cyan-300' : 'text-slate-400'
                  }`}
                >
                  {r.isToday ? 'Today' : r.label}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Weekly Coach Analysis */}
      <div className="bg-indigo-950/30 border border-indigo-500/30 rounded-2xl p-5 space-y-3">
        <div className="flex items-center gap-2">
          <TrendingUp className="w-5 h-5 text-indigo-400" />
          <h3 className="text-base font-bold text-white">
            Weekly Coach Analysis
          </h3>
        </div>
        <div className="space-y-2">
          {insights.map((tip, idx) => (
            <div key={idx} className="flex items-start gap-2.5 text-sm text-slate-200">
              <AlertCircle className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
              <span>{tip}</span>
            </div>
          ))}
        </div>
        <p className="text-xs text-slate-400 pt-1">
          Focus sprints completed: <strong>{state.focusSessionsCompleted}</strong> · Scrolling urges defeated: <strong>{state.urgesDefeated}</strong>
        </p>
      </div>

      {/* Fixed Daily Clock Blueprint */}
      <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5 space-y-3">
        <div className="flex items-center gap-2">
          <Clock className="w-5 h-5 text-amber-400" />
          <h3 className="text-base font-bold text-white">
            Your Daily Wake, Study &amp; Sleep Clock (7.5h Sleep)
          </h3>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {DAILY_TIME_BLOCKS.map((b) => (
            <div
              key={b.id}
              className="bg-slate-950/60 border border-slate-800 rounded-xl p-3.5 space-y-1"
            >
              <span className="text-xs font-bold text-amber-300">{b.time}</span>
              <h4 className="text-sm font-bold text-white">{b.title}</h4>
              <p className="text-xs text-slate-400 leading-relaxed">{b.detail}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

