export function calculateWPM(correctChars: number, elapsedTimeMs: number): number {
  if (elapsedTimeMs <= 0) return 0;
  const minutes = elapsedTimeMs / 60000;
  // Standard: 1 word = 5 characters
  return Math.round((correctChars / 5) / minutes);
}

export function calculateAccuracy(correct: number, total: number): number {
  if (total === 0) return 100;
  return Math.round((correct / total) * 100);
}

export function cn(...classes: (string | boolean | undefined | null)[]): string {
  return classes.filter(Boolean).join(' ');
}

export function formatTime(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}:${s.toString().padStart(2, '0')}`;
}
