import type { KeyInfo, FingerName, Language } from '../types';

export const englishLayout: KeyInfo[][] = [
  [
    { key: '`', label: '`', shiftLabel: '~', finger: 'leftPinky', row: 0 },
    { key: '1', label: '1', shiftLabel: '!', finger: 'leftPinky', row: 0 },
    { key: '2', label: '2', shiftLabel: '@', finger: 'leftRing', row: 0 },
    { key: '3', label: '3', shiftLabel: '#', finger: 'leftMiddle', row: 0 },
    { key: '4', label: '4', shiftLabel: '$', finger: 'leftIndex', row: 0 },
    { key: '5', label: '5', shiftLabel: '%', finger: 'leftIndex', row: 0 },
    { key: '6', label: '6', shiftLabel: '^', finger: 'rightIndex', row: 0 },
    { key: '7', label: '7', shiftLabel: '&', finger: 'rightIndex', row: 0 },
    { key: '8', label: '8', shiftLabel: '*', finger: 'rightMiddle', row: 0 },
    { key: '9', label: '9', shiftLabel: '(', finger: 'rightRing', row: 0 },
    { key: '0', label: '0', shiftLabel: ')', finger: 'rightPinky', row: 0 },
    { key: '-', label: '-', shiftLabel: '_', finger: 'rightPinky', row: 0 },
    { key: '=', label: '=', shiftLabel: '+', finger: 'rightPinky', row: 0 },
    { key: 'Backspace', label: 'Backspace', shiftLabel: 'Backspace', finger: 'rightPinky', row: 0, width: 2 }
  ],
  [
    { key: 'Tab', label: 'Tab', shiftLabel: 'Tab', finger: 'leftPinky', row: 1, width: 1.5 },
    { key: 'q', label: 'q', shiftLabel: 'Q', finger: 'leftPinky', row: 1 },
    { key: 'w', label: 'w', shiftLabel: 'W', finger: 'leftRing', row: 1 },
    { key: 'e', label: 'e', shiftLabel: 'E', finger: 'leftMiddle', row: 1 },
    { key: 'r', label: 'r', shiftLabel: 'R', finger: 'leftIndex', row: 1 },
    { key: 't', label: 't', shiftLabel: 'T', finger: 'leftIndex', row: 1 },
    { key: 'y', label: 'y', shiftLabel: 'Y', finger: 'rightIndex', row: 1 },
    { key: 'u', label: 'u', shiftLabel: 'U', finger: 'rightIndex', row: 1 },
    { key: 'i', label: 'i', shiftLabel: 'I', finger: 'rightMiddle', row: 1 },
    { key: 'o', label: 'o', shiftLabel: 'O', finger: 'rightRing', row: 1 },
    { key: 'p', label: 'p', shiftLabel: 'P', finger: 'rightPinky', row: 1 },
    { key: '[', label: '[', shiftLabel: '{', finger: 'rightPinky', row: 1 },
    { key: ']', label: ']', shiftLabel: '}', finger: 'rightPinky', row: 1 },
    { key: '\\', label: '\\', shiftLabel: '|', finger: 'rightPinky', row: 1, width: 1.5 }
  ],
  [
    { key: 'CapsLock', label: 'Caps Lock', shiftLabel: 'Caps Lock', finger: 'leftPinky', row: 2, width: 1.75 },
    { key: 'a', label: 'a', shiftLabel: 'A', finger: 'leftPinky', row: 2 },
    { key: 's', label: 's', shiftLabel: 'S', finger: 'leftRing', row: 2 },
    { key: 'd', label: 'd', shiftLabel: 'D', finger: 'leftMiddle', row: 2 },
    { key: 'f', label: 'f', shiftLabel: 'F', finger: 'leftIndex', row: 2 },
    { key: 'g', label: 'g', shiftLabel: 'G', finger: 'leftIndex', row: 2 },
    { key: 'h', label: 'h', shiftLabel: 'H', finger: 'rightIndex', row: 2 },
    { key: 'j', label: 'j', shiftLabel: 'J', finger: 'rightIndex', row: 2 },
    { key: 'k', label: 'k', shiftLabel: 'K', finger: 'rightMiddle', row: 2 },
    { key: 'l', label: 'l', shiftLabel: 'L', finger: 'rightRing', row: 2 },
    { key: ';', label: ';', shiftLabel: ':', finger: 'rightPinky', row: 2 },
    { key: "'", label: "'", shiftLabel: '"', finger: 'rightPinky', row: 2 },
    { key: 'Enter', label: 'Enter', shiftLabel: 'Enter', finger: 'rightPinky', row: 2, width: 2.25 }
  ],
  [
    { key: 'Shift', label: 'Shift', shiftLabel: 'Shift', finger: 'leftPinky', row: 3, width: 2.25 },
    { key: 'z', label: 'z', shiftLabel: 'Z', finger: 'leftPinky', row: 3 },
    { key: 'x', label: 'x', shiftLabel: 'X', finger: 'leftRing', row: 3 },
    { key: 'c', label: 'c', shiftLabel: 'C', finger: 'leftMiddle', row: 3 },
    { key: 'v', label: 'v', shiftLabel: 'V', finger: 'leftIndex', row: 3 },
    { key: 'b', label: 'b', shiftLabel: 'B', finger: 'leftIndex', row: 3 },
    { key: 'n', label: 'n', shiftLabel: 'N', finger: 'rightIndex', row: 3 },
    { key: 'm', label: 'm', shiftLabel: 'M', finger: 'rightIndex', row: 3 },
    { key: ',', label: ',', shiftLabel: '<', finger: 'rightMiddle', row: 3 },
    { key: '.', label: '.', shiftLabel: '>', finger: 'rightRing', row: 3 },
    { key: '/', label: '/', shiftLabel: '?', finger: 'rightPinky', row: 3 },
    { key: 'ShiftRight', label: 'Shift', shiftLabel: 'Shift', finger: 'rightPinky', row: 3, width: 2.75 }
  ],
  [
    { key: ' ', label: ' ', shiftLabel: ' ', finger: 'leftThumb', row: 4, width: 6.25 }
  ]
];

