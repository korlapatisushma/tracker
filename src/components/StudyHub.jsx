import { useState, useEffect } from 'react';
import {
  Target,
  Gamepad2,
  Layers,
  BookOpen,
  MessageSquareText,
} from 'lucide-react';
import SprintRoadmap from './SprintRoadmap';
import UpskillGames from './UpskillGames';
import FlashcardsDeck from './FlashcardsDeck';
import CommuteNotes from './CommuteNotes';
import InterviewPrep from './InterviewPrep';

const SUB_TABS = [
  { id: 'roadmap', label: '1. Roadmap', icon: Target },
  { id: 'notes', label: '2. Commute Notes', icon: BookOpen },
  { id: 'interview', label: '3. Interview Qs', icon: MessageSquareText },
  { id: 'games', label: '4. Arcade & Code', icon: Gamepad2 },
  { id: 'flashcards', label: '5. Flashcards (15)', icon: Layers },
];

export default function StudyHub({
  initialSection = 'roadmap',
  roadmapCompleted,
  toggleRoadmapItem,
  completedRoadmapCount,
  totalRoadmapCount,
  roadmapPct,
  awardXp,
  reviewedFlashcards,
  markFlashcardReviewed,
}) {
  const [section, setSection] = useState(initialSection);
  const [selectedNoteId, setSelectedNoteId] = useState(null);

  useEffect(() => {
    if (initialSection) setSection(initialSection);
  }, [initialSection]);

  const handleOpenNote = (noteId) => {
    setSelectedNoteId(noteId);
    setSection('notes');
  };

  return (
    <div className="space-y-5">
      {/* Sub-navigation inside Study & Prep */}
      <div className="flex items-center gap-2 bg-slate-900/90 border border-slate-800 p-1.5 rounded-2xl overflow-x-auto">
        {SUB_TABS.map((tab) => {
          const Icon = tab.icon;
          const active = section === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setSection(tab.id)}
              className={`flex-1 min-w-[160px] inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold whitespace-nowrap transition cursor-pointer ${
                active
                  ? 'bg-indigo-600 text-white shadow-md shadow-indigo-950/60'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
              }`}
            >
              <Icon className="w-4 h-4" />
              {tab.label}
            </button>
          );
        })}
      </div>

      {section === 'roadmap' && (
        <SprintRoadmap
          roadmapCompleted={roadmapCompleted}
          toggleRoadmapItem={toggleRoadmapItem}
          completedRoadmapCount={completedRoadmapCount}
          totalRoadmapCount={totalRoadmapCount}
          roadmapPct={roadmapPct}
          onOpenNote={handleOpenNote}
        />
      )}

      {section === 'notes' && (
        <CommuteNotes awardXp={awardXp} initialNoteId={selectedNoteId} />
      )}

      {section === 'interview' && <InterviewPrep awardXp={awardXp} />}

      {section === 'games' && <UpskillGames awardXp={awardXp} />}

      {section === 'flashcards' && (
        <FlashcardsDeck
          reviewedFlashcards={reviewedFlashcards}
          markFlashcardReviewed={markFlashcardReviewed}
        />
      )}
    </div>
  );
}

