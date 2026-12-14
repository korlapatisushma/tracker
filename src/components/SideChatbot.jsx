import { useState, useRef, useEffect } from 'react';
import {
  MessageCircle,
  X,
  Send,
  Bot,
  Sparkles,
} from 'lucide-react';
import {
  COMMUTE_STUDY_NOTES,
  FLASHCARDS,
  TOPIC_INTERVIEW_PACKS,
  MEAL_ITEMS,
  HOME_WORKOUT_ITEMS,
  DAILY_TIME_BLOCKS,
} from '../data/levelupData';

const QUICK_PROMPTS = [
  'Explain RAG simply',
  'ECS vs EKS vs Lambda?',
  'What is my daily schedule?',
  'Budget shake & meals?',
];

function findBestLocalAnswer(query) {
  const q = query.toLowerCase().trim();
  if (!q) return 'Ask me anything about AWS, Gen AI, RAG, FastAPI, your daily schedule, diet, or workout!';

  // 1. Schedule / sleep / wake / time questions
  if (/(schedule|time|sleep|wake|commute|office|shift|study time)/.test(q)) {
    const lines = DAILY_TIME_BLOCKS.map((b) => `• ${b.time} — ${b.title}: ${b.detail}`);
    return `Here is your exact daily schedule (11:30 AM – 8:30 PM shift):\n\n${lines.join('\n')}`;
  }

  // 2. Diet / food / meals / shake / rice / fruit / veg
  if (/(food|meal|eat|diet|shake|rice|curry|fruit|veg|protein|weight|calorie)/.test(q)) {
    const lines = MEAL_ITEMS.map((m) => `• ${m.label}: ${m.hint}`);
    return `Budget Weight-Gain & Glow Meal Plan:\n\n${lines.join('\n')}\n\nGlow Fruits & Veggies: Guava, Papaya, Banana, Orange, Carrot, Beetroot, Spinach, Tomato, Cucumber.`;
  }

  // 3. Workout / fitness / exercise / gym
  if (/(workout|exercise|fitness|push|squat|muscle|gym|row|plank)/.test(q)) {
    const lines = HOME_WORKOUT_ITEMS.map((w) => `• ${w.label} — ${w.hint}`);
    return `20-Minute Home Workout (Mon / Wed / Fri at 7:45 AM):\n\n${lines.join('\n')}`;
  }

  // 4. Skin / glow / sunscreen / face
  if (/(skin|glow|face|sunscreen|acne|pimple|moisturizer)/.test(q)) {
    return `Zero-Product Skin Glow Routine:\n• 7:30 AM: Wash face with water or mild face wash (20 sec), pat dry.\n• 8:45 AM: Basic SPF 30+ sunscreen ONLY if going outside.\n• All Day: 8 glasses of water + 1 Vitamin-C fruit (guava/papaya/orange).\n• 11:15 PM: Wash off dust/sweat before bed, phone away, and sleep 7.5 hours (12 AM – 7:30 AM).`;
  }

  // 5. Search Commute Notes, Interview Qs, and Flashcards by keyword score
  const words = q.split(/\s+/).filter((w) => w.length > 2);
  const candidates = [];

  for (const note of COMMUTE_STUDY_NOTES) {
    for (const sec of note.sections) {
      const text = `${note.title} ${sec.heading} ${(sec.paragraphs || []).join(' ')} ${(sec.steps || []).join(' ')}`;
      const lower = text.toLowerCase();
      const score = words.reduce((acc, w) => acc + (lower.includes(w) ? 2 : 0), 0);
      if (score > 0) {
        candidates.push({
          score,
          answer: `${sec.heading}\n\n${(sec.paragraphs || []).join('\n\n')}${
            sec.steps ? '\n\nSteps:\n• ' + sec.steps.join('\n• ') : ''
          }${sec.code ? '\n\nExample:\n' + sec.code : ''}`,
        });
      }
    }
  }

  for (const pack of Object.values(TOPIC_INTERVIEW_PACKS)) {
    for (const item of pack.questions) {
      const lower = `${item.q} ${item.a}`.toLowerCase();
      const score = words.reduce((acc, w) => acc + (lower.includes(w) ? 2 : 0), 0);
      if (score > 0) {
        candidates.push({
          score: score + 1,
          answer: `Q: ${item.q}\n\nAnswer: ${item.a}`,
        });
      }
    }
  }

  for (const fc of FLASHCARDS) {
    const lower = `${fc.category} ${fc.q} ${fc.a}`.toLowerCase();
    const score = words.reduce((acc, w) => acc + (lower.includes(w) ? 2 : 0), 0);
    if (score > 0) {
      candidates.push({
        score,
        answer: `[${fc.category}] ${fc.q}\n\n${fc.a}`,
      });
    }
  }

  candidates.sort((a, b) => b.score - a.score);
  if (candidates.length > 0) {
    return candidates[0].answer;
  }

  return `I didn't find an exact match for "${query}" in your study notes yet. Try asking about: IAM, S3, CloudFront, ECR, ECS, EKS, Lambda, API Gateway, Bedrock, FastAPI, RAG, Docker, your daily schedule, meals, or workout!`;
}