export const thaiLayout: KeyInfo[][] = [
  [
    { key: '_', label: '_', shiftLabel: '%', finger: 'leftPinky', row: 0 },
    { key: 'ๅ', label: 'ๅ', shiftLabel: '+', finger: 'leftPinky', row: 0 },
    { key: '/', label: '/', shiftLabel: '๑', finger: 'leftRing', row: 0 },
    { key: '-', label: '-', shiftLabel: '๒', finger: 'leftMiddle', row: 0 },
    { key: 'ภ', label: 'ภ', shiftLabel: '๓', finger: 'leftIndex', row: 0 },
    { key: 'ถ', label: 'ถ', shiftLabel: '๔', finger: 'leftIndex', row: 0 },
    { key: 'ุ', label: 'ุ', shiftLabel: 'ู', finger: 'rightIndex', row: 0 },
    { key: 'ึ', label: 'ึ', shiftLabel: '฿', finger: 'rightIndex', row: 0 },
    { key: 'ค', label: 'ค', shiftLabel: '๕', finger: 'rightMiddle', row: 0 },
    { key: 'ต', label: 'ต', shiftLabel: '๖', finger: 'rightRing', row: 0 },
    { key: 'จ', label: 'จ', shiftLabel: '๗', finger: 'rightPinky', row: 0 },
    { key: 'ข', label: 'ข', shiftLabel: '๘', finger: 'rightPinky', row: 0 },
    { key: 'ช', label: 'ช', shiftLabel: '๙', finger: 'rightPinky', row: 0 },
    { key: 'Backspace', label: 'Backspace', shiftLabel: 'Backspace', finger: 'rightPinky', row: 0, width: 2 }
  ],
  [
    { key: 'Tab', label: 'Tab', shiftLabel: 'Tab', finger: 'leftPinky', row: 1, width: 1.5 },
    { key: 'ๆ', label: 'ๆ', shiftLabel: '๐', finger: 'leftPinky', row: 1 },
    { key: 'ไ', label: 'ไ', shiftLabel: '"', finger: 'leftRing', row: 1 },
    { key: 'ำ', label: 'ำ', shiftLabel: 'ฎ', finger: 'leftMiddle', row: 1 },
    { key: 'พ', label: 'พ', shiftLabel: 'ฑ', finger: 'leftIndex', row: 1 },
    { key: 'ะ', label: 'ะ', shiftLabel: 'ธ', finger: 'leftIndex', row: 1 },
    { key: 'ั', label: 'ั', shiftLabel: 'ํ', finger: 'rightIndex', row: 1 },
    { key: 'ี', label: 'ี', shiftLabel: '๊', finger: 'rightIndex', row: 1 },
    { key: 'ร', label: 'ร', shiftLabel: 'ณ', finger: 'rightMiddle', row: 1 },
    { key: 'น', label: 'น', shiftLabel: 'ฯ', finger: 'rightRing', row: 1 },
    { key: 'ย', label: 'ย', shiftLabel: 'ญ', finger: 'rightPinky', row: 1 },
    { key: 'บ', label: 'บ', shiftLabel: 'ฐ', finger: 'rightPinky', row: 1 },
    { key: 'ล', label: 'ล', shiftLabel: ',', finger: 'rightPinky', row: 1 },
    { key: 'ฃ', label: 'ฃ', shiftLabel: 'ฅ', finger: 'rightPinky', row: 1, width: 1.5 }
  ],
  [
    { key: 'CapsLock', label: 'Caps Lock', shiftLabel: 'Caps Lock', finger: 'leftPinky', row: 2, width: 1.75 },
    { key: 'ฟ', label: 'ฟ', shiftLabel: 'ฤ', finger: 'leftPinky', row: 2 },
    { key: 'ห', label: 'ห', shiftLabel: 'ฆ', finger: 'leftRing', row: 2 },
    { key: 'ก', label: 'ก', shiftLabel: 'ฏ', finger: 'leftMiddle', row: 2 },
    { key: 'ด', label: 'ด', shiftLabel: 'โ', finger: 'leftIndex', row: 2 },
    { key: 'เ', label: 'เ', shiftLabel: 'ฌ', finger: 'leftIndex', row: 2 },
    { key: '้', label: '้', shiftLabel: '็', finger: 'rightIndex', row: 2 },
    { key: '่', label: '่', shiftLabel: '๋', finger: 'rightIndex', row: 2 },
    { key: 'า', label: 'า', shiftLabel: 'ษ', finger: 'rightMiddle', row: 2 },
    { key: 'ส', label: 'ส', shiftLabel: 'ศ', finger: 'rightRing', row: 2 },
    { key: 'ว', label: 'ว', shiftLabel: 'ซ', finger: 'rightPinky', row: 2 },
    { key: 'ง', label: 'ง', shiftLabel: '.', finger: 'rightPinky', row: 2 },
    { key: 'Enter', label: 'Enter', shiftLabel: 'Enter', finger: 'rightPinky', row: 2, width: 2.25 }
  ],
  [
    { key: 'Shift', label: 'Shift', shiftLabel: 'Shift', finger: 'leftPinky', row: 3, width: 2.25 },
    { key: 'ผ', label: 'ผ', shiftLabel: '(', finger: 'leftPinky', row: 3 },
    { key: 'ป', label: 'ป', shiftLabel: ')', finger: 'leftRing', row: 3 },
    { key: 'แ', label: 'แ', shiftLabel: 'ฉ', finger: 'leftMiddle', row: 3 },
    { key: 'อ', label: 'อ', shiftLabel: 'ฮ', finger: 'leftIndex', row: 3 },
    { key: 'ิ', label: 'ิ', shiftLabel: 'ฺ', finger: 'leftIndex', row: 3 },
    { key: 'ื', label: 'ื', shiftLabel: '์', finger: 'rightIndex', row: 3 },
    { key: 'ท', label: 'ท', shiftLabel: '?', finger: 'rightIndex', row: 3 },
    { key: 'ม', label: 'ม', shiftLabel: 'ฒ', finger: 'rightMiddle', row: 3 },
    { key: 'ใ', label: 'ใ', shiftLabel: 'ฬ', finger: 'rightRing', row: 3 },
    { key: 'ฝ', label: 'ฝ', shiftLabel: 'ฦ', finger: 'rightPinky', row: 3 },
    { key: 'ShiftRight', label: 'Shift', shiftLabel: 'Shift', finger: 'rightPinky', row: 3, width: 2.75 }
  ],
  [
    { key: ' ', label: ' ', shiftLabel: ' ', finger: 'leftThumb', row: 4, width: 6.25 }
  ]
];

