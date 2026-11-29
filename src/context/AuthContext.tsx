import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import {
  GoogleAuthProvider,
  signInWithPopup,
  signOut as firebaseSignOut,
  onAuthStateChanged,
} from 'firebase/auth';
import { doc, setDoc, getDoc } from 'firebase/firestore';
import { auth, db, isFirebaseConfigured } from '../lib/firebase';
import {
  type UserAccountSession,
  getSavedSession,
  saveSession,
  loginWithUsername as authServiceLogin,
  registerWithUsername as authServiceRegister,
} from '../lib/authService';
import type { ThemeId, UserSettings } from '../types';

interface RegisterParams {
  username: string;
  password: string;
  displayName?: string;
  securityQuestion: string;
  securityAnswer: string;
}

interface AuthContextType {
  currentUser: UserAccountSession | null;
  isGuest: boolean;
  loading: boolean;
  settings: UserSettings;
  isFirebaseConfigured: boolean;
  login: (username: string, password: string) => Promise<void>;
  register: (params: RegisterParams) => Promise<void>;
  loginWithGoogle: () => Promise<void>;
  logout: () => Promise<void>;
  enterGuestMode: () => void;
  updateSettings: (settings: Partial<UserSettings>) => void;
}

const defaultSettings: UserSettings = {
  theme: 'ivory',
  soundEnabled: true,
  soundProfile: 'tactile',
  strictMode: false,
  virtualMapping: false,
  showKeyboard: true,
  ghostWpm: 0,
};

function normalizeSettings(raw: Partial<UserSettings> & { theme?: string }): UserSettings {
  let theme: ThemeId = 'ivory';
  if (raw.theme === 'matcha' || raw.theme === 'sakura' || raw.theme === 'mocha' || raw.theme === 'ivory') {
    theme = raw.theme;
  } else if (raw.theme === 'dark') {
    theme = 'mocha';
  }
  return {
    ...defaultSettings,
    ...raw,
    theme,
  };
}

const AuthContext = createContext<AuthContextType | null>(null);

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [currentUser, setCurrentUser] = useState<UserAccountSession | null>(() => getSavedSession());
  const [isGuest, setIsGuest] = useState<boolean>(() => !getSavedSession());
  const [loading, setLoading] = useState(false);
  const [settings, setSettings] = useState<UserSettings>(() => {
    try {
      const saved = localStorage.getItem('typemaster_settings');
      return saved ? normalizeSettings(JSON.parse(saved)) : defaultSettings;
    } catch {
      return defaultSettings;
    }
  });

  // Apply theme attribute to document root
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', settings.theme || 'ivory');
  }, [settings.theme]);

  // Load user settings if logged in
  useEffect(() => {
    async function loadSettings() {
      if (currentUser?.uid && db) {
        try {
          const snap = await getDoc(doc(db, 'users', currentUser.uid));
          if (snap.exists() && snap.data().settings) {
            setSettings(normalizeSettings(snap.data().settings));
          }
        } catch (e) {
          console.warn('Could not load remote user settings:', e);
        }
      }
    }
    loadSettings();
  }, [currentUser?.uid]);

  // Sync Google auth state if user previously logged in via Google
  useEffect(() => {
    if (!auth) return;

    const unsub = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        const session: UserAccountSession = {
          uid: firebaseUser.uid,
          username: firebaseUser.displayName?.replace(/\s+/g, '_').toLowerCase() || 'user',
          displayName: firebaseUser.displayName || 'Google User',
          email: firebaseUser.email,
          isGoogle: true,
        };
        setCurrentUser(session);
        setIsGuest(false);
        saveSession(session);
      }
    });

    return unsub;
  }, []);

  const login = async (username: string, password: string) => {
    setLoading(true);
    try {
      const session = await authServiceLogin(username, password);
      setCurrentUser(session);
      setIsGuest(false);
    } finally {
      setLoading(false);
    }
  };

  const register = async (params: RegisterParams) => {
    setLoading(true);
    try {
      const session = await authServiceRegister({
        ...params,
        defaultSettings: settings,
      });
      setCurrentUser(session);
      setIsGuest(false);
    } finally {
      setLoading(false);
    }
  };

  const loginWithGoogle = async () => {
    if (!auth) {
      throw new Error('Firebase Authentication ยังไม่ได้ตั้งค่า');
    }
    setLoading(true);
    try {
      const provider = new GoogleAuthProvider();
      const cred = await signInWithPopup(auth, provider);
      const session: UserAccountSession = {
        uid: cred.user.uid,
        username: cred.user.displayName?.replace(/\s+/g, '_').toLowerCase() || 'google_user',
        displayName: cred.user.displayName || 'Google User',
        email: cred.user.email,
        isGoogle: true,
      };

      if (db) {
        const snap = await getDoc(doc(db, 'users', cred.user.uid));
        if (!snap.exists()) {
          await setDoc(doc(db, 'users', cred.user.uid), {
            uid: cred.user.uid,
            username: session.username,
            displayName: session.displayName,
            email: cred.user.email || '',
            createdAt: new Date(),
            streak: 0,
            lastPracticeDate: null,
            settings: defaultSettings,
            isGoogle: true,
          });
        }
      }

      setCurrentUser(session);
      setIsGuest(false);
      saveSession(session);
    } finally {
      setLoading(false);
    }
  };

  const logout = async () => {
    if (auth && currentUser?.isGoogle) {
      try {
        await firebaseSignOut(auth);
      } catch (e) {
        console.warn('Firebase signout warning:', e);
      }
    }
    setCurrentUser(null);
    setIsGuest(true);
    saveSession(null);
  };

  const enterGuestMode = () => {
    setCurrentUser(null);
    setIsGuest(true);
    saveSession(null);
  };

  const updateSettings = (newSettings: Partial<UserSettings>) => {
    setSettings((prev) => {
      const updated = normalizeSettings({ ...prev, ...newSettings });
      try {
        localStorage.setItem('typemaster_settings', JSON.stringify(updated));
      } catch {
        // ignore
      }
      if (currentUser?.uid && db) {
        setDoc(doc(db, 'users', currentUser.uid), { settings: updated }, { merge: true }).catch((e) =>
          console.warn('Failed to update remote settings:', e)
        );
      }
      return updated;
    });
  };

  return (
    <AuthContext.Provider
      value={{
        currentUser,
        isGuest,
        loading,
        settings,
        isFirebaseConfigured,
        login,
        register,
        loginWithGoogle,
        logout,
        enterGuestMode,
        updateSettings,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
