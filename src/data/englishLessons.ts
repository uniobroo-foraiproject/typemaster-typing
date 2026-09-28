import type { Lesson } from '../types';

export const englishLessons: Lesson[] = [
  // ==========================================
  // Category 1: Row Drills (วางนิ้วตามแถว)
  // ==========================================
  {
    id: 'en-home-row',
    lang: 'en',
    category: 'row_drills',
    level: 1,
    title: 'Home Row',
    titleTh: 'แถวกลาง (Home Row)',
    description: 'Practice home row finger placement: a s d f j k l ;',
    keys: ['a', 's', 'd', 'f', 'g', 'h', 'j', 'k', 'l', ';'],
    exercises: [
      { id: 'en-hr-1', text: 'asdf jkl; asdf jkl; asdf jkl;' },
      { id: 'en-hr-2', text: 'ff jj dd kk ss ll aa ;;' },
      { id: 'en-hr-3', text: 'add all fall hall glad lads' },
      { id: 'en-hr-4', text: 'a lad had a flask; a lass had salad' },
      { id: 'en-hr-5', text: 'all fall shall ask glad flask half' },
    ],
  },
  {
    id: 'en-top-row',
    lang: 'en',
    category: 'row_drills',
    level: 2,
    title: 'Top Row',
    titleTh: 'แถวบน (Top Row)',
    description: 'Practice top row reaches: q w e r t y u i o p',
    keys: ['q', 'w', 'e', 'r', 't', 'y', 'u', 'i', 'o', 'p'],
    exercises: [
      { id: 'en-tr-1', text: 'qwer tyui op qwer tyui op' },
      { id: 'en-tr-2', text: 'the quick red fox type your words' },
      { id: 'en-tr-3', text: 'write quite proper poetry daily' },
      { id: 'en-tr-4', text: 'we were out jogging with our puppy' },
      { id: 'en-tr-5', text: 'the quiet people wore their tops to work' },
    ],
  },
  {
    id: 'en-bottom-row',
    lang: 'en',
    category: 'row_drills',
    level: 3,
    title: 'Bottom Row',
    titleTh: 'แถวล่าง (Bottom Row)',
    description: 'Practice bottom row reaches: z x c v b n m , . /',
    keys: ['z', 'x', 'c', 'v', 'b', 'n', 'm', ',', '.', '/'],
    exercises: [
      { id: 'en-br-1', text: 'zxcv bnm,. zxcv bnm,.' },
      { id: 'en-br-2', text: 'mix van box came zinc' },
      { id: 'en-br-3', text: 'become common number victim' },
      { id: 'en-br-4', text: 'the brave men climbed the mountain' },
      { id: 'en-br-5', text: 'amazing boxes can move very quickly' },
    ],
  },
  {
    id: 'en-numbers',
    lang: 'en',
    category: 'row_drills',
    level: 4,
    title: 'Numbers & Symbols',
    titleTh: 'ตัวเลขและสัญลักษณ์แถวบนสุด',
    description: 'Practice number row reaches: 1 2 3 4 5 6 7 8 9 0',
    keys: ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0'],
    exercises: [
      { id: 'en-nm-1', text: '1234 5678 90 1234 5678 90' },
      { id: 'en-nm-2', text: 'I have 5 dogs and 3 cats at home.' },
      { id: 'en-nm-3', text: 'The year 2026 marks a new beginning.' },
      { id: 'en-nm-4', text: 'Order 47 items at 98 dollars each.' },
      { id: 'en-nm-5', text: 'Flight 210 departs at 6:30 from gate 15.' },
    ],
  },
  {
    id: 'en-full',
    lang: 'en',
    category: 'row_drills',
    level: 5,
    title: 'Full Keyboard Basics',
    titleTh: 'แป้นพิมพ์เต็มขั้นพื้นฐาน',
    description: 'Practice with all rows combined smoothly without looking down',
    keys: [],
    exercises: [
      { id: 'en-fl-1', text: 'The quick brown fox jumps over the lazy dog.' },
      { id: 'en-fl-2', text: 'Pack my box with five dozen liquor jugs.' },
      { id: 'en-fl-3', text: 'How vexingly quick daft zebras jump!' },
      { id: 'en-fl-4', text: 'Practice makes perfect. Keep typing every day to improve your speed and accuracy.' },
      { id: 'en-fl-5', text: 'The best way to learn touch typing is to practice consistently without looking at the keyboard.' },
    ],
  },

  // ==========================================
  // Category 2: N-Grams & High-Frequency Words
  // ==========================================
  {
    id: 'en-ngrams-blends',
    lang: 'en',
    category: 'n_grams',
    level: 6,
    title: 'Common Blends & Affixes',
    titleTh: 'คำควบ พยางค์ และส่วนต่อท้ายยอดนิยม',
    description: 'Build muscle memory for frequent letter combinations: th, sh, ch, -ing, -tion, -ment, pro-',
    keys: ['t', 'h', 's', 'c', 'i', 'n', 'g', 'o', 'm', 'e', 'p', 'r'],
    exercises: [
      { id: 'en-nb-1', text: 'th th sh sh ch ch this that them then ship shop cash fish chat chin rich much' },
      { id: 'en-nb-2', text: 'playing walking jumping thinking reading typing movement payment agreement argument' },
      { id: 'en-nb-3', text: 'progress produce protect project station action nation condition section mention' },
      { id: 'en-nb-4', text: 'the nation is making steady progress with rapid development and active movement' },
      { id: 'en-nb-5', text: 'proper protection and professional management provide solid conditions for success' },
    ],
  },
  {
    id: 'en-top-100-words',
    lang: 'en',
    category: 'n_grams',
    level: 7,
    title: 'Top 100 Frequent Words',
    titleTh: '100 คำภาษาอังกฤษที่ใช้บ่อยที่สุด',
    description: 'Master the top English words to boost your everyday typing speed dramatically',
    keys: ['t', 'h', 'e', 'o', 'f', 'a', 'n', 'd', 'i', 's', 'y', 'u'],
    exercises: [
      { id: 'en-tw-1', text: 'the of and a to in is you that it he was for on are as with his they I at be this' },
      { id: 'en-tw-2', text: 'have from or one had by word but not what all were we when your can said there use' },
      { id: 'en-tw-3', text: 'an each which she do how their if will up other about out many then them these so' },
      { id: 'en-tw-4', text: 'they said that we can go to their house and have some good food together this weekend' },
      { id: 'en-tw-5', text: 'which of these books would you like to read when you have some quiet time each day' },
    ],
  },

  // ==========================================
  // Category 3: Shift Practice & Capitalization
  // ==========================================
  {
    id: 'en-shift-alternation',
    lang: 'en',
    category: 'shift_practice',
    level: 8,
    title: 'Shift Alternation & Names',
    titleTh: 'การใช้ปุ่ม Shift สลับซ้าย-ขวา',
    description: 'Practice left and right pinky Shift discipline with capital letters and proper names',
    keys: ['Shift'],
    exercises: [
      { id: 'en-sa-1', text: 'aA bB cC dD eE fF gG hH iI jJ kK lL mM nN oO pP qQ rR sS tT uU vV wW xX yY zZ' },
      { id: 'en-sa-2', text: 'Monday Tuesday Wednesday Thursday Friday Saturday Sunday January April July October' },
      { id: 'en-sa-3', text: 'Apple Banana Cherry David Emma Frank Grace Henry Ivy Jack Kevin Luna Michael' },
      { id: 'en-sa-4', text: 'John and Mary visit London and Paris every August with great joy and excitement' },
      { id: 'en-sa-5', text: 'Dr. Watson and Sherlock Holmes walked through Baker Street on a foggy November morning' },
    ],
  },
  {
    id: 'en-abbreviations',
    lang: 'en',
    category: 'shift_practice',
    level: 9,
    title: 'Acronyms & Abbreviations',
    titleTh: 'ตัวย่อและคำพิมพ์ใหญ่ล้วน (All-Caps)',
    description: 'Train sustained Shift key control with technical terms and global organizations',
    keys: ['Shift'],
    exercises: [
      { id: 'en-ab-1', text: 'HTML CSS JS JSON REST HTTP HTTPS URL API SDK SQL IDE' },
      { id: 'en-ab-2', text: 'NASA UNESCO FBI CIA NATO UNICEF WHO FIFA OECD IMF' },
      { id: 'en-ab-3', text: 'CPU GPU RAM ROM SSD NVMe USB HDMI DP IP DNS LAN WAN' },
      { id: 'en-ab-4', text: 'NASA and UNESCO use modern HTTP APIs and secure HTTPS protocols to share data' },
      { id: 'en-ab-5', text: 'The new PC features a 16-core CPU, 64GB RAM, and high-speed NVMe SSD storage' },
    ],
  },

  // ==========================================
  // Category 4: Punctuation & Symbols
  // ==========================================
  {
    id: 'en-punc-standard',
    lang: 'en',
    category: 'punctuation',
    level: 10,
    title: 'Standard Prose Punctuation',
    titleTh: 'เครื่องหมายวรรคตอนพื้นฐาน',
    description: 'Master commas, periods, quotes, semicolons, and question marks without hesitating: , . ; : \' " ? !',
    keys: [',', '.', ';', ':', "'", '"', '?', '!'],
    exercises: [
      { id: 'en-ps-1', text: 'Wait, look at that. Are you sure? Yes, I am absolutely sure!' },
      { id: 'en-ps-2', text: '"Don\'t worry," she whispered, "everything is going to be completely fine."' },
      { id: 'en-ps-3', text: 'Remember this rule: practice daily; consistency always wins over occasional effort.' },
      { id: 'en-ps-4', text: '"Can you believe it?" he asked. "Yes! It\'s wonderful news," she replied with a smile.' },
      { id: 'en-ps-5', text: 'The package arrived today; however, it was damaged: please inspect it carefully!' },
    ],
  },
  {
    id: 'en-punc-coding',
    lang: 'en',
    category: 'punctuation',
    level: 11,
    title: 'Coding Symbols & Syntax',
    titleTh: 'สัญลักษณ์สำหรับการเขียนโปรแกรม',
    description: 'Train finger dexterity for brackets, arithmetic operators, and syntax: { } [ ] ( ) < > = + - * / _',
    keys: ['{', '}', '[', ']', '(', ')', '<', '>', '=', '+', '-', '*', '/', '_'],
    exercises: [
      { id: 'en-pc-1', text: '(x, y) [0, 1, 2] {key: "value"} func(a, b) arr[idx] item->prop' },
      { id: 'en-pc-2', text: 'x = a + b; y = c * d - 10; if (count > 0 && total <= 100) return true;' },
      { id: 'en-pc-3', text: 'const sum = (a, b) => a + b; const items = [1, 2, 3].map(x => x * 2);' },
      { id: 'en-pc-4', text: '<div className="container"><span id="title">{item.name}</span></div>' },
      { id: 'en-pc-5', text: 'export async function getData(url: string): Promise<Record<string, unknown>> {}' },
    ],
  },

  // ==========================================
  // Category 5: Pangrams & Sentences
  // ==========================================
  {
    id: 'en-pangrams',
    lang: 'en',
    category: 'sentences',
    level: 12,
    title: 'Classic English Pangrams',
    titleTh: 'แพนแกรมภาษาอังกฤษ (ครบทุกตัว A-Z)',
    description: 'Flow through sentences containing all 26 letters of the English alphabet',
    keys: [],
    exercises: [
      { id: 'en-pg-1', text: 'The quick brown fox jumps over the lazy dog.' },
      { id: 'en-pg-2', text: 'Pack my box with five dozen liquor jugs.' },
      { id: 'en-pg-3', text: 'How vexingly quick daft zebras jump!' },
      { id: 'en-pg-4', text: 'Sphinx of black quartz, judge my very vow.' },
      { id: 'en-pg-5', text: 'Two driven jocks help fax my big size quiz.' },
    ],
  },
  {
    id: 'en-quotes',
    lang: 'en',
    category: 'sentences',
    level: 13,
    title: 'Quotes & Flowing Sentences',
    titleTh: 'คำคมและประโยคยาวสร้างแรงบันดาลใจ',
    description: 'Enhance your typing stamina with inspiring and meaningful full-length quotes',
    keys: [],
    exercises: [
      { id: 'en-qu-1', text: 'Life is what happens when you are busy making other plans.' },
      { id: 'en-qu-2', text: 'The only way to do great work is to love what you do.' },
      { id: 'en-qu-3', text: 'It does not matter how slowly you go as long as you do not stop.' },
      { id: 'en-qu-4', text: 'Success is not final, failure is not fatal: it is the courage to continue that counts.' },
      { id: 'en-qu-5', text: 'In the middle of every difficulty lies great opportunity and valuable personal growth.' },
    ],
  },

  // ==========================================
  // Category 6: Challenge Modes
  // ==========================================
  {
    id: 'en-long-words',
    lang: 'en',
    category: 'challenge',
    level: 14,
    title: 'Long & Complex Words',
    titleTh: 'ฝึกคำศัพท์ขนาดยาว (8-14 ตัวอักษร)',
    description: 'Overcome finger slips on long multisyllabic words that frequently trip up fast typists',
    keys: [],
    exercises: [
      { id: 'en-lw-1', text: 'experience environment government responsibility communication' },
      { id: 'en-lw-2', text: 'understanding development international organizational consideration' },
      { id: 'en-lw-3', text: 'transportation extraordinary congratulations accommodation characteristic' },
      { id: 'en-lw-4', text: 'Environmental responsibility requires international cooperation and extraordinary dedication.' },
      { id: 'en-lw-5', text: 'Comprehensive communication fosters mutual understanding and professional development in any organization.' },
    ],
  },
  {
    id: 'en-tricky-doubles',
    lang: 'en',
    category: 'challenge',
    level: 15,
    title: 'Double Letters & Tricky Spellings',
    titleTh: 'ตัวอักษรเบิ้ลและคำสะกดสับสน',
    description: 'Sharpen finger precision on words with consecutive double letters and rhythmic challenges',
    keys: [],
    exercises: [
      { id: 'en-td-1', text: 'successful accommodate necessary committee possession recommend' },
      { id: 'en-td-2', text: 'embarrass occurred millennium privilege guarantee maintenance' },
      { id: 'en-td-3', text: 'The committee will accommodate every necessary request with full commitment.' },
      { id: 'en-td-4', text: 'It is a privilege to recommend such a successful and passionate candidate.' },
      { id: 'en-td-5', text: 'Maintaining high standards guarantees continuous excellence throughout the entire process.' },
    ],
  },
];
