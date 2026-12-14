import { useState } from 'react';
import {
  CheckCircle2,
  Circle,
  Rocket,
  Flame,
  Sparkles,
  MessageSquareText,
  ChevronDown,
  ChevronUp,
  Eye,
  CalendarClock,
  CalendarDays,
  ListChecks,
} from 'lucide-react';
import {
  ROADMAP_PHASES,
  TOPIC_INTERVIEW_PACKS,
  STUDY_DAY_PLAN,
} from '../data/levelupData';

function getDaysUntilJan15() {
  const target = new Date('2027-01-15T00:00:00');
  const now = new Date();
  const diff = Math.ceil((target - now) / (1000 * 60 * 60 * 24));
  return Math.max(0, diff);
}

function getNoteIdForDay(dayTitle) {
  const lower = dayTitle.toLowerCase();
  if (lower.includes('python core')) return 'n-python';
  if (lower.includes('vpc')) return 'n-vpc';
  if (lower.includes('ec2') || lower.includes('iam')) return 'n-ec2-ebs';
  if (lower.includes('lambda')) return 'n-serverless';
  if (lower.includes('ecs') || lower.includes('ecr')) return 'n-containers';
  if (lower.includes('bedrock')) return 'n-bedrock';
  if (lower.includes('fastapi')) return 'n-fastapi';
  if (lower.includes('rag') || lower.includes('hallucination') || lower.includes('embedding')) return 'n-rag';
  if (lower.includes('docker') || lower.includes('ci/cd') || lower.includes('deploy')) return 'n-docker';
  if (lower.includes('ml') || lower.includes('agent')) return 'n-agentic-ml';
  return 'n-python';
}

