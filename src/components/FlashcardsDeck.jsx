import { useState, useMemo } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  RotateCw,
  CheckCircle2,
  Shuffle,
  Brain,
} from 'lucide-react';
import { FLASHCARDS } from '../data/levelupData';

const CATEGORIES = ['All', 'Gen AI', 'AWS', 'DevOps', 'ML', 'Backend'];

export default function FlashcardsDeck({
  reviewedFlashcards,
  markFlashcardReviewed,
}) {
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);

  const deck = useMemo(() => {
    if (selectedCategory === 'All') return FLASHCARDS;
    return FLASHCARDS.filter((c) => c.category === selectedCategory);
  }, [selectedCategory]);

  const safeIndex = index % deck.length;
  const card = deck[safeIndex];
  const isReviewed = !!reviewedFlashcards[card.id];
  const totalReviewed = Object.keys(reviewedFlashcards).filter(
    (id) => reviewedFlashcards[id]
  ).length;

  const handleCategoryChange = (cat) => {
    setSelectedCategory(cat);
    setIndex(0);
    setFlipped(false);
  };

  const handlePrev = () => {
    setFlipped(false);
    setIndex((prev) => (prev - 1 + deck.length) % deck.length);
  };

  const handleNext = () => {
    setFlipped(false);
    setIndex((prev) => (prev + 1) % deck.length);
  };

  const handleRandom = () => {
    setFlipped(false);
    const nextIdx = Math.floor(Math.random() * deck.length);
    setIndex(nextIdx);
  };

  return (
    <div className="space-y-6 max-w-3xl mx-auto">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <span className="text-xs font-semibold uppercase tracking-wider text-indigo-400">
            2-Minute Interview Revision
          </span>
          <h2 className="text-xl font-bold text-white mt-0.5">
            Gen AI, ML &amp; AWS Flashcards
          </h2>
        </div>
        <div className="text-xs font-semibold px-3 py-1.5 rounded-full bg-slate-900 border border-slate-800 text-slate-300">
          Mastered: {totalReviewed} / {FLASHCARDS.length}
        </div>
      </div>

      <div className="flex items-center gap-2 flex-wrap">
        {CATEGORIES.map((cat) => (
          <button
            key={cat}
            onClick={() => handleCategoryChange(cat)}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition cursor-pointer ${
              selectedCategory === cat
                ? 'bg-indigo-600 text-white'
                : 'bg-slate-900 text-slate-400 border border-slate-800 hover:text-slate-200'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      <div
        onClick={() => setFlipped((f) => !f)}
        className="perspective-1000 cursor-pointer select-none"
      >
        <div
          className={`relative w-full min-h-[260px] transition-transform duration-500 transform-style-3d ${
            flipped ? 'rotate-y-180' : ''
          }`}
        >
          <div className="absolute inset-0 backface-hidden bg-slate-900 border border-slate-800 hover:border-indigo-500/40 rounded-2xl p-6 sm:p-8 flex flex-col justify-between shadow-xl">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider px-2.5 py-1 rounded-full bg-indigo-500/15 text-indigo-300 border border-indigo-500/30">
                {card.category}
              </span>
              <span className="text-xs text-slate-500">
                Card {safeIndex + 1} of {deck.length}
              </span>
            </div>

            <div className="my-auto py-4 text-center">
              <Brain className="w-7 h-7 text-indigo-400/80 mx-auto mb-3" />
              <h3 className="text-lg sm:text-xl font-bold text-white leading-snug">
                {card.q}
              </h3>
            </div>

            <div className="flex items-center justify-center gap-1.5 text-xs text-slate-400">
              <RotateCw className="w-3.5 h-3.5" />
              Click card to reveal answer
            </div>
          </div>

          <div className="absolute inset-0 backface-hidden rotate-y-180 bg-gradient-to-br from-indigo-950/70 via-slate-900 to-slate-900 border border-indigo-500/40 rounded-2xl p-6 sm:p-8 flex flex-col justify-between shadow-xl">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-emerald-400">
                Interview Answer
              </span>
              <span className="text-xs text-slate-400">{card.category}</span>
            </div>

            <p className="my-auto text-sm sm:text-base text-slate-100 leading-relaxed text-center">
              {card.a}
            </p>

            <div className="flex items-center justify-center gap-1.5 text-xs text-slate-400">
              <RotateCw className="w-3.5 h-3.5" />
              Click card to flip back
            </div>
          </div>
        </div>
      </div>

      <div className="flex items-center justify-between gap-3 flex-wrap">
        <div className="flex items-center gap-2">
          <button
            onClick={handlePrev}
            className="inline-flex items-center gap-1 px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-800 hover:bg-slate-800 text-slate-200 text-sm font-medium transition cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" />
            Prev
          </button>
          <button
            onClick={handleNext}
            className="inline-flex items-center gap-1 px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-800 hover:bg-slate-800 text-slate-200 text-sm font-medium transition cursor-pointer"
          >
            Next
            <ChevronRight className="w-4 h-4" />
          </button>
          <button
            onClick={handleRandom}
            title="Random card"
            className="p-2 rounded-xl bg-slate-900 border border-slate-800 hover:bg-slate-800 text-slate-300 transition cursor-pointer"
          >
            <Shuffle className="w-4 h-4" />
          </button>
        </div>

        <button
          onClick={() => markFlashcardReviewed(card.id)}
          className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition cursor-pointer ${
            isReviewed
              ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
              : 'bg-emerald-600 hover:bg-emerald-500 text-white'
          }`}
        >
          <CheckCircle2 className="w-4 h-4" />
          {isReviewed ? 'Reviewed' : 'Got It (+10 XP)'}
        </button>
      </div>
    </div>
  );
}

