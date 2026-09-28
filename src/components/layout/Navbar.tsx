import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { Volume2, VolumeX, LogOut, User, BarChart3, Trophy } from 'lucide-react';

export default function Navbar() {
  const { currentUser, isGuest, logout, settings, updateSettings } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const isActive = (path: string) => location.pathname === path;

  return (
    <nav className="bg-[#faf7f2]/90 border-b border-[#e7e1d4] backdrop-blur-md sticky top-0 z-40 px-4 py-3 shadow-[0_2px_8px_rgba(60,40,20,0.03)]">
      <div className="max-w-6xl mx-auto flex items-center justify-between">
        <Link
          to="/"
          className="flex items-center gap-2.5 group"
        >
          <img
            src="/mascot.png"
            alt="TypeMaster Mascot"
            className="w-9 h-9 object-contain drop-shadow group-hover:rotate-6 group-hover:scale-110 transition-transform duration-200"
          />
          <span className="text-xl sm:text-2xl font-black tracking-tight bg-gradient-to-r from-indigo-700 via-purple-700 to-pink-600 bg-clip-text text-transparent">
            TypeMaster
          </span>
        </Link>

        <div className="flex items-center gap-2 sm:gap-3">
          <Link
            to="/progress"
            className={`px-3 py-1.5 rounded-xl text-sm font-semibold transition flex items-center gap-1.5 ${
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
            className={`px-3 py-1.5 rounded-xl text-sm font-semibold transition flex items-center gap-1.5 ${
              isActive('/leaderboard')
                ? 'bg-amber-100/70 text-amber-900 border border-amber-300/80 shadow-sm'
                : 'text-stone-600 hover:text-amber-900 hover:bg-stone-200/50'
            }`}
          >
            <Trophy size={17} />
            <span className="hidden sm:inline">อันดับ</span>
          </Link>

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
            {settings.soundEnabled ? (
              <Volume2 size={18} />
            ) : (
              <VolumeX size={18} />
            )}
          </button>

          {/* User Profile / Guest State */}
          {currentUser ? (
            <div className="flex items-center gap-2 bg-[#f2eee5] border border-[#e2dcce] px-3 py-1.5 rounded-xl">
              <span className="text-stone-700 text-xs sm:text-sm flex items-center gap-1 max-w-[120px] truncate font-medium">
                <User size={14} className="text-indigo-600" />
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
              className="bg-indigo-600 hover:bg-indigo-700 text-white px-3.5 py-1.5 rounded-xl text-xs sm:text-sm font-semibold transition shadow-md shadow-indigo-600/20 active:translate-y-0.5"
            >
              เข้าสู่ระบบ
            </Link>
          ) : null}
        </div>
      </div>
    </nav>
  );
}