export default function SprintRoadmap({
  roadmapCompleted,
  toggleRoadmapItem,
  completedRoadmapCount,
  totalRoadmapCount,
  roadmapPct,
  onOpenNote,
}) {
  const [viewMode, setViewMode] = useState('daily'); // 'daily' | 'phases'
  const [openPackId, setOpenPackId] = useState('p1-aws');
  const [revealedAnswers, setRevealedAnswers] = useState({});
  const daysLeft = getDaysUntilJan15();

  const start = new Date('2026-12-14T00:00:00');
  const now = new Date();
  const todayIdx = Math.max(
    0,
    Math.floor((now - start) / (1000 * 60 * 60 * 24))
  );

  const toggleAnswer = (key) => {
    setRevealedAnswers((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  return (
    <div className="space-y-6">
      {/* Overall Roadmap Progress + Jan 20 Countdown */}
      <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5">
        <div className="flex items-center justify-between gap-4 flex-wrap mb-3">
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-xs font-semibold uppercase tracking-wider text-indigo-400">
                Dec 2026 – May 2027
              </span>
              <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-rose-500/15 text-rose-300 border border-rose-500/30">
                <CalendarClock className="w-3 h-3" />
                {daysLeft} days to Jan 15 switch target
              </span>
            </div>
            <h2 className="text-xl font-bold text-white mt-1">
              Job-Switch &amp; Transformation Roadmap
            </h2>
          </div>
          <div className="text-right">
            <span className="text-2xl font-bold text-indigo-400">{roadmapPct}%</span>
            <p className="text-xs text-slate-400">
              {completedRoadmapCount} of {totalRoadmapCount} milestones (+35 XP each)
            </p>
          </div>
        </div>
        <div className="h-2.5 w-full bg-slate-800 rounded-full overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-indigo-500 via-violet-500 to-emerald-400 transition-all duration-500"
            style={{ width: `${roadmapPct}%` }}
          />
        </div>

        {/* View Toggle: Day-by-Day vs Phase Overview */}
        <div className="flex items-center gap-2 mt-4 bg-slate-950 p-1 rounded-xl border border-slate-800 w-fit">
          <button
            onClick={() => setViewMode('daily')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
              viewMode === 'daily'
                ? 'bg-indigo-600 text-white'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <CalendarDays className="w-3.5 h-3.5" />
            Day-by-Day Plan (Dec 14 – Jan 15)
          </button>
          <button
            onClick={() => setViewMode('phases')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
              viewMode === 'phases'
                ? 'bg-indigo-600 text-white'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <ListChecks className="w-3.5 h-3.5" />
            Phase Overview
          </button>
        </div>
      </div>

      {/* DAY-BY-DAY PLAN (33 DAYS) */}
      {viewMode === 'daily' && (
        <div className="space-y-3">
          {STUDY_DAY_PLAN.map((item, idx) => {
            const itemKey = `day-${idx}`;
            const checked = !!roadmapCompleted[itemKey];
            const isToday = idx === todayIdx;
            const isTomorrow = idx === todayIdx + 1;
            const noteId = getNoteIdForDay(item.day);

            return (
              <div
                key={itemKey}
                className={`w-full p-4 rounded-2xl border transition flex items-start gap-3.5 ${
                  isToday
                    ? 'bg-indigo-950/40 border-indigo-500/70 shadow-lg shadow-indigo-950/40'
                    : checked
                    ? 'bg-slate-900/50 border-slate-800/70 opacity-75'
                    : 'bg-slate-900/80 border-slate-800 hover:border-slate-700'
                }`}
              >
                <button
                  onClick={() => toggleRoadmapItem(itemKey)}
                  className="mt-0.5 shrink-0 cursor-pointer"
                  aria-label={`Mark ${item.day} complete`}
                >
                  {checked ? (
                    <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                  ) : (
                    <Circle className="w-5 h-5 text-slate-600 hover:text-slate-400" />
                  )}
                </button>

                <div className="flex-1 min-w-0 space-y-1.5">
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-sm font-extrabold text-white">
                        {item.day}
                      </span>
                      {isToday && (
                        <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-cyan-500/20 text-cyan-300 border border-cyan-500/40">
                          TODAY
                        </span>
                      )}
                      {isTomorrow && (
                        <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
                          TOMORROW
                        </span>
                      )}
                    </div>
                    {onOpenNote && (
                      <button
                        onClick={() => onOpenNote(noteId)}
                        className="text-[11px] font-bold text-cyan-300 hover:text-cyan-200 px-2.5 py-1 rounded-lg bg-cyan-500/10 border border-cyan-500/25 cursor-pointer"
                      >
                        Read Notes →
                      </button>
                    )}
                  </div>

                  <p
                    className={`text-xs sm:text-sm ${
                      checked ? 'line-through text-slate-500' : 'text-slate-200'
                    }`}
                  >
                    <strong className="text-cyan-300">9:30 AM Commute:</strong>{' '}
                    {item.commute}
                  </p>
                  <p
                    className={`text-xs sm:text-sm ${
                      checked ? 'line-through text-slate-500' : 'text-slate-300'
                    }`}
                  >
                    <strong className="text-indigo-300">8:45 PM Build:</strong>{' '}
                    {item.evening}
                  </p>
                </div>

                <span className="text-[11px] font-bold text-slate-400 shrink-0">
                  +35 XP
                </span>
              </div>
            );
          })}
        </div>
      )}

      {/* Phases */}
      {viewMode === 'phases' && <div className="space-y-6">
        {ROADMAP_PHASES.map((phase) => {
          const phaseItems = phase.groups.flatMap((g) => g.items);
          const phaseDone = phaseItems.filter((i) => roadmapCompleted[i.id]).length;
          const phasePct = Math.round((phaseDone / phaseItems.length) * 100);
          const isUrgent = phase.id === 'phase1';

          return (
            <div
              key={phase.id}
              className={`bg-slate-900/70 border rounded-2xl p-5 space-y-4 ${
                isUrgent ? 'border-indigo-500/40' : 'border-slate-800'
              }`}
            >
              <div className="flex items-start justify-between gap-4 flex-wrap">
                <div className="space-y-1 max-w-2xl">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span
                      className={`inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-0.5 rounded-full border ${
                        isUrgent
                          ? 'bg-indigo-500/15 text-indigo-300 border-indigo-500/30'
                          : 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
                      }`}
                    >
                      {isUrgent ? (
                        <Rocket className="w-3 h-3" />
                      ) : (
                        <Flame className="w-3 h-3" />
                      )}
                      {phase.badge}
                    </span>
                    <span className="text-xs font-medium text-slate-400">
                      {phase.timeframe}
                    </span>
                  </div>
                  <h3 className="text-lg font-bold text-white">{phase.title}</h3>
                  <p className="text-sm text-slate-400">{phase.description}</p>
                </div>

                <div className="text-right">
                  <span className="text-lg font-bold text-slate-200">{phasePct}%</span>
                  <p className="text-xs text-slate-500">
                    {phaseDone}/{phaseItems.length} done
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {phase.groups.map((group) => {
                  const pack = TOPIC_INTERVIEW_PACKS[group.id];
                  const isOpen = openPackId === group.id;

                  return (
                    <div
                      key={group.id}
                      className="bg-slate-950/60 border border-slate-800/80 rounded-xl p-4 space-y-3"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <h4 className="text-sm font-bold text-slate-200">
                          {group.title}
                        </h4>
                        {pack && (
                          <button
                            onClick={() =>
                              setOpenPackId(isOpen ? null : group.id)
                            }
                            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-bold transition cursor-pointer shrink-0 ${
                              isOpen
                                ? 'bg-indigo-600 text-white'
                                : 'bg-indigo-500/15 text-indigo-300 border border-indigo-500/30 hover:bg-indigo-500/25'
                            }`}
                          >
                            <Sparkles className="w-3 h-3" />
                            Brainstorm &amp; Qs
                            {isOpen ? (
                              <ChevronUp className="w-3 h-3" />
                            ) : (
                              <ChevronDown className="w-3 h-3" />
                            )}
                          </button>
                        )}
                      </div>

                      <div className="space-y-1.5">
                        {group.items.map((item) => {
                          const checked = !!roadmapCompleted[item.id];
                          return (
                            <button
                              key={item.id}
                              onClick={() => toggleRoadmapItem(item.id)}
                              className={`w-full text-left p-2 rounded-lg transition flex items-start gap-2.5 cursor-pointer ${
                                checked
                                  ? 'bg-slate-800/50 text-slate-500'
                                  : 'hover:bg-slate-900 text-slate-200'
                              }`}
                            >
                              {checked ? (
                                <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-emerald-400" />
                              ) : (
                                <Circle className="w-4 h-4 shrink-0 mt-0.5 text-slate-600" />
                              )}
                              <span
                                className={`text-sm leading-snug ${
                                  checked
                                    ? 'line-through text-slate-500'
                                    : 'text-slate-200'
                                }`}
                              >
                                {item.label}
                              </span>
                            </button>
                          );
                        })}
                      </div>

                      {/* Brainstorm Summary + Categorized Interview Questions */}
                      {pack && isOpen && (
                        <div className="mt-3 pt-3 border-t border-slate-800 space-y-3">
                          <div className="bg-indigo-950/35 border border-indigo-500/25 rounded-xl p-3 space-y-1.5">
                            <span className="text-[11px] font-bold uppercase tracking-wider text-indigo-300">
                              30-Second Brainstorm Summary
                            </span>
                            <ul className="space-y-1">
                              {pack.summary.map((point, idx) => (
                                <li
                                  key={idx}
                                  className="text-xs text-slate-300 leading-relaxed flex items-start gap-1.5"
                                >
                                  <span className="text-indigo-400">•</span>
                                  <span>{point}</span>
                                </li>
                              ))}
                            </ul>
                          </div>

                          <div className="space-y-2">
                            <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-amber-300">
                              <MessageSquareText className="w-3.5 h-3.5" />
                              Interview Questions They Ask
                            </div>
                            {pack.questions.map((item, qIdx) => {
                              const ansKey = `${group.id}-${qIdx}`;
                              const isRevealed = !!revealedAnswers[ansKey];
                              return (
                                <div
                                  key={ansKey}
                                  className="bg-slate-900/90 border border-slate-800 rounded-xl p-3 space-y-2"
                                >
                                  <div className="flex items-center justify-between gap-2">
                                    <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-300 border border-amber-500/25">
                                      {item.type} Question
                                    </span>
                                    <button
                                      onClick={() => toggleAnswer(ansKey)}
                                      className="inline-flex items-center gap-1 text-[11px] font-semibold text-cyan-300 hover:text-cyan-200 cursor-pointer"
                                    >
                                      <Eye className="w-3 h-3" />
                                      {isRevealed ? 'Hide Answer' : 'Reveal Answer'}
                                    </button>
                                  </div>
                                  <p className="text-xs sm:text-sm font-semibold text-white leading-snug">
                                    {item.q}
                                  </p>
                                  {isRevealed && (
                                    <p className="text-xs text-emerald-300 bg-emerald-950/30 border border-emerald-500/25 rounded-lg p-2.5 leading-relaxed">
                                      {item.a}
                                    </p>
                                  )}
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>}
    </div>
  );
}
