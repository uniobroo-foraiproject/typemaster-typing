# 🤖 TypeMaster — Google AI Studio Export & Integration Guide

เอกสารนี้รวบรวมบริบทของโปรเจกต์ โครงสร้างสถาปัตยกรรม และโค้ดหลัก เพื่อให้คุณสามารถคัดลอก (Copy-Paste) หรืออัปโหลดไฟล์เข้าไปใน **Google AI Studio** แล้วสั่งให้ Gemini ช่วยต่อยอดฟีเจอร์ใหม่ๆ ได้ทันที

---

## 📌 1. System Prompt สำหรับตั้งใน Google AI Studio

คุณสามารถคัดลอกข้อความด้านล่างนี้ไปใส่ในช่อง **System Instructions** ใน Google AI Studio:

```markdown
คุณคือ Senior Full-Stack React & UI/UX Engineer ผู้เชี่ยวชาญด้าน TypeScript, Vite, Tailwind CSS v4 และ Web Audio API

กำลังทำงานกับโปรเจกต์เว็บแอปพลิเคชันชื่อ "TypeMaster" — แอปฝึกพิมพ์สัมผัสภาษาไทย (แป้นเกษมณี) และภาษาอังกฤษ (QWERTY)
ลักษณะของโปรเจกต์:
- Stack: React + Vite + TypeScript + Tailwind CSS v4 + Lucide Icons + Recharts
- Design Theme: Warm Ivory & Cozy Depth (โทนสีสว่างอบอุ่น สบายตา นวลตา ไม่แสบตา มีมิติเงา 3D)
- มาสคอต: "KeyMon" แป้นพิมพ์มอนสเตอร์สุดน่ารัก
- คีย์บอร์ดจำลอง: Virtual Keyboard รองรับการไฮไลท์ปุ่มเป้าหมาย, แถบสีนิ้วที่ถูกต้อง, และตรวจจับการกด Shift ตรงข้ามมืออัตโนมัติ
- เสียง: Web Audio API สังเคราะห์เสียงเคาะแป้นพิมพ์กลไก (Mechanical click) และเสียงเตือน
- ระบบข้อมูล: มี LocalStorage สำหรับ Guest/Offline Mode และพร้อมต่อ Firestore
- โหมดหลัก: หน้าแรก, บทเรียน 5 ระดับ (Home Row ถึง Full Keyboard), แบบทดสอบจับเวลา 1/3/5 นาที, หน้าวิเคราะห์จุดอ่อน (Weak Keys), แดชบอร์ดกราฟความเร็ว (Progress), และตารางอันดับ (Leaderboard)

แนวทางการตอบ:
- เขียนโค้ดที่สะอาด เป็น Type-Safe (TypeScript), ใช้ Tailwind CSS v4
- ให้ความสำคัญกับการพิมพ์ภาษาไทย (สระบน/ล่าง, วรรณยุกต์)
- รักษาความต่อเนื่องของธีม Warm Ivory และความน่ารักของน้อง KeyMon
```

---

## 📁 2. โครงสร้างไฟล์ทั้งหมดของโปรเจกต์ (File Tree)

