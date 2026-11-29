import { doc, getDoc, setDoc } from 'firebase/firestore';
import { db } from './firebase';
import type { BadgeId, GamificationState, Language } from '../types';

export interface BadgeInfo {
  id: BadgeId;
  title: string;
  description: string;
  icon: string;
}

export const BADGES: BadgeInfo[] = [
  {
    id: 'first_step',
    title: 'ก้าวแรกสู่มือโปร',
    description: 'ฝึกพิมพ์หรือทำแบบทดสอบสำเร็จครั้งแรก',
    icon: '🌱',
  },
  {
    id: 'flawless',
    title: 'นิ้วทองคำไร้ที่ติ',
    description: 'พิมพ์จบด้วยความแม่นยำ 100% เต็ม',
    icon: '💎',
  },
  {
    id: 'combo_30',
    title: 'จังหวะต่อเนื่อง 30x',
    description: 'ทำคอมโบพิมพ์ถูกต่อเนื่อง 30 ตัวอักษร',
    icon: '🔥',
  },
  {
    id: 'speed_40',
    title: 'สายลม 40 WPM',
    description: 'ทำความเร็วการพิมพ์ตั้งแต่ 40 WPM ขึ้นไป',
    icon: '⚡',
  },
  {
    id: 'speed_70',
    title: 'เจ้าแห่งความเร็ว 70 WPM',
    description: 'ทำความเร็วระดับสูงตั้งแต่ 70 WPM ขึ้นไป',
    icon: '👑',
  },
  {
    id: 'bilingual',
    title: 'สองภาษาคล่องแคล่ว',
    description: 'ฝึกพิมพ์ครบทั้งภาษาไทยและภาษาอังกฤษ',
    icon: '🌏',
  },
  {
    id: 'streak_3',
    title: 'วินัยเหล็ก 3 วันติด',
    description: 'เข้าฝึกพิมพ์ต่อเนื่อง 3 วันติดต่อกัน',
    icon: '📅',
  },
  {
    id: 'weak_fixer',
    title: 'นักปราบจุดอ่อน',
    description: 'ผ่านโหมดซ่อมปุ่มพิมพ์ผิด (Smart Drill)',
    icon: '🎯',
  },
];

const GAMIFICATION_STORAGE_KEY = 'typemaster_gamification';

const DEFAULT_GAMIFICATION: GamificationState = {
  xp: 0,
  streak: 0,
  lastPracticeDate: null,
  totalCharsTyped: 0,
  totalSessions: 0,
  practicedLangs: [],
  unlockedBadges: [],
};

const RANK_TITLES = [
  'มือใหม่หัดเคาะ',
  'นักฝึกหัดแป้นเหย้า',
  'ผู้พิชิตแถวบน-ล่าง',
  'นักพิมพ์คล่องแคล่ว',
  'มือโปรไร้สายตา',
  'จอมยุทธ์แป้นพิมพ์',
  'ปรมาจารย์ความเร็ว',
];

export function getLessonStars(wpm: number, accuracy: number): number {
  if (accuracy >= 97 && wpm >= 40) return 3;
  if (accuracy >= 92 && wpm >= 25) return 2;
  return 1;
}

export function getLevelInfo(xp: number): {
  level: number;
  title: string;
  currentXp: number;
  nextLevelXp: number;
  progressPct: number;
} {
  const xpPerLevel = 150;
  const level = Math.floor(xp / xpPerLevel) + 1;
  const currentXp = xp % xpPerLevel;
  const titleIndex = Math.min(RANK_TITLES.length - 1, Math.floor((level - 1) / 2));
  return {
    level,
    title: RANK_TITLES[titleIndex],
    currentXp,
    nextLevelXp: xpPerLevel,
    progressPct: Math.min(100, Math.round((currentXp / xpPerLevel) * 100)),
  };
}

