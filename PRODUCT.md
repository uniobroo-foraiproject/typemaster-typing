# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

ผู้เริ่มต้นจนถึงผู้ใช้งานทั่วไป ที่ต้องการฝึกทักษะการพิมพ์สัมผัส (Touch Typing) ภาษาไทยและภาษาอังกฤษให้ถูกต้อง รวดเร็ว และไม่ต้องมองแป้นพิมพ์ รวมถึงนักเรียน นักศึกษา และคนทำงานที่ต้องการเพิ่มประสิทธิภาพการทำงานพิมพ์ในชีวิตประจำวัน

## Product Purpose

สร้างเว็บแอปพลิเคชันฝึกพิมพ์ดีด/พิมพ์สัมผัสที่ใช้งานง่าย สบายตา ให้ผลตอบสนองทันที (Instant tactile & visual feedback) ช่วยให้ผู้ฝึกเรียนรู้ตำแหน่งนิ้วที่ถูกต้องผ่านคีย์บอร์ดจำลอง บันทึกพัฒนาการความเร็ว (WPM) และความแม่นยำ พร้อมวิเคราะห์จุดอ่อนเพื่อพัฒนาอย่างตรงจุด

## Positioning

เน้นประสบการณ์ฝึกพิมพ์ที่ราบรื่นด้วย Virtual Keyboard แบบ Interactive ที่แนะนำตำแหน่งนิ้วแบบ Real-time พร้อมระบบตรวจจับและแจ้งเตือนปุ่ม Shift อัตโนมัติสำหรับสระและวรรณยุกต์ไทยชั้นบน รวมถึงเสียงเคาะแป้นพิมพ์เสมือนจริง (Web Audio API) ที่ให้ความรู้สึกเหมือนใช้คีย์บอร์ดกลไกจริง

## Operating Context

ใช้งานผ่านเว็บเบราว์เซอร์บนคอมพิวเตอร์ Desktop หรือ Laptop ที่มีคีย์บอร์ดกายภาพจริง (Physical Keyboard) รองรับทั้งโหมดทดลองเล่นทันที (Guest Mode / Offline LocalStorage) และระบบบัญชีผู้ใช้เมื่อเชื่อมต่อ Firebase

## Capabilities and Constraints

- **Capabilities:**
  - สลับฝึกแป้นพิมพ์ภาษาไทย (เกษมณี) และภาษาอังกฤษ (QWERTY)
  - Interactive Virtual Keyboard ไฮไลท์ปุ่มเป้าหมาย สีระบุนิ้ว และแจ้งเตือน Shift อัตโนมัติ
  - โหมดบทเรียน 5 ระดับ (Home Row, Top Row, Bottom Row, Numbers/Symbols, Full Keyboard)
  - โหมดแบบทดสอบจับเวลา 1, 3 และ 5 นาที พร้อมสุ่มคำศัพท์จริง
  - ระบบประเมินเกรดความเร็ว (Master, Fast, Good, Moderate, Beginner)
  - วิเคราะห์ข้อผิดพลาดสะสม (Weak Keys / Error Frequency)
  - Progress Dashboard แสดงกราฟแนวโน้มความเร็ว WPM และความแม่นยำ
  - Leaderboard ตารางจัดอันดับความเร็ว
  - สังเคราะห์เสียงเคาะแป้นพิมพ์ (Click/Error/Success) และมีสวิตช์เปิด/ปิดเสียง
- **Constraints:**
  - ต้องทำงานแบบ Standalone/Local ได้สมบูรณ์แม้ไม่มีการตั้งค่า Firebase API Key
  - เหมาะสำหรับอุปกรณ์ที่มีคีย์บอร์ดจริงเป็นหลัก

## Brand Commitments

- **ชื่อ:** TypeMaster
- **Theme:** Dark Mode เป็นหลัก (ลดความล้าของสายตาขณะเพ่งหน้าจอฝึกพิมพ์)
- **โทนเสียง:** เรียบง่าย ชัดเจน สนุกและให้กำลังใจ

## Evidence on Hand

- คลังบทเรียนไทย 5 ระดับ (`src/data/thaiLessons.ts`)
- คลังบทเรียนอังกฤษ 5 ระดับ (`src/data/englishLessons.ts`)
- คลังคำศัพท์สุ่มแบบทดสอบ (`src/data/wordPools.ts`)
- แผนผังแป้นพิมพ์เกษมณีและ QWERTY พร้อมการจับคู่นิ้ว (`src/data/keyboardLayouts.ts`)

## Product Principles

1. **Muscle Memory First:** การวางนิ้วที่ถูกต้องสำคัญกว่าความเร็วเสมอ คีย์บอร์ดจำลองต้องบอกนิ้วที่ถูกต้องทุกตัวอักษร
2. **Immediate Tactile Feedback:** ผู้ใช้ต้องรู้ทันทีเมื่อพิมพ์ถูกหรือผิดผ่านทั้งภาพ (สี) และเสียง (Audio feedback)
3. **Frictionless Onboarding:** เริ่มฝึกพิมพ์ได้ทันทีโดยไม่ต้องผ่านขั้นตอนลงทะเบียนที่ซับซ้อน (Guest Mode by default)
4. **Actionable Analytics:** ข้อมูลสถิติต้องบอกได้ชัดเจนว่าผู้ใช้ควรฝึกแป้นพิมพ์ตัวใดซ้ำเพื่ออุดจุดอ่อน