export const physicalCodeMap: Record<string, { en: [string, string]; th: [string, string] }> = {
  Backquote: { en: ['`', '~'], th: ['_', '%'] },
  Digit1: { en: ['1', '!'], th: ['ๅ', '+'] },
  Digit2: { en: ['2', '@'], th: ['/', '๑'] },
  Digit3: { en: ['3', '#'], th: ['-', '๒'] },
  Digit4: { en: ['4', '$'], th: ['ภ', '๓'] },
  Digit5: { en: ['5', '%'], th: ['ถ', '๔'] },
  Digit6: { en: ['6', '^'], th: ['ุ', 'ู'] },
  Digit7: { en: ['7', '&'], th: ['ึ', '฿'] },
  Digit8: { en: ['8', '*'], th: ['ค', '๕'] },
  Digit9: { en: ['9', '('], th: ['ต', '๖'] },
  Digit0: { en: ['0', ')'], th: ['จ', '๗'] },
  Minus: { en: ['-', '_'], th: ['ข', '๘'] },
  Equal: { en: ['=', '+'], th: ['ช', '๙'] },

  KeyQ: { en: ['q', 'Q'], th: ['ๆ', '๐'] },
  KeyW: { en: ['w', 'W'], th: ['ไ', '"'] },
  KeyE: { en: ['e', 'E'], th: ['ำ', 'ฎ'] },
  KeyR: { en: ['r', 'R'], th: ['พ', 'ฑ'] },
  KeyT: { en: ['t', 'T'], th: ['ะ', 'ธ'] },
  KeyY: { en: ['y', 'Y'], th: ['ั', 'ํ'] },
  KeyU: { en: ['u', 'U'], th: ['ี', '๊'] },
  KeyI: { en: ['i', 'I'], th: ['ร', 'ณ'] },
  KeyO: { en: ['o', 'O'], th: ['น', 'ฯ'] },
  KeyP: { en: ['p', 'P'], th: ['ย', 'ญ'] },
  BracketLeft: { en: ['[', '{'], th: ['บ', 'ฐ'] },
  BracketRight: { en: [']', '}'], th: ['ล', ','] },
  Backslash: { en: ['\\', '|'], th: ['ฃ', 'ฅ'] },

  KeyA: { en: ['a', 'A'], th: ['ฟ', 'ฤ'] },
  KeyS: { en: ['s', 'S'], th: ['ห', 'ฆ'] },
  KeyD: { en: ['d', 'D'], th: ['ก', 'ฏ'] },
  KeyF: { en: ['f', 'F'], th: ['ด', 'โ'] },
  KeyG: { en: ['g', 'G'], th: ['เ', 'ฌ'] },
  KeyH: { en: ['h', 'H'], th: ['้', '็'] },
  KeyJ: { en: ['j', 'J'], th: ['่', '๋'] },
  KeyK: { en: ['k', 'K'], th: ['า', 'ษ'] },
  KeyL: { en: ['l', 'L'], th: ['ส', 'ศ'] },
  Semicolon: { en: [';', ':'], th: ['ว', 'ซ'] },
  Quote: { en: ["'", '"'], th: ['ง', '.'] },

  KeyZ: { en: ['z', 'Z'], th: ['ผ', '('] },
  KeyX: { en: ['x', 'X'], th: ['ป', ')'] },
  KeyC: { en: ['c', 'C'], th: ['แ', 'ฉ'] },
  KeyV: { en: ['v', 'V'], th: ['อ', 'ฮ'] },
  KeyB: { en: ['b', 'B'], th: ['ิ', 'ฺ'] },
  KeyN: { en: ['n', 'N'], th: ['ื', '์'] },
  KeyM: { en: ['m', 'M'], th: ['ท', '?'] },
  Comma: { en: [',', '<'], th: ['ม', 'ฒ'] },
  Period: { en: ['.', '>'], th: ['ใ', 'ฬ'] },
  Slash: { en: ['/', '?'], th: ['ฝ', 'ฦ'] },

  Space: { en: [' ', ' '], th: [' ', ' '] },
};

export function mapPhysicalCodeToChar(
  code: string,
  shiftKey: boolean,
  lang: Language
): string | null {
  const entry = physicalCodeMap[code];
  if (!entry) return null;
  const pair = entry[lang];
  return shiftKey ? pair[1] : pair[0];
}

export const fingerColors: Record<FingerName, string> = {
  leftPinky: '#ef4444',    // red
  leftRing: '#f97316',     // orange
  leftMiddle: '#eab308',   // yellow
  leftIndex: '#22c55e',    // green
  leftThumb: '#6366f1',    // indigo
  rightThumb: '#6366f1',   // indigo
  rightIndex: '#06b6d4',   // cyan
  rightMiddle: '#8b5cf6',  // violet
  rightRing: '#ec4899',    // pink
  rightPinky: '#f43f5e',   // rose
};
