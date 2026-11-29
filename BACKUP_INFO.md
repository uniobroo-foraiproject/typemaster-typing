# TypeMaster Web App — Version 2.0 Full Backup
**วันที่บันทึก (Backup Date):** 29 พฤศจิกายน 2026 (2026-11-29)
**GitHub Repository:** https://github.com/uniobroo-foraiproject/typemaster-typing.git

---

## 🌟 ฟีเจอร์ใหม่และสิ่งที่ปรับปรุงใน Version 2.0

### 1. แก้ไขจุดบกพร่องสำคัญจาก v1.2 (Bug Fixes)
- แก้บั๊กพิมพ์ตัว **`F`** พิมพ์ใหญ่ไม่ได้ (เดิมใช้ `e.key.startsWith('F')` ข้ามปุ่ม F1–F12)
- แก้บั๊กคำนวณสถิติตัวอักษรสุดท้ายและสถานะจบโหมดจับเวลา (`useTypingEngine.ts`)
- แก้การเรนเดอร์สระบน-ล่างและวรรณยุกต์ไทยแยกจากพยัญชนะใน `TextDisplay.tsx` พร้อมป้ายบอกใบ้สระ/วรรณยุกต์ถัดไป
- ป้องกันคะแนนใหม่ที่ต่ำกว่าเดิมเขียนทับสถิติสูงสุดบน Leaderboard (`storage.ts`)
- รองรับ Cloud Sync ขาอ่าน (`fetchUserProgress`, `fetchUserTests`, `fetchCloudGamification`)

### 2. ฟีเจอร์ใหม่ระดับโปร (v2.0 Upgrades)
- **OS-Agnostic Virtual Mapping:** เปิดโหมดพิมพ์ได้ทันทีโดยไม่ต้องเปลี่ยนภาษา Windows/Mac พร้อมตรวจจับอัตโนมัติเมื่อลืมสลับภาษาหรือเปิด Caps Lock
- **Adaptive Smart Weak-Key Drill (`/smart-drill/:lang`):** วิเคราะห์ปุ่มที่พิมพ์ผิดบ่อยและสร้างชุดคำฝึกเฉพาะตัวอัตโนมัติ
- **Keyboard Error Heatmap:** แผนที่ความร้อนบนแป้นพิมพ์จำลองในหน้า Progress แสดงปุ่มที่ผิดบ่อยพร้อมจำนวนครั้ง
- **Telemetry & Ghost Pacemaker:** โหมดทดสอบ `15 วิ / 30 วิ / 1–5 นาที`, `25 / 50 / 100 คำ`, และ `ข้อความเอง (Custom Text)` พร้อมวัด **Raw WPM**, **Consistency %**, กราฟความเร็วรายวินาที และตัวนำจังหวะ **Ghost Caret**
- **Strict Mode:** บังคับพิมพ์ให้ถูกก่อนจึงเลื่อนเคอร์เซอร์ได้ พร้อมเอฟเฟกต์สั่นเตือน
- **Gamification:** ระบบ **XP & Level**, **Daily Streak**, **3 ดาว (★★★)** ต่อบทเรียน, **8 เหรียญรางวัล (Badges)**, **Live Combo (`20x/50x/100x`)**, และ **KeyMon** แสดงอารมณ์ตามจังหวะการพิมพ์
- **4 ธีมสี & 4 เสียงสวิตช์กลไก:** *Warm Ivory*, *Matcha Cream*, *Sakura Latte*, *Midnight Mocha (Dark)* และเสียง *Tactile / Clicky / Thocky / Typewriter*

---

## 📚 ฟีเจอร์หลักเดิมที่ยังคงอยู่ครบถ้วน
- คลังบทเรียน **6 หมวดหมู่** (15 บทเรียนภาษาไทย + 15 บทเรียนภาษาอังกฤษ)
- ระบบสมาชิก **Username & Password** (ไม่ต้องใช้อีเมล), ระบบป้องกันชื่อซ้ำ, กู้คืนรหัสผ่านด้วย **Security Question** (SHA-256 + Salt), และ Google OAuth
- รองรับการ Deploy บน Vercel (`vercel.json`) และกฎ Firestore (`firestore.rules`)

---

## 🚀 วิธีการใช้งานจากเครื่องหรือ Backup นี้
1. **เปิดจาก Desktop Shortcut:** ดับเบิลคลิกไอคอน **TypeMaster** บนหน้าจอเดสก์ท็อป (จะรันเซิร์ฟเวอร์และเปิดเบราว์เซอร์ที่ `http://localhost:5173/` ให้อัตโนมัติ)
2. **หรือรันจากไฟล์ ZIP:** แตกไฟล์ ZIP แล้วเปิด Terminal รัน:
   ```bash
   npm install
   npm run dev
   ```
   จากนั้นเปิดเบราว์เซอร์ไปที่ `http://localhost:5173/`
