import { doc, getDoc, setDoc, updateDoc } from 'firebase/firestore';
import { db } from './firebase';
import type { UserSettings } from '../types';

export interface UserAccountSession {
  uid: string;
  username: string;
  displayName: string;
  email?: string | null;
  isGoogle?: boolean;
}

export const SECURITY_QUESTIONS = [
  'ชื่อสัตว์เลี้ยงตัวแรกของคุณคืออะไร?',
  'ชื่อโรงเรียนประถมศึกษาที่คุณเคยเรียน?',
  'จังหวัดหรือสถานที่ที่คุณเกิดคือที่ไหน?',
  'อาหารจานโปรดในวัยเด็กของคุณคืออะไร?',
  'ชื่อเล่นของเพื่อนสนิทคนแรกของคุณ?',
  'ชื่อหนังสือหรือการ์ตูนที่คุณชอบที่สุด?',
] as const;

const LOCAL_ACCOUNTS_KEY = 'typemaster_registered_accounts';
const SESSION_STORAGE_KEY = 'typemaster_active_session';
const SALT = '_typemaster_secure_salt_2026_';

// SHA-256 Hashing with Web Crypto API
export async function hashString(value: string): Promise<string> {
  const encoder = new TextEncoder();
  const data = encoder.encode(value.trim() + SALT);
  const hashBuffer = await crypto.subtle.digest('SHA-256', data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map((b) => b.toString(16).padStart(2, '0')).join('');
}

// Local storage accounts backup
interface StoredAccount {
  uid: string;
  username: string;
  displayName: string;
  passwordHash: string;
  securityQuestion: string;
  securityAnswerHash: string;
  createdAt: string;
}

function getLocalAccounts(): Record<string, StoredAccount> {
  try {
    const raw = localStorage.getItem(LOCAL_ACCOUNTS_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

function saveLocalAccount(account: StoredAccount) {
  try {
    const all = getLocalAccounts();
    all[account.username.toLowerCase()] = account;
    localStorage.setItem(LOCAL_ACCOUNTS_KEY, JSON.stringify(all));
  } catch (e) {
    console.warn('Could not save local account:', e);
  }
}

// Session persistence
export function getSavedSession(): UserAccountSession | null {
  try {
    const raw = localStorage.getItem(SESSION_STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function saveSession(session: UserAccountSession | null) {
  try {
    if (session) {
      localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(session));
    } else {
      localStorage.removeItem(SESSION_STORAGE_KEY);
    }
  } catch (e) {
    console.warn('Could not save session:', e);
  }
}

// Validate username format: 3-20 characters, letters, digits, underscore
export function validateUsernameFormat(username: string): { valid: boolean; message?: string } {
  const trimmed = username.trim();
  if (trimmed.length < 3) {
    return { valid: false, message: 'ชื่อผู้ใช้ต้องมีอย่างน้อย 3 ตัวอักษร' };
  }
  if (trimmed.length > 20) {
    return { valid: false, message: 'ชื่อผู้ใช้ต้องไม่เกิน 20 ตัวอักษร' };
  }
  const regex = /^[a-zA-Z0-9_]+$/;
  if (!regex.test(trimmed)) {
    return { valid: false, message: 'ชื่อผู้ใช้ต้องเป็นตัวอักษรภาษาอังกฤษ ตัวเลข หรือ _ เท่านั้น' };
  }
  return { valid: true };
}

// Check if username is already taken
export async function checkUsernameAvailability(
  username: string
): Promise<{ available: boolean; message?: string }> {
  const formatCheck = validateUsernameFormat(username);
  if (!formatCheck.valid) {
    return { available: false, message: formatCheck.message };
  }

  const cleanKey = username.trim().toLowerCase();

  // 1. Check Firestore if connected
  if (db) {
    try {
      const snap = await getDoc(doc(db, 'usernames', cleanKey));
      if (snap.exists()) {
        return { available: false, message: 'ชื่อผู้ใช้นี้ถูกใช้งานแล้ว กรุณาเลือกชื่ออื่น' };
      }
    } catch (e) {
      console.warn('Firestore username check warning, checking local storage:', e);
    }
  }

  // 2. Check local accounts
  const localAccounts = getLocalAccounts();
  if (localAccounts[cleanKey]) {
    return { available: false, message: 'ชื่อผู้ใช้นี้ถูกใช้งานแล้ว กรุณาเลือกชื่ออื่น' };
  }

  return { available: true };
}

// Register a new user with Username and Password (no email required)
export async function registerWithUsername(params: {
  username: string;
  displayName?: string;
  password: string;
  securityQuestion: string;
  securityAnswer: string;
  defaultSettings: UserSettings;
}): Promise<UserAccountSession> {
  const { username, password, securityQuestion, securityAnswer, defaultSettings } = params;

  // Validate format
  const formatCheck = validateUsernameFormat(username);
  if (!formatCheck.valid) {
    throw new Error(formatCheck.message);
  }

  if (password.length < 6) {
    throw new Error('รหัสผ่านต้องมีอย่างน้อย 6 ตัวอักษร');
  }

  if (!securityQuestion || !securityAnswer.trim()) {
    throw new Error('กรุณาเลือกคำถามและระบุคำตอบเพื่อความปลอดภัยสำหรับกู้คืนรหัสผ่าน');
  }

  // Check unique username
  const avail = await checkUsernameAvailability(username);
  if (!avail.available) {
    throw new Error(avail.message || 'ชื่อผู้ใช้นี้ถูกใช้งานแล้ว');
  }

  const cleanUsername = username.trim();
  const cleanKey = cleanUsername.toLowerCase();
  const displayName = params.displayName?.trim() || cleanUsername;

  const passwordHash = await hashString(password);
  const securityAnswerHash = await hashString(securityAnswer.trim().toLowerCase());

  const uid = 'usr_' + Date.now().toString(36) + '_' + Math.random().toString(36).substring(2, 8);

  const accountData: StoredAccount = {
    uid,
    username: cleanUsername,
    displayName,
    passwordHash,
    securityQuestion,
    securityAnswerHash,
    createdAt: new Date().toISOString(),
  };

  // 1. Save to local storage
  saveLocalAccount(accountData);

  // 2. Save to Firestore if available
  if (db) {
    try {
      await setDoc(doc(db, 'usernames', cleanKey), {
        uid,
        username: cleanUsername,
        displayName,
        passwordHash,
        securityQuestion,
        securityAnswerHash,
        createdAt: new Date(),
      });

      await setDoc(doc(db, 'users', uid), {
        uid,
        username: cleanUsername,
        displayName,
        createdAt: new Date(),
        streak: 0,
        lastPracticeDate: null,
        settings: defaultSettings,
      });
    } catch (e) {
      console.warn('Saved locally, Firestore sync warning:', e);
    }
  }

  const session: UserAccountSession = {
    uid,
    username: cleanUsername,
    displayName,
    isGoogle: false,
  };

  saveSession(session);
  return session;
}

// Log in with Username and Password
export async function loginWithUsername(
  username: string,
  password: string
): Promise<UserAccountSession> {
  const cleanKey = username.trim().toLowerCase();
  if (!cleanKey) {
    throw new Error('กรุณากรอกชื่อผู้ใช้');
  }
  if (!password) {
    throw new Error('กรุณากรอกรหัสผ่าน');
  }

  let account: StoredAccount | null = null;

  // 1. Try Firestore first
  if (db) {
    try {
      const snap = await getDoc(doc(db, 'usernames', cleanKey));
      if (snap.exists()) {
        const d = snap.data();
        account = {
          uid: d.uid,
          username: d.username,
          displayName: d.displayName || d.username,
          passwordHash: d.passwordHash,
          securityQuestion: d.securityQuestion,
          securityAnswerHash: d.securityAnswerHash,
          createdAt: d.createdAt?.toString() || new Date().toISOString(),
        };
      }
    } catch (e) {
      console.warn('Firestore fetch failed, checking local:', e);
    }
  }

  // 2. Fallback to local accounts
  if (!account) {
    const local = getLocalAccounts();
    if (local[cleanKey]) {
      account = local[cleanKey];
    }
  }

  if (!account) {
    throw new Error('ไม่พบชื่อผู้ใช้งานนี้ในระบบ กรุณาตรวจสอบอีกครั้ง หรือสมัครสมาชิกใหม่');
  }

  // Verify password hash
  const inputHash = await hashString(password);
  if (inputHash !== account.passwordHash) {
    throw new Error('รหัสผ่านไม่ถูกต้อง กรุณาลองใหม่อีกครั้ง');
  }

  const session: UserAccountSession = {
    uid: account.uid,
    username: account.username,
    displayName: account.displayName || account.username,
    isGoogle: false,
  };

  saveSession(session);
  return session;
}

// Look up user's security question by username
export async function getSecurityQuestionForUsername(
  username: string
): Promise<{ username: string; question: string }> {
  const cleanKey = username.trim().toLowerCase();
  if (!cleanKey) {
    throw new Error('กรุณากรอกชื่อผู้ใช้');
  }

  let question: string | null = null;
  let actualUsername = username.trim();

  // Check Firestore
  if (db) {
    try {
      const snap = await getDoc(doc(db, 'usernames', cleanKey));
      if (snap.exists()) {
        const d = snap.data();
        question = d.securityQuestion || null;
        actualUsername = d.username || actualUsername;
      }
    } catch (e) {
      console.warn('Firestore query failed:', e);
    }
  }

  // Check local fallback
  if (!question) {
    const local = getLocalAccounts();
    if (local[cleanKey]) {
      question = local[cleanKey].securityQuestion;
      actualUsername = local[cleanKey].username;
    }
  }

  if (!question) {
    throw new Error('ไม่พบชื่อผู้ใช้นี้ในระบบ หรือไม่ได้ตั้งคำถามความปลอดภัยไว้');
  }

  return { username: actualUsername, question };
}

// Reset password with verified security answer
export async function resetPasswordWithSecurityAnswer(params: {
  username: string;
  securityAnswer: string;
  newPassword: string;
}): Promise<void> {
  const { username, securityAnswer, newPassword } = params;
  const cleanKey = username.trim().toLowerCase();

  if (newPassword.length < 6) {
    throw new Error('รหัสผ่านใหม่ต้องมีอย่างน้อย 6 ตัวอักษร');
  }

  let storedAnswerHash: string | null = null;

  // 1. Get stored answer hash from Firestore or Local
  if (db) {
    try {
      const snap = await getDoc(doc(db, 'usernames', cleanKey));
      if (snap.exists()) {
        storedAnswerHash = snap.data().securityAnswerHash;
      }
    } catch (e) {
      console.warn('Firestore check error:', e);
    }
  }

  if (!storedAnswerHash) {
    const local = getLocalAccounts();
    if (local[cleanKey]) {
      storedAnswerHash = local[cleanKey].securityAnswerHash;
    }
  }

  if (!storedAnswerHash) {
    throw new Error('ไม่พบข้อมูลบัญชีผู้ใช้');
  }

  // Compare answer hash
  const inputAnswerHash = await hashString(securityAnswer.trim().toLowerCase());
  if (inputAnswerHash !== storedAnswerHash) {
    throw new Error('คำตอบเพื่อความปลอดภัยไม่ถูกต้อง กรุณาตรวจสอบและลองใหม่');
  }

  // Hash new password
  const newPasswordHash = await hashString(newPassword);

  // Update in Firestore
  if (db) {
    try {
      await updateDoc(doc(db, 'usernames', cleanKey), {
        passwordHash: newPasswordHash,
        updatedAt: new Date(),
      });
    } catch (e) {
      console.warn('Could not update in Firestore:', e);
    }
  }

  // Update in Local Storage
  const local = getLocalAccounts();
  if (local[cleanKey]) {
    local[cleanKey].passwordHash = newPasswordHash;
    localStorage.setItem(LOCAL_ACCOUNTS_KEY, JSON.stringify(local));
  }
}