export default function SideChatbot() {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState([
    {
      role: 'bot',
      text: 'Hi! I am your LevelUp 2027 Study & Routine Assistant. Ask me any question about AWS (IAM, S3, ECS, EKS, Lambda), Gen AI / RAG, FastAPI, your daily schedule, meals, or home workouts!',
    },
  ]);

  const endRef = useRef(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, open]);

  const sendMessage = (textToSend) => {
    const clean = (textToSend ?? input).trim();
    if (!clean) return;
    const reply = findBestLocalAnswer(clean);
    setMessages((prev) => [
      ...prev,
      { role: 'user', text: clean },
      { role: 'bot', text: reply },
    ]);
    if (!textToSend) setInput('');
  };

  return (
    <>
      {/* Floating Side Button */}
      {!open && (
        <button
          onClick={() => setOpen(true)}
          className="fixed bottom-5 right-5 z-40 inline-flex items-center gap-2 px-4 py-3 rounded-full bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-sm shadow-xl shadow-indigo-950/60 transition cursor-pointer"
        >
          <MessageCircle className="w-5 h-5" />
          <span>Ask AI Helper</span>
        </button>
      )}

      {/* Side Chatbot Panel */}
      {open && (
        <aside className="fixed bottom-4 right-4 z-50 w-[calc(100vw-2rem)] sm:w-96 h-[520px] max-h-[82vh] bg-slate-900 border border-slate-700 rounded-2xl shadow-2xl flex flex-col overflow-hidden">
          {/* Header */}
          <div className="bg-slate-950 border-b border-slate-800 px-4 py-3 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="p-1.5 rounded-lg bg-indigo-500/20 border border-indigo-500/30">
                <Bot className="w-4 h-4 text-indigo-400" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-white">
                  LevelUp Study Assistant
                </h3>
                <p className="text-[11px] text-emerald-400">
                  Instant answers · Offline ready
                </p>
              </div>
            </div>
            <button
              onClick={() => setOpen(false)}
              className="p-1.5 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-white cursor-pointer"
              aria-label="Close chatbot"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-3.5 space-y-3">
            {messages.map((m, i) => (
              <div
                key={i}
                className={`flex ${
                  m.role === 'user' ? 'justify-end' : 'justify-start'
                }`}
              >
                <div
                  className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-xs sm:text-[13px] leading-relaxed whitespace-pre-wrap ${
                    m.role === 'user'
                      ? 'bg-indigo-600 text-white rounded-br-xs'
                      : 'bg-slate-950 border border-slate-800 text-slate-200 rounded-bl-xs'
                  }`}
                >
                  {m.text}
                </div>
              </div>
            ))}
            <div ref={endRef} />
          </div>

          {/* Quick Prompt Chips */}
          <div className="px-3 py-2 border-t border-slate-800/80 bg-slate-950/60 flex items-center gap-1.5 overflow-x-auto">
            <Sparkles className="w-3.5 h-3.5 text-amber-400 shrink-0" />
            {QUICK_PROMPTS.map((qp) => (
              <button
                key={qp}
                onClick={() => sendMessage(qp)}
                className="px-2.5 py-1 rounded-full bg-slate-900 hover:bg-slate-800 border border-slate-700 text-[11px] text-slate-300 whitespace-nowrap cursor-pointer"
              >
                {qp}
              </button>
            ))}
          </div>

          {/* Input */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage();
            }}
            className="p-3 bg-slate-950 border-t border-slate-800 flex items-center gap-2"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about AWS, RAG, schedule, food..."
              className="flex-1 bg-slate-900 border border-slate-800 focus:border-indigo-500 rounded-xl px-3 py-2 text-xs text-white placeholder:text-slate-500 outline-none"
            />
            <button
              type="submit"
              className="p-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white cursor-pointer"
              aria-label="Send message"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </aside>
      )}
    </>
  );
}

