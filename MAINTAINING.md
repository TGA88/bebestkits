# ดูแล bebestkits (สำหรับผู้ดูแล kit)

repo นี้เก็บแค่ **ผลที่ build แล้ว** · source อยู่ใน repo ของแต่ละ kit (private) · ห้ามแก้ไฟล์ใน `plugins/` ตรง ๆ ให้แก้ที่ source แล้ว build ใหม่

## ออกรุ่นใหม่ของ plugin (เช่น brandkit)

1. ที่ repo source: ขยับ `VERSION` เพิ่มหัวข้อใน `CHANGELOG.md` แล้ว build (brandkit: `python3 tools/check.py` ต้องไม่มี FAIL แล้ว `python3 tools/build-skill.py`)
2. ที่ repo นี้:

   ```bash
   python3 tools/publish.py brandkit ../brandkit-design-system/dist/skill/brandkit-prototype
   ```

   script แทนที่โฟลเดอร์ skill ทั้งก้อน ตั้งเวอร์ชันใน `plugin.json` ให้ตรงกับ `VERSION` (Claude Code อ่านเวอร์ชันจากที่นี่ · ใน `marketplace.json` ไม่ใส่) และทำ `dist/<skill>.skill` กับ `dist/<plugin>-plugin.zip` ไว้แนบ release · ถ้าเนื้อหาเปลี่ยนแต่เวอร์ชันไม่ขยับ script จะไม่ยอม (ผู้ใช้จะไม่ได้รุ่นใหม่)
3. ตรวจ `git diff` แล้ว commit · tag · push · ทำ release ตามที่ script พิมพ์ออกมา:

   ```bash
   git add -A && git commit -m "brandkit 1.2.0"
   git tag brandkit-v1.2.0 && git push --follow-tags
   gh release create brandkit-v1.2.0 dist/brandkit-prototype.skill dist/brandkit-plugin.zip --title "brandkit 1.2.0" --notes "<ส่วนของ CHANGELOG รุ่นนี้>"
   ```

ผู้ใช้ได้รุ่นใหม่เมื่อ: Claude Code อัปเดต marketplace · เครื่องมืออื่นรัน `install.sh` ซ้ำ · Cowork/claude.ai อัปโหลด `.skill` จาก release

## เพิ่ม plugin ใหม่

```bash
python3 tools/publish.py <plugin> <โฟลเดอร์ skill ที่ build แล้ว> --description "<บอกว่าคืออะไร>"
```

plugin หนึ่งมีหลาย skill ได้ (รันซ้ำทีละ skill) · เวอร์ชันของ plugin = เวอร์ชันสูงสุดของ skill ในนั้น · แล้วเพิ่มแถวในตาราง "มีอะไรบ้าง" ของ README

## กติกา

- เนื้อหาใน repo นี้เป็น public: ห้ามมีชื่อลูกค้า ข้อมูลภายใน หรือ secret · ตรวจที่ repo source ก่อน build (brandkit: `tools/check.py banned`)
- skill ต้องใช้ได้ทุกเจ้า (มาตรฐาน Agent Skills) · ส่วนที่ใช้ได้แค่ Claude Code (hooks · commands · agents) ใส่ใน plugin ได้ แต่ `install.sh` ก๊อปไปแค่ skill
- push ขึ้น main ของ repo นี้ = แจกให้ผู้ใช้ทันที
