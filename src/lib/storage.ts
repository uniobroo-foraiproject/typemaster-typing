import { doc, setDoc, collection, addDoc, getDocs, query, orderBy, limit, where } from 'firebase/firestore';
import { db } from './firebase';
import type { Language, ProgressRecord, TestResult, LeaderboardEntry } from '../types';

const PROGRESS_STORAGE_KEY = 'typemaster_local_progress';
const TESTS_STORAGE_KEY = 'typemaster_local_tests';

export function getLocalProgress(): ProgressRecord[] {
  try {
    const raw = localStorage.getItem(PROGRESS_STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function saveLocalProgress(record: ProgressRecord) {
  try {
    const list = getLocalProgress();
    const idx = list.findIndex((item) => item.lessonId === record.lessonId);
    if (idx >= 0) {
      const existing = list[idx];
      list[idx] = {
        ...existing,
        bestWpm: Math.max(existing.bestWpm, record.bestWpm),
        bestAccuracy: Math.max(existing.bestAccuracy, record.bestAccuracy),
        attempts: existing.attempts + 1,
        completedAt: new Date(),
      };
    } else {
      list.push(record);
    }
    localStorage.setItem(PROGRESS_STORAGE_KEY, JSON.stringify(list));
  } catch {
    // ignore
  }
}

export async function saveProgress(
  uid: string | null,
  record: ProgressRecord
) {
  saveLocalProgress(record);

  if (uid && db) {
    try {
      const ref = doc(db, 'users', uid, 'progress', record.lessonId);
      await setDoc(ref, {
        ...record,
        completedAt: new Date(),
      }, { merge: true });
    } catch (e) {
      console.warn('Failed to sync progress to Firestore:', e);
    }
  }
}

export function getLocalTests(): TestResult[] {
  try {
    const raw = localStorage.getItem(TESTS_STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function saveLocalTest(result: TestResult) {
  try {
    const list = getLocalTests();
    list.unshift(result);
    // keep latest 100
    if (list.length > 100) list.length = 100;
    localStorage.setItem(TESTS_STORAGE_KEY, JSON.stringify(list));
  } catch {
    // ignore
  }
}

export async function saveTest(
  uid: string | null,
  displayName: string | null,
  result: TestResult
) {
  saveLocalTest(result);

  if (uid && db) {
    try {
      // 1. Add to user test results
      await addDoc(collection(db, 'users', uid, 'testResults'), {
        ...result,
        createdAt: new Date(),
      });

      // 2. Update leaderboard if this is a high score
      await setDoc(doc(db, 'leaderboards', `${result.lang}_${uid}`), {
        uid,
        displayName: displayName || 'ผู้ใช้นิรนาม',
        wpm: result.wpm,
        accuracy: result.accuracy,
        lang: result.lang,
        createdAt: new Date(),
      }, { merge: true });
    } catch (e) {
      console.warn('Failed to sync test to Firestore:', e);
    }
  }
}

// Default benchmark leaderboard data to display when offline or starting out
export const mockLeaderboard: LeaderboardEntry[] = [
  { uid: 'mock-1', displayName: 'SpeedySomchai', wpm: 92, accuracy: 98, lang: 'th', createdAt: new Date() },
  { uid: 'mock-2', displayName: 'KeyboardNinja', wpm: 85, accuracy: 96, lang: 'th', createdAt: new Date() },
  { uid: 'mock-3', displayName: 'TypingPro_TH', wpm: 78, accuracy: 97, lang: 'th', createdAt: new Date() },
  { uid: 'mock-4', displayName: 'Somying_Fast', wpm: 68, accuracy: 95, lang: 'th', createdAt: new Date() },
  { uid: 'mock-5', displayName: 'NoobToPro', wpm: 55, accuracy: 92, lang: 'th', createdAt: new Date() },

  { uid: 'mock-6', displayName: 'ApexTyper', wpm: 118, accuracy: 99, lang: 'en', createdAt: new Date() },
  { uid: 'mock-7', displayName: 'SwiftFingers', wpm: 104, accuracy: 98, lang: 'en', createdAt: new Date() },
  { uid: 'mock-8', displayName: 'CyberKeys', wpm: 88, accuracy: 95, lang: 'en', createdAt: new Date() },
  { uid: 'mock-9', displayName: 'DailyRunner', wpm: 74, accuracy: 94, lang: 'en', createdAt: new Date() },
  { uid: 'mock-10', displayName: 'DevSpeed', wpm: 65, accuracy: 93, lang: 'en', createdAt: new Date() },
];

export async function fetchLeaderboard(lang: Language): Promise<LeaderboardEntry[]> {
  const localTests = getLocalTests().filter((t) => t.lang === lang);
  const bestLocal = localTests.length > 0
    ? localTests.reduce((max, cur) => (cur.wpm > max.wpm ? cur : max), localTests[0])
    : null;

  if (!db) {
    const list = mockLeaderboard.filter((item) => item.lang === lang);
    if (bestLocal) {
      list.push({
        uid: 'local-user',
        displayName: 'คุณ (สถิติท้องถิ่น)',
        wpm: bestLocal.wpm,
        accuracy: bestLocal.accuracy,
        lang,
        createdAt: new Date(bestLocal.createdAt),
      });
      list.sort((a, b) => b.wpm - a.wpm);
    }
    return list;
  }

  try {
    const q = query(
      collection(db, 'leaderboards'),
      where('lang', '==', lang),
      orderBy('wpm', 'desc'),
      limit(20)
    );
    const snap = await getDocs(q);
    const results: LeaderboardEntry[] = [];
    snap.forEach((d) => {
      const data = d.data();
      results.push({
        uid: data.uid,
        displayName: data.displayName,
        wpm: data.wpm,
        accuracy: data.accuracy,
        lang: data.lang,
        createdAt: data.createdAt?.toDate ? data.createdAt.toDate() : new Date(),
      });
    });

    if (results.length === 0) {
      return mockLeaderboard.filter((m) => m.lang === lang);
    }
    return results;
  } catch {
    return mockLeaderboard.filter((m) => m.lang === lang);
  }
}
