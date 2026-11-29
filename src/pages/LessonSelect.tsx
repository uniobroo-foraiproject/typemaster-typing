import { useState, useMemo, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import Navbar from '../components/layout/Navbar';
import { useAuth } from '../context/AuthContext';
import { thaiLessons } from '../data/thaiLessons';
import { englishLessons } from '../data/englishLessons';
import { fetchUserProgress, getAggregatedWeakKeys } from '../lib/storage';
import type { Language, LessonCategory, ProgressRecord } from '../types';
import {
  ChevronRight,
  Clock,
  ArrowLeft,
  Layers,
  Sparkles,
  ArrowBigUp,
  Hash,
  BookOpen,
  Flame,
  Search,
  CheckCircle2,
  Target,
} from 'lucide-react';

interface CategoryMeta {
  id: LessonCategory | 'all';
  nameTh: string;
  nameEn: string;
  icon: React.ElementType;
  colorClass: string;
  badgeBg: string;
  badgeText: string;
}

const CATEGORIES: CategoryMeta[] = [
  {
    id: 'all',
    nameTh: 'ทั้งหมด',
    nameEn: 'All Lessons',
    icon: Layers,
    colorClass: 'amber',
    badgeBg: 'bg-amber-100/80',
    badgeText: 'text-amber-900 border-amber-300/60',
  },
  {
    id: 'row_drills',
    nameTh: 'วางนิ้วตามแถว',
    nameEn: 'Row Drills',
    icon: Layers,
    colorClass: 'amber',
    badgeBg: 'bg-amber-100',
    badgeText: 'text-amber-900 border-amber-200',
  },
  {
    id: 'n_grams',
    nameTh: 'คำพบบ่อย (N-Grams)',
    nameEn: 'High-Frequency',
    icon: Sparkles,
    colorClass: 'emerald',
    badgeBg: 'bg-emerald-100',
    badgeText: 'text-emerald-900 border-emerald-200',
  },
  {
    id: 'shift_practice',
    nameTh: 'ปุ่ม Shift & อักษรบน',
    nameEn: 'Shift Practice',
    icon: ArrowBigUp,
    colorClass: 'blue',
    badgeBg: 'bg-blue-100',
    badgeText: 'text-blue-900 border-blue-200',
  },
  {
    id: 'punctuation',
    nameTh: 'เครื่องหมาย & โค้ด',
    nameEn: 'Punctuation & Symbols',
    icon: Hash,
    colorClass: 'purple',
    badgeBg: 'bg-purple-100',
    badgeText: 'text-purple-900 border-purple-200',
  },
  {
    id: 'sentences',
    nameTh: 'ประโยค & แพนแกรม',
    nameEn: 'Sentences & Pangrams',
    icon: BookOpen,
    colorClass: 'teal',
    badgeBg: 'bg-teal-100',
    badgeText: 'text-teal-900 border-teal-200',
  },
  {
    id: 'challenge',
    nameTh: 'ท้าทายพิเศษ',
    nameEn: 'Challenge Modes',
    icon: Flame,
    colorClass: 'rose',
    badgeBg: 'bg-rose-100',
    badgeText: 'text-rose-900 border-rose-200',
  },
];

export default function LessonSelect() {
  const { lang } = useParams<{ lang: string }>();
  const { currentUser } = useAuth();
  const language: Language = lang === 'en' ? 'en' : 'th';
  const isThai = language === 'th';
  const allLessons = isThai ? thaiLessons : englishLessons;
  const langLabel = isThai ? 'ภาษาไทย 🇹🇭' : 'English 🇬🇧';

  const [selectedCategory, setSelectedCategory] = useState<LessonCategory | 'all'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [progressRecords, setProgressRecords] = useState<ProgressRecord[]>([]);

  useEffect(() => {
    let active = true;
    fetchUserProgress(currentUser?.uid || null).then((records) => {
      if (active) {
        setProgressRecords(records.filter((r) => r.lang === language));
      }
    });
    return () => {
      active = false;
    };
  }, [currentUser?.uid, language]);

  const topWeakKeys = useMemo(
    () => getAggregatedWeakKeys(language, 5).map(([ch]) => ch).filter((c) => c !== ' '),
    [language]
  );

  const completedCount = progressRecords.length;
  const totalStars = progressRecords.reduce((sum, r) => sum + (r.stars || 1), 0);
  const maxStars = allLessons.length * 3;

  const filteredLessons = useMemo(() => {
    return allLessons.filter((lesson) => {
      const matchCategory =
        selectedCategory === 'all' || lesson.category === selectedCategory;
      const matchSearch =
        searchQuery.trim() === '' ||
        lesson.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        lesson.titleTh.toLowerCase().includes(searchQuery.toLowerCase()) ||
        lesson.description.toLowerCase().includes(searchQuery.toLowerCase());
      return matchCategory && matchSearch;
    });
  }, [allLessons, selectedCategory, searchQuery]);

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = { all: allLessons.length };
    for (const l of allLessons) {
      counts[l.category] = (counts[l.category] || 0) + 1;
    }
    return counts;
  }, [allLessons]);

  const getCategoryMeta = (cat: LessonCategory) => {
    return CATEGORIES.find((c) => c.id === cat) || CATEGORIES[1];
  };

  return (
    <div className="min-h-screen bg-warm-canvas text-stone-800 flex flex-col">
      <Navbar />

      <main className="flex-1 max-w-5xl w-full mx-auto px-4 py-8">
        {/* Header Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div className="flex items-center gap-3">
            <Link
              to="/"
              className="p-2.5 bg-[#fffefa] hover:bg-stone-100 text-stone-700 rounded-2xl border border-[#ded5c4] transition shadow-xs"
              title="กลับหน้าหลัก"
            >
              <ArrowLeft size={20} />
            </Link>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-2xl sm:text-3xl font-black text-stone-900">บทเรียน — {langLabel}</h1>
                <span className="bg-amber-100 text-amber-900 border border-amber-300 font-bold text-xs px-2.5 py-0.5 rounded-full">
                  {completedCount}/{allLessons.length} บท • ⭐ {totalStars}/{maxStars}
                </span>
              </div>
              <p className="text-stone-500 text-sm mt-0.5">
                ปูพื้นฐานการวางนิ้วสู่การพิมพ์จริงอย่างลื่นไหลและเป็นธรรมชาติ
              </p>
            </div>
          </div>

          <Link
            to={`/test/${language}`}
            className="self-start sm:self-auto bg-amber-500 hover:bg-amber-600 text-stone-950 font-bold px-4 py-2.5 rounded-2xl flex items-center gap-2 transition shadow-md shadow-amber-500/20 text-sm"
          >
            <Clock size={18} />
            <span>ทดสอบจับเวลา</span>
          </Link>
        </div>

        {/* Adaptive Smart Weak-Key Drill Banner */}
        <Link
          to={`/smart-drill/${language}`}
          className="mb-6 block bg-gradient-to-r from-rose-50 via-amber-50 to-indigo-50 border border-rose-200/80 hover:border-rose-400 rounded-3xl p-4 sm:p-5 transition shadow-warm-card group"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3.5">
              <div className="w-11 h-11 rounded-2xl bg-rose-500 text-white flex items-center justify-center shadow-sm shrink-0">
                <Target size={22} />
              </div>
              <div>
                <h2 className="text-stone-900 font-black text-base flex items-center gap-2">
                  <span>โหมดซ่อมจุดอ่อนอัตโนมัติ (Adaptive Smart Drill)</span>
                  <span className="text-[11px] bg-rose-100 text-rose-800 px-2 py-0.5 rounded-full font-bold border border-rose-200">
                    ใหม่
                  </span>
                </h2>
                <p className="text-stone-600 text-xs sm:text-sm mt-0.5">
                  {topWeakKeys.length > 0
                    ? `สุ่มสร้างคำฝึกเน้นปุ่มที่คุณมักพิมพ์ผิด: ${topWeakKeys.join('  ')}`
                    : 'สร้างชุดฝึกพิมพ์อัตโนมัติเน้นปุ่มที่มักกดผิดบ่อยและอักษรระดับสูง'}
                </p>
              </div>
            </div>
            <span className="bg-rose-600 group-hover:bg-rose-700 text-white text-xs font-black px-4 py-2 rounded-xl transition shadow-xs">
              เริ่มฝึกซ่อม →
            </span>
          </div>
        </Link>

        {/* Search & Category Tabs */}
        <div className="mb-6 space-y-4">
          <div className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-stone-400" size={18} />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="ค้นหาชื่อบทเรียน เนื้อหา หรือสัญลักษณ์..."
              className="w-full bg-[#fffefa] text-stone-800 pl-11 pr-4 py-2.5 rounded-2xl border border-[#e2dbce] focus:outline-none focus:ring-2 focus:ring-amber-500/40 focus:border-amber-500 placeholder-stone-400 text-sm shadow-xs transition"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-700 text-xs px-1.5 py-0.5 rounded bg-stone-100"
              >
                ล้าง
              </button>
            )}
          </div>

          <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
            {CATEGORIES.map((cat) => {
              const Icon = cat.icon;
              const count = categoryCounts[cat.id] || 0;
              const isSelected = selectedCategory === cat.id;

              return (
                <button
                  key={cat.id}
                  onClick={() => setSelectedCategory(cat.id)}
                  className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold transition shrink-0 border ${
                    isSelected
                      ? 'bg-stone-900 text-white border-stone-900 shadow-sm'
                      : 'bg-[#fffefa] text-stone-600 hover:text-stone-900 border-[#ded5c4] hover:bg-stone-50'
                  }`}
                >
                  <Icon size={15} />
                  <span>{isThai ? cat.nameTh : cat.nameEn}</span>
                  <span
                    className={`text-[11px] px-1.5 py-0.2 rounded-full font-bold ${
                      isSelected ? 'bg-stone-700 text-stone-200' : 'bg-stone-100 text-stone-500'
                    }`}
                  >
                    {count}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Lessons List */}
        {filteredLessons.length === 0 ? (
          <div className="text-center py-16 bg-[#fffefa] border border-[#e2dbce] rounded-3xl p-8 shadow-warm-card">
            <p className="text-4xl mb-3">🔍</p>
            <h3 className="text-stone-800 font-bold text-lg mb-1">ไม่พบบทเรียนที่ค้นหา</h3>
            <p className="text-stone-500 text-sm mb-4">ลองค้นหาด้วยคำอื่น หรือเลือกหมวดหมู่อื่นดูนะครับ</p>
            <button
              onClick={() => {
                setSelectedCategory('all');
                setSearchQuery('');
              }}
              className="bg-stone-900 text-white text-xs font-bold px-4 py-2 rounded-xl hover:bg-stone-800 transition"
            >
              ดูบทเรียนทั้งหมด
            </button>
          </div>
        ) : (
          <div className="space-y-3.5">
            {filteredLessons.map((lesson) => {
              const meta = getCategoryMeta(lesson.category);
              const CatIcon = meta.icon;
              const record = progressRecords.find((r) => r.lessonId === lesson.id);
              const stars = record?.stars || 0;

              return (
                <Link
                  key={lesson.id}
                  to={`/practice/${language}/${lesson.id}`}
                  className="block bg-[#fffefa] hover:bg-amber-50/30 border border-[#e2dbce] hover:border-amber-400 rounded-3xl p-5 sm:p-6 transition-all shadow-warm-card hover:shadow-md hover:-translate-y-0.5 group"
                >
                  <div className="flex items-center justify-between gap-4">
                    <div className="flex items-start sm:items-center gap-4">
                      {/* Level Indicator Badge */}
                      <div
                        className={`w-11 h-11 sm:w-12 sm:h-12 rounded-2xl flex flex-col items-center justify-center font-black shadow-xs group-hover:scale-105 transition-transform border shrink-0 ${
                          record
                            ? 'bg-emerald-100 text-emerald-900 border-emerald-300'
                            : 'bg-amber-100/90 text-amber-950 border-amber-200/80'
                        }`}
                      >
                        <span className="text-[10px] uppercase tracking-wider font-bold opacity-80">
                          {record ? 'DONE' : 'LVL'}
                        </span>
                        <span className="text-base sm:text-lg leading-none">{lesson.level}</span>
                      </div>

                      <div>
                        {/* Category, Exercise Count & Earned Stars */}
                        <div className="flex flex-wrap items-center gap-2 mb-1">
                          <span
                            className={`inline-flex items-center gap-1 text-[11px] font-bold px-2 py-0.5 rounded-lg border ${meta.badgeBg} ${meta.badgeText}`}
                          >
                            <CatIcon size={12} />
                            <span>{isThai ? meta.nameTh : meta.nameEn}</span>
                          </span>
                          <span className="text-[11px] text-stone-400 font-medium flex items-center gap-1">
                            <CheckCircle2 size={12} className="text-emerald-500" />
                            {lesson.exercises.length} แบบฝึกหัด
                          </span>
                          {record && (
                            <span className="inline-flex items-center gap-1.5 text-[11px] font-bold bg-amber-50 text-amber-900 border border-amber-200 px-2 py-0.5 rounded-lg">
                              <span className="text-amber-500">
                                {'★'.repeat(stars)}
                                <span className="text-stone-300">{'★'.repeat(3 - stars)}</span>
                              </span>
                              <span>
                                {record.bestWpm} WPM • {record.bestAccuracy}%
                              </span>
                            </span>
                          )}
                        </div>

                        {/* Title & Description */}
                        <h3 className="text-stone-900 font-bold text-base sm:text-lg group-hover:text-amber-900 transition">
                          {isThai ? lesson.titleTh : lesson.title}
                        </h3>
                        <p className="text-stone-500 text-xs sm:text-sm mt-0.5 max-w-2xl leading-relaxed">
                          {lesson.description}
                        </p>

                        {/* Key Previews */}
                        {lesson.keys.length > 0 && (
                          <div className="flex flex-wrap items-center gap-1.5 mt-2.5">
                            <span className="text-[11px] text-stone-400 font-medium mr-1">ปุ่มสำคัญ:</span>
                            {lesson.keys.slice(0, 10).map((k, kIdx) => (
                              <span
                                key={`${lesson.id}-${k}-${kIdx}`}
                                className="bg-[#f5f1e8] text-stone-700 font-mono font-medium text-xs px-2 py-0.5 rounded-md border border-[#ded5c4]"
                              >
                                {k === ' ' ? 'Space' : k}
                              </span>
                            ))}
                            {lesson.keys.length > 10 && (
                              <span className="text-stone-400 text-xs self-center">
                                +{lesson.keys.length - 10}
                              </span>
                            )}
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Right Arrow Action */}
                    <div className="w-10 h-10 rounded-2xl bg-[#f5f1e8] group-hover:bg-amber-500 group-hover:text-stone-950 text-stone-400 flex items-center justify-center transition shadow-xs shrink-0 self-center">
                      <ChevronRight size={20} />
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}
