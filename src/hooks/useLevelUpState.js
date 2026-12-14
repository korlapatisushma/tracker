import { useState, useEffect, useCallback } from 'react';
import {
  LEVELS,
  DAILY_CATEGORIES,
  ROADMAP_PHASES,
} from '../data/levelupData';

const STORAGE_KEY = 'levelup_2027_state_v1';

const getTodayKey = () => {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
};

const getYesterdayKey = () => {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
};

const createInitialDaily = (dateKey) => ({
  date: dateKey,
  completedTasks: {},
  waterGlasses: 0,
  meals: {},
  skincareAm: {},
  skincarePm: {},
  note: '',
});

const getDefaultState = () => ({
  xp: 0,
  streak: 0,
  lastActiveDate: null,
  focusSessionsCompleted: 0,
  urgesDefeated: 0,
  reviewedFlashcards: {},
  roadmapCompleted: {},
  history: {},
  daily: createInitialDaily(getTodayKey()),
});

const summarizeDaily = (daily) => ({
  tasks: Object.values(daily.completedTasks || {}).filter(Boolean).length,
  water: daily.waterGlasses || 0,
  meals: Object.values(daily.meals || {}).filter(Boolean).length,
  workout: Object.values(daily.workout || {}).filter(Boolean).length,
});

export function getLevelInfo(xp) {
  let current = LEVELS[0];
  let next = LEVELS[1] || null;
  for (let i = 0; i < LEVELS.length; i++) {
    if (xp >= LEVELS[i].minXp) {
      current = LEVELS[i];
      next = LEVELS[i + 1] || null;
    }
  }
  const progressPct = next
    ? Math.min(100, Math.round(((xp - current.minXp) / (next.minXp - current.minXp)) * 100))
    : 100;
  return { current, next, progressPct };
}

