export function calculateWPM(correctChars: number, elapsedTimeMs: number): number {
  if (elapsedTimeMs <= 0) return 0;
  const minutes = elapsedTimeMs / 60000;
  // Standard: 1 word = 5 characters
  return Math.round((correctChars / 5) / minutes);
}

export function calculateRawWPM(totalChars: number, elapsedTimeMs: number): number {
  if (elapsedTimeMs <= 0) return 0;
  const minutes = elapsedTimeMs / 60000;
  return Math.round((totalChars / 5) / minutes);
}

export function calculateAccuracy(correct: number, total: number): number {
  if (total === 0) return 100;
  return Math.round((correct / total) * 100);
}

export function calculateConsistency(wpmPoints: number[]): number {
  if (wpmPoints.length < 2) return 100;
  const mean = wpmPoints.reduce((sum, val) => sum + val, 0) / wpmPoints.length;
  if (mean <= 0) return 100;
  const variance = wpmPoints.reduce((sum, val) => sum + (val - mean) ** 2, 0) / wpmPoints.length;
  const stdDev = Math.sqrt(variance);
  return Math.max(0, Math.min(100, Math.round(100 - (stdDev / mean) * 100)));
}

export function cn(...classes: (string | boolean | undefined | null)[]): string {
  return classes.filter(Boolean).join(' ');
}

export function formatTime(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}:${s.toString().padStart(2, '0')}`;
}

export function isThaiCombiningMark(char: string): boolean {
  return /^[\u0E31\u0E34-\u0E3A\u0E47-\u0E4E]$/.test(char);
}

const THAI_CHAR_HINTS: Record<string, string> = {
  '\u0E31': 'ไม้หันอากาศ',
  '\u0E34': 'สระอิ',
  '\u0E35': 'สระอี',
  '\u0E36': 'สระอึ',
  '\u0E37': 'สระอือ',
  '\u0E38': 'สระอุ',
  '\u0E39': 'สระอู',
  '\u0E3A': 'พินทุ',
  '\u0E47': 'ไม้ไต่คู้',
  '\u0E48': 'ไม้เอก',
  '\u0E49': 'ไม้โท',
  '\u0E4A': 'ไม้ตรี',
  '\u0E4B': 'ไม้จัตวา',
  '\u0E4C': 'การันต์',
  '\u0E4D': 'นิคหิต',
  '\u0E4E': 'ยามักการ',
  '\u0E33': 'สระอำ',
};

export function getThaiCharHint(char: string): string | null {
  return THAI_CHAR_HINTS[char] || null;
}
