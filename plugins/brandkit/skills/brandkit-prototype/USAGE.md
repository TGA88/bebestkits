# brandkit-prototype — คู่มือผู้ใช้

skill ที่ให้ agent (Claude Code · Cowork · Codex · Copilot · Cursor …) ทำหน้า prototype ของระบบหลังบ้าน / ERP ที่คลิกได้จริง ในแบรนด์ของลูกค้า · ขั้นตอนที่ agent ทำตามอยู่ใน [SKILL.md](SKILL.md) · ไฟล์นี้สำหรับคน

ต้องมี: Python 3 ในเครื่อง (agent ใช้รัน script ของ skill · ไม่ต้องติดตั้งอะไรเพิ่ม)

## ติดตั้ง

skill นี้แจกผ่าน [bebestkits](https://github.com/TGA88/bebestkits) (plugin ชื่อ `brandkit`):

| เครื่องมือ | วิธีติดตั้ง |
|---|---|
| Claude Code | `/plugin marketplace add TGA88/bebestkits` แล้ว `/plugin install brandkit@bebestkits` |
| Cowork · claude.ai | Customize > Plugins > Add > Add marketplace → `TGA88/bebestkits` → เลือก `brandkit` → Add |
| Codex · VS Code | `curl -fsSL https://raw.githubusercontent.com/TGA88/bebestkits/main/install.sh \| bash -s -- brandkit-prototype --tool codex` |
| Copilot | คำสั่งเดียวกัน ใช้ `--tool copilot` |
| เครื่องมืออื่นที่รองรับ Agent Skills | คำสั่งเดียวกัน ใช้ `--dest <โฟลเดอร์ skills ของเครื่องมือนั้น>` |

ไม่ใช้ marketplace: โหลด `brandkit-prototype.skill` (zip) จาก [Releases](https://github.com/TGA88/bebestkits/releases) แล้วแตกลงโฟลเดอร์ skills เช่น `unzip brandkit-prototype.skill -d ~/.claude/skills/`

ตรวจว่าติดตั้งแล้ว: Claude Code `/plugin` > Installed ต้องเห็น `brandkit` · เครื่องมืออื่นดูไฟล์ `VERSION` ในโฟลเดอร์ skill · เปิด session ใหม่ของ agent หลังติดตั้ง

## ใช้งาน

สั่ง agent เป็นภาษาธรรมดา ไม่ต้องเรียกชื่อ skill:

- "ทำ prototype หน้ารายการใบขอซื้อที่รออนุมัติ ใช้แบรนด์ sample"
- "ลูกค้าใหม่ สีหลัก #15803D ทำแบรนด์ให้ แล้วทำหน้าลงทะเบียนผู้ขาย"
- "แปลงหน้า customers.html นี้ให้เป็นแบรนด์ sample ข้อมูลเดิมต้องอยู่ครบ"
- "ทำ kanban board ติดตามคำขอซื้อ" (kit ไม่มี component นี้ agent จะทำเองตามแบรนด์ และบอกว่า dev ต้องทำอะไรในงานจริง)
- "ทำหน้าทบทวนให้ทีมธุรกิจตอบว่า prototype ถูกไหม" (ดู "เก็บความเห็นจากผู้ทบทวน" ด้านล่าง)

ได้อะไรในโปรเจกต์:

```
<project>/
├── brandkit/<แบรนด์>/    ไฟล์ของ kit ในแบรนด์นั้น (theme.css · ds.css · ds.js) — ห้ามแก้
├── brandkit/<แบรนด์>/spec/  ค่าของแบรนด์ที่ทำใหม่ (brand.md …) ไว้ build ใหม่
├── brandkit/ext.css      component ที่ agent ทำเอง (ถ้ามี) — แก้ได้
├── brandkit/VERSION      เวอร์ชันของ kit ในโปรเจกต์นี้
├── review/               รอบทบทวน (ถ้ามี): items.md · round-1/ · round-2/ …
└── *.html                หน้า prototype เปิดจากดิสก์ได้เลย
```

แบรนด์ของตัวเอง: บอกสีหลัก (อย่างน้อยหนึ่งสี) agent สร้างแบรนด์ในโปรเจกต์ให้ พร้อม `palette.html` ไว้ดูสีและ contrast · เปลี่ยนได้แค่ค่าของแบรนด์ (สี · ฟอนต์ · เงา) รูปร่างและการทำงานของ component มาจาก kit

## เก็บความเห็นจากผู้ทบทวน

ตอนจะเอา prototype ไปให้ทีมธุรกิจ ลูกค้า หรือผู้ใช้ยืนยัน ให้บอก agent ว่า prototype นี้จะให้ใครทบทวน หรือสั่งตรง ๆ ว่า "ทำหน้าทบทวน" แล้ว agent จะทำรอบทบทวนให้

1. agent เขียนข้อที่ต้องยืนยัน (กฎที่ทำ · สิ่งที่สมมติ · สิ่งที่แก้จากรอบก่อน) แล้วสร้าง `review/round-1/index.html`
2. zip ทั้งโฟลเดอร์โปรเจกต์ส่งให้ผู้ทบทวน · เขาแตกไฟล์แล้วเปิด `review/round-1/index.html` ในเบราว์เซอร์ ไม่ต้องติดตั้งอะไร
3. ผู้ทบทวนดูทีละหน้า กด "ถูกแล้ว" หรือ "ต้องแก้" พร้อมเขียนความเห็น ตอบข้อที่ต้องยืนยันด้วย "ใช่ / ไม่ใช่ / ไม่แน่ใจ" แล้วกด "ส่งความเห็น" จะได้ไฟล์ `feedback-<ชื่อ>.json` (ความเห็นบันทึกในเบราว์เซอร์ระหว่างทำ ปิดแล้วกลับมาทำต่อได้) · ส่งไฟล์ไม่สะดวก กด "คัดลอกเป็นข้อความ" แล้ววางในแชทแทนได้
4. เอาไฟล์ของทุกคนไปไว้ใน `review/round-1/` แล้วบอก agent ให้อ่าน agent จะสรุปว่าหน้าไหนต้องแก้ ข้อไหนตอบว่าไม่ใช่ และตรงไหนผู้ทบทวนเห็นไม่ตรงกัน ให้คุณตัดสินและยืนยันรายการแก้ก่อนลงมือ
5. แก้เสร็จ agent ทำ `round-2` ที่แสดงคำตอบของรอบก่อนไว้ข้างแต่ละหน้าและแต่ละข้อ

## อัปเกรด

**1. อัปเกรด skill**

| เครื่องมือ | วิธี |
|---|---|
| Claude Code | `/plugin marketplace update bebestkits` แล้ว `/plugin` > Installed > `brandkit` > Update now แล้ว `/reload-plugins` · หรือเปิด auto-update ที่ `/plugin` > Marketplaces > `bebestkits` |
| Cowork · claude.ai | marketplace ที่เพิ่มจาก claude.ai อัปเดตเอง |
| Codex · Copilot · อื่น ๆ | รันคำสั่ง `curl … install.sh …` เดิมซ้ำ (แทนที่โฟลเดอร์เดิมทั้งก้อน) |
| ติดตั้งจากไฟล์ `.skill` | ลบโฟลเดอร์เดิมแล้วแตกไฟล์ใหม่ (ไม่ให้มีไฟล์เก่าค้าง) |

เคยแตก `.skill` ไว้เองแล้วเปลี่ยนมาใช้ plugin: ลบตัวเก่าออก จะได้ไม่มีสองชุด เช่น `rm -rf ~/.claude/skills/brandkit-prototype`

ดูว่ามีอะไรใหม่: `CHANGELOG.md` ในโฟลเดอร์ skill

**2. อัปเกรดโปรเจกต์ที่ทำไว้แล้ว** — โปรเจกต์เก็บไฟล์ของ kit ไว้เอง จึงยังเป็นรุ่นเก่าจนกว่าจะอัปเดต · สั่ง agent ในโฟลเดอร์ของโปรเจกต์:

> "อัปเดต brandkit ของโปรเจกต์นี้เป็นเวอร์ชันล่าสุด"

agent รัน `update_project.py`: แบรนด์ที่มากับ skill ก๊อปใหม่ · แบรนด์ที่ทำเองสร้างใหม่จาก `spec/` · ไฟล์เดิมเก็บไว้ที่ `brandkit/.backup/` · ไม่แตะหน้า prototype และ `ext.css` · ตรวจทุกหน้าหลังอัปเดต แล้วบอกว่ามีอะไรเปลี่ยน

## มีปัญหา

- agent ไม่ใช้ skill: เปิด session ใหม่ · ตรวจ path ที่แตกไฟล์ · พูดถึง "prototype" หรือ "brandkit" ในคำสั่ง
- อยากได้ component ใหม่ใน kit หรือแบรนด์ที่มากับ skill: แจ้งผู้ดูแล brandkit
