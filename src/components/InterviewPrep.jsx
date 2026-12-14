import { useState } from 'react';
import {
  MessageSquareText,
  Sparkles,
  Eye,
  CheckCircle2,
  HelpCircle,
} from 'lucide-react';
import { TOPIC_INTERVIEW_PACKS } from '../data/levelupData';

const PACK_LIST = [
  { id: 'p1-aws', label: 'AWS & DevOps (7 Qs)' },
  { id: 'p1-genai', label: 'Python, FastAPI & LLMs (6 Qs)' },
  { id: 'p1-rag', label: 'RAG & Vector Search (6 Qs)' },
  { id: 'p1-ship', label: 'System Design & Cost (5 Qs)' },
  { id: 'p2-mlops', label: 'MLOps, Docker & LoRA (5 Qs)' },
];

export default function InterviewPrep({ awardXp }) {
  const [selectedId, setSelectedId] = useState('p1-aws');
  const [revealedDesc, setRevealedDesc] = useState({});
  const [revealedAns, setRevealedAns] = useState({});
  const [practiced, setPracticed] = useState({});

  const pack = TOPIC_INTERVIEW_PACKS[selectedId];

  const handleMarkPracticed = (key) => {
    if (practiced[key]) return;
    setPracticed((prev) => ({ ...prev, [key]: true }));
    awardXp(10);
  };

  return (
    <div className="space-y-5 max-w-4xl mx-auto">
      <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5 space-y-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-amber-400">
            Jan 20, 2027 Switch Prep · 29 Questions Across Your Tech Stack
          </span>
          <h2 className="text-xl font-bold text-white mt-0.5 flex items-center gap-2">
            <MessageSquareText className="w-5 h-5 text-amber-400" />
            Brainstorm Summary &amp; Interview Questions
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Stuck on a question? Click <strong>Explain Concept</strong> for a plain-English description, then <strong>Reveal Answer</strong>.
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          {PACK_LIST.map((item) => (
            <button
              key={item.id}
              onClick={() => setSelectedId(item.id)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition cursor-pointer ${
                selectedId === item.id
                  ? 'bg-indigo-600 text-white'
                  : 'bg-slate-950 text-slate-300 border border-slate-800 hover:border-slate-700'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {/* 30-Second Brainstorm Summary */}
      <div className="bg-indigo-950/35 border border-indigo-500/30 rounded-2xl p-5 space-y-2.5">
        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-indigo-300">
          <Sparkles className="w-4 h-4 text-indigo-400" />
          30-Second Brainstorm Summary
        </div>
        <ul className="space-y-1.5">
          {pack.summary.map((point, idx) => (
            <li
              key={idx}
              className="text-sm text-slate-200 leading-relaxed flex items-start gap-2"
            >
              <span className="text-indigo-400 font-bold">•</span>
              <span>{point}</span>
            </li>
          ))}
        </ul>
      </div>

      {/* Questions List */}
      <div className="space-y-3">
        {pack.questions.map((qItem, idx) => {
          const key = `${selectedId}-${idx}`;
          const showDesc = !!revealedDesc[key];
          const showAns = !!revealedAns[key];
          const isDone = !!practiced[key];

          return (
            <div
              key={key}
              className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5 space-y-3"
            >
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <span className="text-[11px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-amber-500/15 text-amber-300 border border-amber-500/25">
                  #{idx + 1} · {qItem.type} Question
                </span>
                <div className="flex items-center gap-2 flex-wrap">
                  {qItem.desc && (
                    <button
                      onClick={() =>
                        setRevealedDesc((p) => ({ ...p, [key]: !p[key] }))
                      }
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-indigo-500/15 hover:bg-indigo-500/25 border border-indigo-500/30 text-indigo-300 text-xs font-semibold cursor-pointer"
                    >
                      <HelpCircle className="w-3.5 h-3.5" />
                      {showDesc ? 'Hide Concept' : 'Explain Concept'}
                    </button>
                  )}
                  <button
                    onClick={() =>
                      setRevealedAns((p) => ({ ...p, [key]: !p[key] }))
                    }
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-cyan-300 text-xs font-semibold cursor-pointer"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    {showAns ? 'Hide Answer' : 'Reveal Answer'}
                  </button>
                  <button
                    onClick={() => handleMarkPracticed(key)}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold cursor-pointer ${
                      isDone
                        ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
                        : 'bg-emerald-600 hover:bg-emerald-500 text-white'
                    }`}
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    {isDone ? 'Practiced' : 'Practiced (+10 XP)'}
                  </button>
                </div>
              </div>

              <h3 className="text-base font-bold text-white leading-snug">
                {qItem.q}
              </h3>

              {showDesc && qItem.desc && (
                <div className="bg-indigo-950/30 border border-indigo-500/30 rounded-xl p-3.5 text-sm text-indigo-200 leading-relaxed">
                  <strong className="text-indigo-300">Plain-English Concept: </strong>
                  {qItem.desc}
                </div>
              )}

              {showAns && (
                <div className="bg-emerald-950/30 border border-emerald-500/25 rounded-xl p-3.5 text-sm text-emerald-200 leading-relaxed">
                  <strong className="text-emerald-300">Strong Interview Answer: </strong>
                  {qItem.a}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