function getLocalDateKey(date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function getYesterdayKey(): string {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  return getLocalDateKey(d);
}

export function getLocalGamification(): GamificationState {
  try {
    const raw = localStorage.getItem(GAMIFICATION_STORAGE_KEY);
    if (!raw) return { ...DEFAULT_GAMIFICATION };
    const parsed = JSON.parse(raw);
    return {
      ...DEFAULT_GAMIFICATION,
      ...parsed,
      practicedLangs: Array.isArray(parsed.practicedLangs) ? parsed.practicedLangs : [],
      unlockedBadges: Array.isArray(parsed.unlockedBadges) ? parsed.unlockedBadges : [],
    };
  } catch {
    return { ...DEFAULT_GAMIFICATION };
  }
}

export function saveLocalGamification(state: GamificationState) {
  try {
    localStorage.setItem(GAMIFICATION_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // ignore
  }
}

export async function recordSessionGamification(
  uid: string | null,
  params: {
    lang: Language;
    wpm: number;
    accuracy: number;
    charsTyped: number;
    maxCombo: number;
    isSmartDrill?: boolean;
  }
): Promise<{
  state: GamificationState;
  xpGained: number;
  newlyUnlockedBadges: BadgeId[];
}> {
  const prev = getLocalGamification();
  const today = getLocalDateKey();
  const yesterday = getYesterdayKey();

  let newStreak = prev.streak;
  if (prev.lastPracticeDate === today) {
    newStreak = Math.max(1, prev.streak);
  } else if (prev.lastPracticeDate === yesterday) {
    newStreak = prev.streak + 1;
  } else {
    newStreak = 1;
  }

  const xpGained = Math.max(
    15,
    Math.round(params.charsTyped * 0.4 + params.wpm * 0.8 + (params.accuracy >= 95 ? 25 : 0))
  );

  const langs = prev.practicedLangs.includes(params.lang)
    ? prev.practicedLangs
    : [...prev.practicedLangs, params.lang];

  const badgeSet = new Set<BadgeId>(prev.unlockedBadges);
  const newlyUnlockedBadges: BadgeId[] = [];

  const checkAndUnlock = (id: BadgeId, condition: boolean) => {
    if (condition && !badgeSet.has(id)) {
      badgeSet.add(id);
      newlyUnlockedBadges.push(id);
    }
  };

  checkAndUnlock('first_step', true);
  checkAndUnlock('flawless', params.accuracy === 100 && params.charsTyped >= 10);
  checkAndUnlock('combo_30', params.maxCombo >= 30);
  checkAndUnlock('speed_40', params.wpm >= 40);
  checkAndUnlock('speed_70', params.wpm >= 70);
  checkAndUnlock('bilingual', langs.includes('th') && langs.includes('en'));
  checkAndUnlock('streak_3', newStreak >= 3);
  checkAndUnlock('weak_fixer', Boolean(params.isSmartDrill));

  const updated: GamificationState = {
    xp: prev.xp + xpGained,
    streak: newStreak,
    lastPracticeDate: today,
    totalCharsTyped: prev.totalCharsTyped + params.charsTyped,
    totalSessions: prev.totalSessions + 1,
    practicedLangs: langs,
    unlockedBadges: Array.from(badgeSet),
  };

  saveLocalGamification(updated);

  if (uid && db) {
    try {
      await setDoc(
        doc(db, 'users', uid),
        {
          gamification: updated,
          streak: updated.streak,
          lastPracticeDate: new Date(),
        },
        { merge: true }
      );
    } catch (e) {
      console.warn('Failed to sync gamification to Firestore:', e);
    }
  }

  return { state: updated, xpGained, newlyUnlockedBadges };
}

export async function fetchCloudGamification(uid: string | null): Promise<GamificationState> {
  const local = getLocalGamification();
  if (!uid || !db) return local;

  try {
    const snap = await getDoc(doc(db, 'users', uid));
    if (snap.exists() && snap.data().gamification) {
      const remote = snap.data().gamification as Partial<GamificationState>;
      const mergedLangs = Array.from(
        new Set<Language>([...local.practicedLangs, ...(remote.practicedLangs || [])])
      );
      const mergedBadges = Array.from(
        new Set<BadgeId>([...local.unlockedBadges, ...(remote.unlockedBadges || [])])
      );
      const merged: GamificationState = {
        xp: Math.max(local.xp, remote.xp || 0),
        streak: Math.max(local.streak, remote.streak || 0),
        lastPracticeDate:
          local.lastPracticeDate && remote.lastPracticeDate
            ? local.lastPracticeDate > remote.lastPracticeDate
              ? local.lastPracticeDate
              : remote.lastPracticeDate
            : local.lastPracticeDate || remote.lastPracticeDate || null,
        totalCharsTyped: Math.max(local.totalCharsTyped, remote.totalCharsTyped || 0),
        totalSessions: Math.max(local.totalSessions, remote.totalSessions || 0),
        practicedLangs: mergedLangs,
        unlockedBadges: mergedBadges,
      };
      saveLocalGamification(merged);
      return merged;
    }
  } catch (e) {
    console.warn('Failed to fetch cloud gamification:', e);
  }

  return local;
}
