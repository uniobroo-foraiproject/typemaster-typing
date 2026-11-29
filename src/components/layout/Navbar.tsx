import { useState, useRef, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { getLocalGamification, getLevelInfo } from '../../lib/gamification';
import { soundManager } from '../../lib/sound';
import type { ThemeId, SoundProfile } from '../../types';
import {
  Volume2,
  VolumeX,
  LogOut,
  User,
  BarChart3,
  Trophy,
  Palette,
  Flame,
  Check,
} from 'lucide-react';

const THEMES: Array<{ id: ThemeId; name: string; swatch: string }> = [
  { id: 'ivory', name: 'Warm Ivory (อบอุ่น)', swatch: '#f7f4ee' },
  { id: 'matcha', name: 'Matcha Cream (มัทฉะ)', swatch: '#e5f0e2' },
  { id: 'sakura', name: 'Sakura Latte (ซากุระ)', swatch: '#fae4eb' },
  { id: 'mocha', name: 'Midnight Mocha (โหมดมืด)', swatch: '#24201c' },
];

const SOUND_PROFILES: Array<{ id: SoundProfile; name: string }> = [
  { id: 'tactile', name: 'Tactile Brown' },
  { id: 'clicky', name: 'Clicky Blue' },
  { id: 'thocky', name: 'Thocky Cream' },
  { id: 'typewriter', name: 'Typewriter Classic' },
];

export default function Navbar() {
  const { currentUser, isGuest, logout, settings, updateSettings } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [showPrefs, setShowPrefs] = useState(false);
  const popoverRef = useRef<HTMLDivElement>(null);

  const gamification = getLocalGamification();
  const levelInfo = getLevelInfo(gamification.xp);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (popoverRef.current && !popoverRef.current.contains(e.target as Node)) {
        setShowPrefs(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const isActive = (path: string) => location.pathname === path;

  return (
    <nav className="bg-[#faf7f2]/90 border-b border-[#e7e1d4] backdrop-blur-md sticky top-0 z-40 px-4 py-3 shadow-[0_2px_8px_rgba(60,40,20,0.03)]">
      <div className="max-w-6xl mx-auto flex items-center justify-between gap-2">
        <Link to="/" className="flex items-center gap-2.5 group shrink-0">
          <img
            src="/mascot.png"
            alt="TypeMaster Mascot"
            className="w-9 h-9 object-contain drop-shadow group-hover:rotate-6 group-hover:scale-110 transition-transform duration-200"
          />
          <span className="text-xl sm:text-2xl font-black tracking-tight bg-gradient-to-r from-indigo-700 via-purple-700 to-pink-600 bg-clip-text text-transparent">
            TypeMaster
          </span>
        </Link>

        <div className="flex items-center gap-1.5 sm:gap-2.5">
          {/* Streak & Level Pill */}
          {gamification.totalSessions > 0 && (
            <Link
              to="/progress"
              className="hidden md:flex items-center gap-1.5 bg-amber-100/80 hover:bg-amber-200/80 text-amber-950 border border-amber-300/80 px-2.5 py-1 rounded-xl text-xs font-bold transition shadow-xs"
              title={`ระดับ ${levelInfo.level}: ${levelInfo.title} (${gamification.xp} XP)`}
            >
              <Flame size={14} className="text-orange-600" />
              <span>{gamification.streak}d</span>
              <span className="text-amber-700">•</span>
              <span>Lv.{levelInfo.level}</span>
            </Link>
          )}

          <Link
            to="/progress"
            className={`px-2.5 sm:px-3 py-1.5 rounded-xl text-sm font-semibold transition flex items-center gap-1.5 ${
              isActive('/progress')
                ? 'bg-amber-100/70 text-amber-900 border border-amber-300/80 shadow-sm'
                : 'text-stone-600 hover:text-amber-900 hover:bg-stone-200/50'
            }`}
          >
            <BarChart3 size={17} />
            <span className="hidden sm:inline">ความคืบหน้า</span>
          </Link>

          <Link
            to="/leaderboard"
            className={`px-2.5 sm:px-3 py-1.5 rounded-xl text-sm font-semibold transition flex items-center gap-1.5 ${
              isActive('/leaderboard')
                ? 'bg-amber-100/70 text-amber-900 border border-amber-300/80 shadow-sm'
                : 'text-stone-600 hover:text-amber-900 hover:bg-stone-200/50'
            }`}
          >
            <Trophy size={17} />
            <span className="hidden sm:inline">อันดับ</span>
          </Link>

          {/* Theme & Sound Settings Popover */}
          <div className="relative" ref={popoverRef}>
            <button
              onClick={() => setShowPrefs((prev) => !prev)}
              className={`p-2 rounded-xl text-sm transition flex items-center gap-1.5 border shadow-sm ${
                showPrefs
                  ? 'bg-amber-100 text-amber-900 border-amber-300'
                  : 'bg-[#fffdfa] hover:bg-stone-100 text-stone-700 border-[#e5decfa0]'
              }`}
              title="เลือกธีมสีและเสียงสวิตช์"
            >
              <Palette size={18} />
            </button>

            {showPrefs && (
              <div className="absolute right-0 mt-2 w-72 bg-[#fffefa] border border-[#ded5c4] rounded-2xl shadow-xl p-4 z-50 space-y-4">
                <div>
                  <span className="text-xs font-bold text-stone-500 uppercase tracking-wider block mb-2">
                    ธีมสี (Theme)
                  </span>
                  <div className="grid grid-cols-1 gap-1.5">
                    {THEMES.map((t) => {
                      const active = (settings.theme || 'ivory') === t.id;
                      return (
                        <button
                          key={t.id}
                          onClick={() => updateSettings({ theme: t.id })}
                          className={`flex items-center justify-between px-3 py-2 rounded-xl text-xs font-bold border transition ${
                            active
                              ? 'bg-amber-100/80 text-amber-950 border-amber-400'
                              : 'bg-[#f8f6f0] text-stone-700 border-[#e2dbce] hover:border-amber-300'
                          }`}
                        >
                          <span className="flex items-center gap-2">
                            <span
                              className="w-4 h-4 rounded-full border border-stone-300 shadow-xs"
                              style={{ backgroundColor: t.swatch }}
                            />
                            {t.name}
                          </span>
                          {active && <Check size={14} className="text-amber-700" />}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="border-t border-[#ded5c4] pt-3">
                  <span className="text-xs font-bold text-stone-500 uppercase tracking-wider block mb-2">
                    เสียงสวิตช์คีย์บอร์ด (Sound Switch)
                  </span>
                  <div className="grid grid-cols-2 gap-1.5">
                    {SOUND_PROFILES.map((sp) => {
                      const active = (settings.soundProfile || 'tactile') === sp.id;
                      return (
                        <button
                          key={sp.id}
                          onClick={() => {
                            updateSettings({ soundProfile: sp.id, soundEnabled: true });
                            soundManager.playKeyClick(sp.id);
                          }}
                          className={`px-2.5 py-2 rounded-xl text-[11px] font-bold border transition text-left truncate ${
                            active
                              ? 'bg-indigo-600 text-white border-indigo-600'
                              : 'bg-[#f8f6f0] text-stone-700 border-[#e2dbce] hover:border-indigo-300'
                          }`}
                        >
                          {sp.name}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Sound Toggle */}
          <button
            onClick={() => updateSettings({ soundEnabled: !settings.soundEnabled })}
            className={`p-2 rounded-xl text-sm transition flex items-center gap-1.5 border shadow-sm ${
              settings.soundEnabled
                ? 'bg-[#fffdfa] hover:bg-stone-100 text-indigo-700 border-[#e5decfa0]'
                : 'bg-rose-50 hover:bg-rose-100 text-rose-600 border-rose-200'
            }`}
            title={settings.soundEnabled ? 'คลิกเพื่อปิดเสียงเคาะแป้นพิมพ์' : 'คลิกเพื่อเปิดเสียงเคาะแป้นพิมพ์'}
          >
            {settings.soundEnabled ? <Volume2 size={18} /> : <VolumeX size={18} />}
          </button>

          {/* User Profile / Guest State */}
          {currentUser ? (
            <div className="flex items-center gap-2 bg-[#f2eee5] border border-[#e2dcce] px-3 py-1.5 rounded-xl">
              <span className="text-stone-700 text-xs sm:text-sm flex items-center gap-1 max-w-[110px] truncate font-medium">
                <User size={14} className="text-indigo-600 shrink-0" />
                {currentUser.displayName || currentUser.email}
              </span>
              <button
                onClick={handleLogout}
                className="text-stone-400 hover:text-rose-500 transition p-1"
                title="ออกจากระบบ"
              >
                <LogOut size={16} />
              </button>
            </div>
          ) : isGuest ? (
            <Link
              to="/login"
              className="bg-indigo-600 hover:bg-indigo-700 text-white px-3.5 py-1.5 rounded-xl text-xs sm:text-sm font-semibold transition shadow-md shadow-indigo-600/20 active:translate-y-0.5 shrink-0"
            >
              เข้าสู่ระบบ
            </Link>
          ) : null}
        </div>
      </div>
    </nav>
  );
}
