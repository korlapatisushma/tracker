import {
  Droplets,
  Utensils,
  Sun,
  Moon,
  CheckCircle2,
  Circle,
  Plus,
  Minus,
  Sparkles,
  Dumbbell,
} from 'lucide-react';
import {
  MEAL_ITEMS,
  HOME_WORKOUT_ITEMS,
  SKINCARE_AM,
  SKINCARE_PM,
} from '../data/levelupData';

function ChecklistCard({ title, subtitle, icon: Icon, iconColor, items, checkedMap, onToggle }) {
  const doneCount = items.filter((i) => checkedMap[i.id]).length;

  return (
    <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5 space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-xl bg-slate-800/80 border border-slate-700/60">
            <Icon className={`w-4 h-4 ${iconColor}`} />
          </div>
          <div>
            <h3 className="font-bold text-white text-sm">{title}</h3>
            <p className="text-xs text-slate-400">{subtitle}</p>
          </div>
        </div>
        <span className="text-xs font-semibold text-slate-300">
          {doneCount}/{items.length}
        </span>
      </div>

      <div className="space-y-2">
        {items.map((item) => {
          const checked = !!checkedMap[item.id];
          return (
            <button
              key={item.id}
              onClick={() => onToggle(item.id)}
              className={`w-full text-left p-3 rounded-xl border transition flex items-start gap-3 cursor-pointer ${
                checked
                  ? 'bg-slate-800/60 border-slate-700/80'
                  : 'bg-slate-950/50 border-slate-800 hover:border-slate-700'
              }`}
            >
              {checked ? (
                <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5 text-emerald-400" />
              ) : (
                <Circle className="w-5 h-5 shrink-0 mt-0.5 text-slate-600" />
              )}
              <div className="min-w-0 flex-1">
                <p
                  className={`text-sm font-medium ${
                    checked ? 'line-through text-slate-500' : 'text-slate-100'
                  }`}
                >
                  {item.label}
                </p>
                <p className="text-xs text-slate-400 mt-0.5">{item.hint}</p>
              </div>
              <span className="text-[11px] font-semibold text-slate-500">+10 XP</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

export default function HealthSkinTracker({
  daily,
  setWaterGlasses,
  toggleDailyTrackerItem,
}) {
  const glasses = daily.waterGlasses || 0;

  return (
    <div className="space-y-6">
      <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5">
        <div className="flex items-center justify-between gap-4 flex-wrap mb-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-cyan-500/15 border border-cyan-500/30">
              <Droplets className="w-5 h-5 text-cyan-400" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-white">Daily Hydration (8 Glasses)</h2>
              <p className="text-xs text-slate-400">
                Tap any glass or use +/- (+3 XP per glass)
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setWaterGlasses(glasses - 1)}
              disabled={glasses <= 0}
              aria-label="Decrease water glasses"
              className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 disabled:opacity-40 text-slate-200 transition cursor-pointer"
            >
              <Minus className="w-4 h-4" />
            </button>
            <span className="text-xl font-bold text-cyan-300 w-16 text-center">
              {glasses} / 8
            </span>
            <button
              onClick={() => setWaterGlasses(glasses + 1)}
              disabled={glasses >= 8}
              aria-label="Increase water glasses"
              className="p-2 rounded-xl bg-cyan-600 hover:bg-cyan-500 disabled:opacity-40 text-white transition cursor-pointer"
            >
              <Plus className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-4 sm:grid-cols-8 gap-2.5">
          {Array.from({ length: 8 }).map((_, idx) => {
            const filled = idx < glasses;
            return (
              <button
                key={idx}
                onClick={() => setWaterGlasses(idx + 1 === glasses ? idx : idx + 1)}
                className={`py-3 rounded-xl border flex flex-col items-center justify-center gap-1 transition cursor-pointer ${
                  filled
                    ? 'bg-cyan-500/20 border-cyan-400/50 text-cyan-300'
                    : 'bg-slate-950/60 border-slate-800 text-slate-600 hover:border-slate-700'
                }`}
              >
                <Droplets className={`w-5 h-5 ${filled ? 'fill-cyan-400/40' : ''}`} />
                <span className="text-[11px] font-semibold">#{idx + 1}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <ChecklistCard
          title="Protein & Calorie Surplus"
          subtitle="No tedious calorie counting"
          icon={Utensils}
          iconColor="text-emerald-400"
          items={MEAL_ITEMS}
          checkedMap={daily.meals || {}}
          onToggle={(id) => toggleDailyTrackerItem('meals', id, 10)}
        />

        <ChecklistCard
          title="Home Weight-Gain Workout"
          subtitle="20–25m · 3x/week (No gym needed)"
          icon={Dumbbell}
          iconColor="text-rose-400"
          items={HOME_WORKOUT_ITEMS}
          checkedMap={daily.workout || {}}
          onToggle={(id) => toggleDailyTrackerItem('workout', id, 15)}
        />

        <ChecklistCard
          title="AM Skincare Routine"
          subtitle="Protect & brighten"
          icon={Sun}
          iconColor="text-amber-400"
          items={SKINCARE_AM}
          checkedMap={daily.skincareAm || {}}
          onToggle={(id) => toggleDailyTrackerItem('skincareAm', id, 10)}
        />

        <ChecklistCard
          title="PM Skincare Routine"
          subtitle="Cleanse & repair overnight"
          icon={Moon}
          iconColor="text-indigo-400"
          items={SKINCARE_PM}
          checkedMap={daily.skincarePm || {}}
          onToggle={(id) => toggleDailyTrackerItem('skincarePm', id, 10)}
        />
      </div>

      <div className="bg-emerald-950/30 border border-emerald-500/25 rounded-2xl p-4 flex items-start gap-3">
        <Sparkles className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
        <div className="text-xs sm:text-sm text-slate-300 leading-relaxed">
          <span className="font-semibold text-emerald-300">Zero-Product Glow &amp; Budget Rice-Curry Guide:</span>{' '}
          Add cheap <strong>Vitamin C &amp; Beta-Carotene</strong> foods alongside your rice + curry: <strong>Carrots, Beetroot, Spinach (Palak), Tomatoes, Cucumber</strong>, plus <strong>Guava, Papaya, Banana, or Oranges</strong>. Just wash your face, drink 8 glasses of water, sleep on time, and use basic sunscreen only when stepping out.
        </div>
      </div>
    </div>
  );
}

