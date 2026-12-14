import { useState, useEffect } from 'react';
import { BookOpen, CheckCircle2, AlertTriangle, Code2 } from 'lucide-react';
import { COMMUTE_STUDY_NOTES } from '../data/levelupData';

export default function CommuteNotes({ awardXp, initialNoteId }) {
  const [activeId, setActiveId] = useState(
    initialNoteId || COMMUTE_STUDY_NOTES[0].id
  );
  const [readMap, setReadMap] = useState({});

  useEffect(() => {
    if (initialNoteId) setActiveId(initialNoteId);
  }, [initialNoteId]);

  const activeNote =
    COMMUTE_STUDY_NOTES.find((n) => n.id === activeId) ||
    COMMUTE_STUDY_NOTES[0];

  const handleMarkRead = (id) => {
    if (readMap[id]) return;
    setReadMap((prev) => ({ ...prev, [id]: true }));
    awardXp(15);
  };

  return (
    <div className="space-y-5 max-w-4xl mx-auto">
      <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5">
        <div className="flex items-center justify-between gap-3 flex-wrap">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-cyan-400">
              9:30 AM &amp; 3:30 PM Commute · Detailed Simple English
            </span>
            <h2 className="text-xl font-bold text-white mt-0.5 flex items-center gap-2">
              <BookOpen className="w-5 h-5 text-cyan-400" />
              Full Study Notes (Travel Reader)
            </h2>
          </div>
          <span className="text-xs font-semibold px-3 py-1 rounded-full bg-slate-950 border border-slate-800 text-slate-300">
            {Object.values(readMap).filter(Boolean).length} /{' '}
            {COMMUTE_STUDY_NOTES.length} completed
          </span>
        </div>

        {/* Topic Selector Pills */}
        <div className="flex items-center gap-2 flex-wrap mt-4">
          {COMMUTE_STUDY_NOTES.map((note) => {
            const isActive = note.id === activeNote.id;
            const isDone = !!readMap[note.id];
            return (
              <button
                key={note.id}
                onClick={() => setActiveId(note.id)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition cursor-pointer ${
                  isActive
                    ? 'bg-indigo-600 text-white'
                    : isDone
                    ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
                    : 'bg-slate-950 text-slate-300 border border-slate-800 hover:border-slate-700'
                }`}
              >
                {isDone && <CheckCircle2 className="w-3.5 h-3.5" />}
                {note.day}
              </button>
            );
          })}
        </div>
      </div>

      {/* Selected Note Full Article */}
      <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5 sm:p-6 space-y-6">
        <div className="flex items-start justify-between gap-3 flex-wrap border-b border-slate-800 pb-4">
          <div className="space-y-1.5 max-w-2xl">
            <span className="text-xs font-bold text-indigo-400">
              {activeNote.day}
            </span>
            <h3 className="text-lg sm:text-xl font-extrabold text-white">
              {activeNote.title}
            </h3>
            <p className="text-sm text-slate-300 leading-relaxed">
              {activeNote.intro}
            </p>
          </div>
          <button
            onClick={() => handleMarkRead(activeNote.id)}
            className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold transition cursor-pointer shrink-0 ${
              readMap[activeNote.id]
                ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
                : 'bg-emerald-600 hover:bg-emerald-500 text-white'
            }`}
          >
            <CheckCircle2 className="w-4 h-4" />
            {readMap[activeNote.id] ? 'Finished Reading' : 'Mark Read (+15 XP)'}
          </button>
        </div>

        <div className="space-y-5">
          {activeNote.sections.map((sec, idx) => (
            <div
              key={idx}
              className="bg-slate-950/60 border border-slate-800/80 rounded-2xl p-4 sm:p-5 space-y-3"
            >
              <h4 className="text-base font-bold text-cyan-300">
                {sec.heading}
              </h4>

              {sec.paragraphs?.map((para, pIdx) => (
                <p
                  key={pIdx}
                  className="text-sm text-slate-200 leading-relaxed"
                >
                  {para}
                </p>
              ))}

              {sec.steps && (
                <ol className="space-y-1.5 pl-1">
                  {sec.steps.map((step, sIdx) => (
                    <li
                      key={sIdx}
                      className="text-sm text-slate-200 leading-relaxed flex items-start gap-2"
                    >
                      <span className="text-indigo-400 font-bold">
                        {sIdx + 1}.
                      </span>
                      <span>{step}</span>
                    </li>
                  ))}
                </ol>
              )}

              {sec.code && (
                <div className="bg-slate-900 border border-slate-800 rounded-xl p-3.5 space-y-1.5 overflow-x-auto">
                  <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                    <Code2 className="w-3.5 h-3.5 text-indigo-400" />
                    Code Example
                  </div>
                  <pre className="text-xs font-mono text-emerald-300 leading-relaxed whitespace-pre">
                    {sec.code}
                  </pre>
                </div>
              )}

              {sec.mistake && (
                <div className="bg-amber-950/25 border border-amber-500/30 rounded-xl p-3 flex items-start gap-2.5">
                  <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                  <p className="text-xs sm:text-sm text-amber-200 leading-relaxed">
                    {sec.mistake}
                  </p>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