```text
typing-app/
├── public/
│   └── mascot.png                     # รูปมาสคอตน้อง KeyMon
├── src/
│   ├── components/
│   │   ├── auth/                      # LoginForm.tsx, RegisterForm.tsx
│   │   ├── common/                    # Mascot.tsx (คอมโพเนนต์มาสคอตพร้อมกล่องคำพูด)
│   │   ├── keyboard/                  # VirtualKeyboard.tsx, Key.tsx
│   │   ├── layout/                    # Navbar.tsx
│   │   └── typing/                    # TextDisplay.tsx, TypingStatsBar.tsx
│   ├── context/
│   │   └── AuthContext.tsx            # Context จัดการสถานะผู้ใช้และเสียง
│   ├── data/
│   │   ├── englishLessons.ts          # บทเรียนภาษาอังกฤษ 5 ระดับ
│   │   ├── keyboardLayouts.ts         # แผนผังแป้นเกษมณี & QWERTY พร้อมสีนิ้ว
│   │   ├── thaiLessons.ts             # บทเรียนภาษาไทย 5 ระดับ
│   │   └── wordPools.ts               # คลังคำศัพท์สุ่มแบบทดสอบ
│   ├── hooks/
│   │   └── useTypingEngine.ts         # Hook หัวใจหลักของการตรวจจับการพิมพ์ WPM & Accuracy
│   ├── lib/
│   │   ├── firebase.ts                # การตั้งค่า Firebase (มี Fallback ปลอดภัย)
│   │   ├── sound.ts                   # สังเคราะห์เสียง Web Audio API
│   │   ├── storage.ts                 # บันทึกสถิติ LocalStorage + Firestore
│   │   └── utils.ts                   # คำนวณ WPM, ความแม่นยำ, จัดการเวลา
│   ├── pages/
│   │   ├── Home.tsx                   # หน้าแรก เลือกภาษา 🇹🇭 / 🇬🇧
│   │   ├── Leaderboard.tsx            # ตารางจัดอันดับความเร็ว
│   │   ├── LessonSelect.tsx           # หน้ารวมระดับบทเรียน
│   │   ├── Login.tsx / Register.tsx   # หน้าสมาชิก
│   │   ├── Practice.tsx               # หน้าฝึกพิมพ์บทเรียน
│   │   ├── Progress.tsx               # หน้ากราฟแดชบอร์ดความคืบหน้า
│   │   ├── Test.tsx                   # หน้าแบบทดสอบจับเวลา 1/3/5 นาที
│   │   └── TestResult.tsx             # หน้าสรุปคะแนนและวิเคราะห์ปุ่มที่พิมพ์ผิด
│   ├── types/
│   │   └── index.ts                   # TypeScript Interfaces ทั้งหมด
│   ├── App.tsx                        # ระบบ Router ทั้งหมด
│   ├── index.css                      # Tailwind v4, Sarabun, Prompt Fonts, Warm Theme
│   └── main.tsx                       # จุดเริ่มต้นของ React
├── package.json
├── vite.config.ts
└── start-dev.bat                      # สคริปต์ดับเบิลคลิกเปิดรันแอปทันที
```

---

## 💡 3. ตัวอย่าง Prompt ที่นำไปสั่งใน Google AI Studio เพื่อต่อยอด

### ไอเดียที่ 1: เพิ่มโหมด "AI Typing Story" (ให้ Gemini แต่งนิทานฝึกพิมพ์ตามระดับ)
> *"ต้องการเพิ่มฟีเจอร์ AI Story Mode ใน TypeMaster โดยให้ผู้ใช้เลือกธีม (เช่น ผจญภัย, ไซไฟ, นิทานตลก) แล้วเรียก Gemini API มาแต่งเนื้อเรื่องสั้นภาษาไทยความยาว 150 คำที่มีเฉพาะคำศัพท์ระดับง่าย/ปานกลาง เพื่อให้ผู้ใช้นำมาฝึกพิมพ์ ช่วยเขียน Component และฟังก์ชันเชื่อมต่อ API ให้หน่อย"*

### ไอเดียที่ 2: เพิ่มระบบจำลองการแข่งรถพิมพ์ดีด (Typing Race)
> *"อยากเพิ่มหน้า TypingRace.tsx ที่มีตัวการ์ตูนน้อง KeyMon วิ่งแข่งกับบอทตามความเร็ว WPM ที่ผู้ใช้กำลังพิมพ์แบบ Real-time ช่วยออกแบบและเขียนโค้ด Component นี้ให้เข้ากับโปรเจกต์เดิม"*

### ไอเดียที่ 3: เพิ่มตัวปรับระดับเสียง (Volume Slider) และเลือกเสียงแป้นพิมพ์
> *"ต้องการเพิ่มตัวเลือกเปลี่ยนเสียงแป้นพิมพ์ใน `sound.ts` ให้เลือกได้ระหว่างเสียง Blue Switch (คลิกดัง), Brown Switch (คลิกนุ่ม), และ Bubble Pop ช่วยอัปเดต SoundManager ให้หน่อย"*