export function useLevelUpState(userId = 'default') {
  const storageKey =
    userId === 'default' ? STORAGE_KEY : `${STORAGE_KEY}_${userId}`;
  const [dbSynced, setDbSynced] = useState(false);
  const [hydratedFromServer, setHydratedFromServer] = useState(false);

  const loadLocal = (key) => {
    try {
      const raw = localStorage.getItem(key);
      if (!raw) return getDefaultState();
      const parsed = JSON.parse(raw);
      const today = getTodayKey();
      if (!parsed.daily || parsed.daily.date !== today) {
        const yesterday = getYesterdayKey();
        const hadYesterdayActivity =
          parsed.lastActiveDate === yesterday || parsed.lastActiveDate === today;
        const prevHistory = parsed.history || {};
        const archivedDaily = parsed.daily?.date
          ? { [parsed.daily.date]: summarizeDaily(parsed.daily) }
          : {};
        return {
          ...getDefaultState(),
          ...parsed,
          history: { ...prevHistory, ...archivedDaily },
          streak: hadYesterdayActivity ? parsed.streak || 0 : 0,
          daily: createInitialDaily(today),
        };
      }
      return { ...getDefaultState(), ...parsed };
    } catch {
      return getDefaultState();
    }
  };

  const [state, setState] = useState(() => loadLocal(storageKey));

  // Reload local cache when user switches
  useEffect(() => {
    setHydratedFromServer(false);
    setState(loadLocal(storageKey));
  }, [storageKey]);

  // Load from FastAPI + SQLite on mount/user change
  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const res = await fetch(`/api/state?user_id=${encodeURIComponent(userId)}`);
        if (!res.ok) throw new Error('API unavailable');
        const data = await res.json();
        if (!active) return;
        if (data.found && data.state) {
          const parsed = data.state;
          const today = getTodayKey();
          if (!parsed.daily || parsed.daily.date !== today) {
            const yesterday = getYesterdayKey();
            const hadYesterdayActivity =
              parsed.lastActiveDate === yesterday || parsed.lastActiveDate === today;
            const prevHistory = parsed.history || {};
            const archivedDaily = parsed.daily?.date
              ? { [parsed.daily.date]: summarizeDaily(parsed.daily) }
              : {};
            setState({
              ...getDefaultState(),
              ...parsed,
              history: { ...prevHistory, ...archivedDaily },
              streak: hadYesterdayActivity ? parsed.streak || 0 : 0,
              daily: createInitialDaily(today),
            });
          } else {
            setState({ ...getDefaultState(), ...parsed });
          }
        }
        setDbSynced(true);
      } catch {
        setDbSynced(false);
      } finally {
        if (active) setHydratedFromServer(true);
      }
    })();
    return () => {
      active = false;
    };
  }, [userId]);

  // Persist to localStorage immediately + sync to FastAPI SQLite
  useEffect(() => {
    const withTodayHistory = {
      ...state,
      history: {
        ...(state.history || {}),
        [state.daily.date]: summarizeDaily(state.daily),
      },
    };
    try {
      localStorage.setItem(storageKey, JSON.stringify(withTodayHistory));
    } catch {
      // Ignore storage quota errors
    }

    if (!hydratedFromServer) return;
    const timer = setTimeout(() => {
      fetch(`/api/state?user_id=${encodeURIComponent(userId)}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ state: withTodayHistory }),
      })
        .then((r) => setDbSynced(r.ok))
        .catch(() => setDbSynced(false));
    }, 300);

    return () => clearTimeout(timer);
  }, [state, hydratedFromServer, storageKey, userId]);

  const touchStreak = (prev) => {
    const today = getTodayKey();
    if (prev.lastActiveDate === today) return { streak: prev.streak, lastActiveDate: today };
    const yesterday = getYesterdayKey();
    const nextStreak = prev.lastActiveDate === yesterday ? (prev.streak || 0) + 1 : 1;
    return { streak: nextStreak, lastActiveDate: today };
  };

  const toggleDailyTask = useCallback((taskId, xpValue) => {
    setState((prev) => {
      const wasDone = !!prev.daily.completedTasks[taskId];
      const nextTasks = { ...prev.daily.completedTasks, [taskId]: !wasDone };
      const delta = wasDone ? -xpValue : xpValue;
      const streakUpdate = !wasDone ? touchStreak(prev) : {};
      return {
        ...prev,
        xp: Math.max(0, prev.xp + delta),
        ...streakUpdate,
        daily: {
          ...prev.daily,
          completedTasks: nextTasks,
        },
      };
    });
  }, []);

  const setWaterGlasses = useCallback((count) => {
    const clamped = Math.max(0, Math.min(8, count));
    setState((prev) => {
      const diff = clamped - prev.daily.waterGlasses;
      const xpDelta = diff * 3;
      return {
        ...prev,
        xp: Math.max(0, prev.xp + xpDelta),
        ...(diff > 0 ? touchStreak(prev) : {}),
        daily: {
          ...prev.daily,
          waterGlasses: clamped,
        },
      };
    });
  }, []);

  const toggleDailyTrackerItem = useCallback((bucket, itemId, xpReward = 10) => {
    setState((prev) => {
      const currentMap = prev.daily[bucket] || {};
      const wasDone = !!currentMap[itemId];
      const delta = wasDone ? -xpReward : xpReward;
      return {
        ...prev,
        xp: Math.max(0, prev.xp + delta),
        ...(!wasDone ? touchStreak(prev) : {}),
        daily: {
          ...prev.daily,
          [bucket]: {
            ...currentMap,
            [itemId]: !wasDone,
          },
        },
      };
    });
  }, []);

  const toggleRoadmapItem = useCallback((itemId) => {
    setState((prev) => {
      const wasDone = !!prev.roadmapCompleted[itemId];
      const delta = wasDone ? -35 : 35;
      return {
        ...prev,
        xp: Math.max(0, prev.xp + delta),
        ...(!wasDone ? touchStreak(prev) : {}),
        roadmapCompleted: {
          ...prev.roadmapCompleted,
          [itemId]: !wasDone,
        },
      };
    });
  }, []);

  const markFlashcardReviewed = useCallback((cardId) => {
    setState((prev) => {
      const already = !!prev.reviewedFlashcards[cardId];
      const delta = already ? 0 : 10;
      return {
        ...prev,
        xp: prev.xp + delta,
        ...(!already ? touchStreak(prev) : {}),
        reviewedFlashcards: {
          ...prev.reviewedFlashcards,
          [cardId]: true,
        },
      };
    });
  }, []);

  const completeFocusSession = useCallback(() => {
    setState((prev) => ({
      ...prev,
      xp: prev.xp + 40,
      focusSessionsCompleted: prev.focusSessionsCompleted + 1,
      ...touchStreak(prev),
    }));
  }, []);

  const defeatUrge = useCallback((xpReward = 10) => {
    setState((prev) => ({
      ...prev,
      xp: prev.xp + xpReward,
      urgesDefeated: prev.urgesDefeated + 1,
      ...touchStreak(prev),
    }));
  }, []);

  const setDailyNote = useCallback((note) => {
    setState((prev) => ({
      ...prev,
      daily: {
        ...prev.daily,
        note,
      },
    }));
  }, []);

  const awardXp = useCallback((amount) => {
    if (!amount) return;
    setState((prev) => ({
      ...prev,
      xp: Math.max(0, prev.xp + amount),
      ...touchStreak(prev),
    }));
  }, []);

  const totalDailyTasks = DAILY_CATEGORIES.reduce((acc, c) => acc + c.tasks.length, 0);
  const completedDailyCount = Object.values(state.daily.completedTasks).filter(Boolean).length;

  const allRoadmapItems = ROADMAP_PHASES.flatMap((p) => p.groups.flatMap((g) => g.items));
  const completedRoadmapCount = allRoadmapItems.filter(
    (item) => state.roadmapCompleted[item.id]
  ).length;
  const roadmapPct = allRoadmapItems.length
    ? Math.round((completedRoadmapCount / allRoadmapItems.length) * 100)
    : 0;

  const dailyHistory = {
    ...(state.history || {}),
    [state.daily.date]: summarizeDaily(state.daily),
  };

  return {
    state,
    dbSynced,
    dailyHistory,
    levelInfo: getLevelInfo(state.xp),
    totalDailyTasks,
    completedDailyCount,
    completedRoadmapCount,
    totalRoadmapCount: allRoadmapItems.length,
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
  };
}
