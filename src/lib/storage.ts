import {
  doc,
  getDoc,
  setDoc,
  collection,
  addDoc,
  getDocs,
  query,
  orderBy,
  limit,
  where,
} from 'firebase/firestore';
import { db } from './firebase';
import { getLessonStars } from './gamification';
import type { Language, ProgressRecord, TestResult, LeaderboardEntry } from '../types';

const PROGRESS_STORAGE_KEY = 'typemaster_local_progress';
const TESTS_STORAGE_KEY = 'typemaster_local_tests';
const PRACTICE_ERRORS_PREFIX = 'typemaster_practice_errors_';

export function getLocalProgress(): ProgressRecord[] {
  try {
    const raw = localStorage.getItem(PROGRESS_STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function saveLocalProgress(record: ProgressRecord): ProgressRecord {
  const stars = getLessonStars(record.bestWpm, record.bestAccuracy);
  let mergedRecord: ProgressRecord = { ...record, stars };

  try {
    const list = getLocalProgress();
    const idx = list.findIndex((item) => item.lessonId === record.lessonId);
    if (idx >= 0) {
      const existing = list[idx];
      const bestWpm = Math.max(existing.bestWpm, record.bestWpm);
      const bestAccuracy = Math.max(existing.bestAccuracy, record.bestAccuracy);
      const bestStars = Math.max(existing.stars || 1, stars);
      mergedRecord = {
        ...existing,
        bestWpm,
        bestAccuracy,
        stars: bestStars,
        attempts: (existing.attempts || 0) + 1,
        completedAt: new Date(),
      };
      list[idx] = mergedRecord;
    } else {
      list.push(mergedRecord);
    }
    localStorage.setItem(PROGRESS_STORAGE_KEY, JSON.stringify(list));
  } catch {
    // ignore
  }

  return mergedRecord;
}

export async function saveProgress(
  uid: string | null,
  record: ProgressRecord
) {
  const merged = saveLocalProgress(record);

  if (uid && db) {
    try {
      const ref = doc(db, 'users', uid, 'progress', record.lessonId);
      const existingSnap = await getDoc(ref);
      let payload = {
        ...merged,
        completedAt: new Date(),
      };
      if (existingSnap.exists()) {
        const remote = existingSnap.data();
        const bestWpm = Math.max(remote.bestWpm || 0, merged.bestWpm);
        const bestAccuracy = Math.max(remote.bestAccuracy || 0, merged.bestAccuracy);
        const stars = Math.max(remote.stars || 1, merged.stars || 1);
        payload = {
          ...merged,
          bestWpm,
          bestAccuracy,
          stars,
          attempts: Math.max((remote.attempts || 0) + 1, merged.attempts),
          completedAt: new Date(),
        };
      }
      await setDoc(ref, payload, { merge: true });
    } catch (e) {
      console.warn('Failed to sync progress to Firestore:', e);
    }
  }
}

export async function fetchUserProgress(uid: string | null): Promise<ProgressRecord[]> {
  const local = getLocalProgress();
  if (!uid || !db) return local;

  try {
    const snap = await getDocs(collection(db, 'users', uid, 'progress'));
    const map = new Map<string, ProgressRecord>();
    local.forEach((item) => map.set(item.lessonId, item));

    snap.forEach((d) => {
      const data = d.data();
      const lessonId = data.lessonId || d.id;
      const existing = map.get(lessonId);
      const bestWpm = Math.max(existing?.bestWpm || 0, data.bestWpm || 0);
      const bestAccuracy = Math.max(existing?.bestAccuracy || 0, data.bestAccuracy || 0);
      const stars = Math.max(
        existing?.stars || 1,
        data.stars || getLessonStars(bestWpm, bestAccuracy)
      );
      map.set(lessonId, {
        lessonId,
        lang: (data.lang as Language) || existing?.lang || 'th',
        level: data.level || existing?.level || 1,
        bestWpm,
        bestAccuracy,
        stars,
        attempts: Math.max(existing?.attempts || 1, data.attempts || 1),
        completedAt: data.completedAt?.toDate ? data.completedAt.toDate() : new Date(),
      });
    });

    const merged = Array.from(map.values());
    localStorage.setItem(PROGRESS_STORAGE_KEY, JSON.stringify(merged));
    return merged;
  } catch (e) {
    console.warn('Failed to fetch cloud progress:', e);
    return local;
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

      // 2. Update leaderboard ONLY if this beats or equals-with-better-accuracy the previous best
      const lbRef = doc(db, 'leaderboards', `${result.lang}_${uid}`);
      const lbSnap = await getDoc(lbRef);
      const prevWpm = lbSnap.exists() ? (lbSnap.data().wpm || 0) : -1;
      const prevAcc = lbSnap.exists() ? (lbSnap.data().accuracy || 0) : -1;

      if (
        !lbSnap.exists() ||
        result.wpm > prevWpm ||
        (result.wpm === prevWpm && result.accuracy > prevAcc)
      ) {
        await setDoc(
          lbRef,
          {
            uid,
            displayName: displayName || 'ผู้ใช้นิรนาม',
            wpm: result.wpm,
            accuracy: result.accuracy,
            lang: result.lang,
            createdAt: new Date(),
          },
          { merge: true }
        );
      }
    } catch (e) {
      console.warn('Failed to sync test to Firestore:', e);
    }
  }
}

export async function fetchUserTests(uid: string | null): Promise<TestResult[]> {
  const local = getLocalTests();
  if (!uid || !db) return local;

  try {
    const q = query(
      collection(db, 'users', uid, 'testResults'),
      orderBy('createdAt', 'desc'),
      limit(50)
    );
    const snap = await getDocs(q);
    const remoteList: TestResult[] = [];
    snap.forEach((d) => {
      const data = d.data();
      remoteList.push({
        id: d.id,
        lang: (data.lang as Language) || 'th',
        duration: data.duration || 60,
        wpm: data.wpm || 0,
        rawWpm: data.rawWpm,
        accuracy: data.accuracy || 100,
        consistency: data.consistency,
        maxCombo: data.maxCombo,
        wpmHistory: data.wpmHistory,
        mode: data.mode,
        errorMap: data.errorMap || {},
        createdAt: data.createdAt?.toDate ? data.createdAt.toDate() : new Date(),
      });
    });

    if (remoteList.length === 0) return local;

    // Merge remote & local deduplicating by timestamp window + wpm
    const merged = [...remoteList];
    for (const item of local) {
      const t = new Date(item.createdAt).getTime();
      const dup = merged.some(
        (m) => Math.abs(new Date(m.createdAt).getTime() - t) < 3000 && m.wpm === item.wpm && m.lang === item.lang
      );
      if (!dup) merged.push(item);
    }
    merged.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    if (merged.length > 100) merged.length = 100;
    localStorage.setItem(TESTS_STORAGE_KEY, JSON.stringify(merged));
    return merged;
  } catch (e) {
    console.warn('Failed to fetch cloud test results:', e);
    return local;
  }
}

export function recordPracticeErrors(lang: Language, errorMap: Record<string, number>) {
  if (!errorMap || Object.keys(errorMap).length === 0) return;
  try {
    const key = `${PRACTICE_ERRORS_PREFIX}${lang}`;
    const raw = localStorage.getItem(key);
    const existing: Record<string, number> = raw ? JSON.parse(raw) : {};
    for (const [char, count] of Object.entries(errorMap)) {
      existing[char] = (existing[char] || 0) + count;
    }
    localStorage.setItem(key, JSON.stringify(existing));
  } catch {
    // ignore
  }
}

export function getPracticeErrors(lang: Language): Record<string, number> {
  try {
    const raw = localStorage.getItem(`${PRACTICE_ERRORS_PREFIX}${lang}`);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

export function getAggregatedWeakKeys(lang: Language, limitCount = 10): Array<[string, number]> {
  const combined: Record<string, number> = { ...getPracticeErrors(lang) };
  const tests = getLocalTests().filter((t) => t.lang === lang);
  for (const t of tests) {
    if (t.errorMap) {
      for (const [char, count] of Object.entries(t.errorMap)) {
        combined[char] = (combined[char] || 0) + count;
      }
    }
  }
  return Object.entries(combined)
    .sort((a, b) => b[1] - a[1])
    .slice(0, limitCount);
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
