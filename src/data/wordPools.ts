export const englishWords: string[] = [
  'the', 'be', 'to', 'of', 'and', 'a', 'in', 'that', 'have', 'I',
  'it', 'for', 'not', 'on', 'with', 'he', 'as', 'you', 'do', 'at',
  'this', 'but', 'his', 'by', 'from', 'they', 'we', 'say', 'her', 'she',
  'or', 'an', 'will', 'my', 'one', 'all', 'would', 'there', 'their', 'what',
  'so', 'up', 'out', 'if', 'about', 'who', 'get', 'which', 'go', 'me',
  'when', 'make', 'can', 'like', 'time', 'no', 'just', 'him', 'know', 'take',
  'people', 'into', 'year', 'your', 'good', 'some', 'could', 'them', 'see', 'other',
  'than', 'then', 'now', 'look', 'only', 'come', 'its', 'over', 'think', 'also',
  'back', 'after', 'use', 'two', 'how', 'our', 'work', 'first', 'well', 'way',
  'even', 'new', 'want', 'because', 'any', 'these', 'give', 'day', 'most', 'us',
  'great', 'world', 'still', 'should', 'point', 'form', 'right', 'keep', 'help', 'hand',
  'high', 'line', 'turn', 'move', 'thing', 'does', 'need', 'house', 'picture', 'try',
  'animal', 'found', 'study', 'learn', 'plant', 'cover', 'food', 'sun', 'four', 'between',
  'state', 'never', 'start', 'city', 'run', 'earth', 'eye', 'light', 'head', 'under',
  'story', 'left', 'few', 'while', 'along', 'might', 'close', 'open', 'life', 'begin',
  'being', 'next', 'hard', 'stop', 'seem', 'together', 'group', 'often', 'children', 'important',
  'example', 'family', 'music', 'body', 'paper', 'young', 'table', 'letter', 'class', 'question',
  'country', 'school', 'river', 'program', 'place', 'water', 'small', 'large', 'number', 'change',
];

export const thaiWords: string[] = [
  'การ', 'เป็น', 'ที่', 'ของ', 'และ', 'ใน', 'มี', 'ได้', 'ไม่', 'จะ',
  'คน', 'ว่า', 'ให้', 'นี้', 'แต่', 'ก็', 'กับ', 'เรา', 'แล้ว', 'ไป',
  'มา', 'จาก', 'หรือ', 'อยู่', 'ด้วย', 'ทำ', 'เขา', 'คือ', 'ยัง', 'ต้อง',
  'ถ้า', 'อะไร', 'นั้น', 'บ้าง', 'ดี', 'เมื่อ', 'กัน', 'ออก', 'ใช้', 'เอา',
  'แล', 'ตัว', 'แค่', 'มาก', 'ถึง', 'โดย', 'อัน', 'หนึ่ง', 'ซึ่ง', 'สิ่ง',
  'ทั้ง', 'ครั้ง', 'เพราะ', 'อย่าง', 'นั่น', 'คิด', 'ระหว่าง', 'ลง', 'เข้า', 'วัน',
  'เวลา', 'ปี', 'ทาง', 'ขึ้น', 'ความ', 'ตัว', 'หลาย', 'พวก', 'เรื่อง', 'ตอน',
  'เห็น', 'รู้', 'บอก', 'นอก', 'เลย', 'ใจ', 'หมาย', 'สุด', 'พูด', 'ผม',
  'ชีวิต', 'ประเทศ', 'ภาษา', 'ปัญหา', 'สังคม', 'โลก', 'บ้าน', 'น้ำ', 'อาหาร', 'งาน',
  'ฝึก', 'พิมพ์', 'สัมผัส', 'แป้น', 'คอม', 'เรียน', 'หนังสือ', 'อ่าน', 'เขียน', 'เล่น',
  'วิทยาศาสตร์', 'เทคโนโลยี', 'คณิตศาสตร์', 'ประวัติศาสตร์', 'ศิลปะ', 'ดนตรี', 'กีฬา',
  'สุขภาพ', 'ครอบครัว', 'เพื่อน', 'โรงเรียน', 'มหาวิทยาลัย', 'ทำงาน', 'ท่องเที่ยว',
];

export function generateRandomText(words: string[], wordCount: number = 30): string {
  const result: string[] = [];
  for (let i = 0; i < wordCount; i++) {
    result.push(words[Math.floor(Math.random() * words.length)]);
  }
  return result.join(' ');
}
