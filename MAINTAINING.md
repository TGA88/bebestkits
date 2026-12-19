# ดูแล bebestkits (สำหรับผู้ดูแล kit)

repo นี้เก็บแค่ **ผลที่ build แล้ว** · source อยู่ใน repo ของแต่ละ kit (private) · ห้ามแก้ไฟล์ใน `plugins/` ตรง ๆ ให้แก้ที่ source แล้ว build ใหม่

## โครงสร้าง

kit หนึ่ง (brandkit · component-repo-kit · agentworks-kit …) แจกของได้สองแบบ:

| แบบ | อยู่ที่ | ทำด้วย | ผู้ใช้ติดตั้งด้วย |
|---|---|---|---|
| plugin (skill · command · agent · hook · ไฟล์ประกอบ) | `plugins/<plugin>/` ใน git | `tools/publish.py <plugin> <source> --kit <kit>` | `/plugin install <plugin>@bebestkits` · Cowork · `install.sh` (skill อย่างเดียว) |
| CLI (npm package) | ไฟล์แนบ release เท่านั้น ไม่อยู่ใน git | `tools/publish-cli.py <.tgz>` | `npm install -g <url ของ release>` |

```
.claude-plugin/marketplace.json   รายการ plugin ทั้งหมด · category = ชื่อ kit
plugins/<plugin>/                 plugin ละโฟลเดอร์ ไม่แบ่งโฟลเดอร์ตาม kit (ชื่อ plugin ต้องไม่ซ้ำข้าม kit)
  .claude-plugin/plugin.json      เวอร์ชันของ plugin อยู่ที่นี่ที่เดียว
  skills/<skill>/                 SKILL.md · VERSION · CHANGELOG.md · …
tools/  install.sh  .githooks/    เครื่องมือของ repo นี้
dist/                             ไฟล์แนบ release (ไม่เข้า git)
```

tag ของ release: `<plugin>-v<เวอร์ชัน>` หรือ `<cli>-v<เวอร์ชัน>` · ชื่อ plugin กับชื่อ CLI จึงต้องไม่ซ้ำกัน · kit ที่มีทั้ง plugin และ CLI (เช่น plugin ที่สั่ง `crk`) ให้คู่มือของ plugin บอกเวอร์ชัน CLI ที่ต้องใช้และคำสั่งติดตั้ง

## ตั้งค่าครั้งแรกหลัง clone

ทุกอย่างที่ push ขึ้น repo นี้เป็น public ทันที จึงมีด่านตรวจคำต้องห้ามสองชั้นและด่านอีเมล ต้องตั้งค่าเครื่องก่อน:

1. รายการคำต้องห้าม: `~/.config/bebestkits/banned.txt` (หรือ path ใน `$BEBESTKITS_BANNED`) · บรรทัดละหนึ่งคำ ไม่สนตัวพิมพ์เล็กใหญ่ · `#` คือหมายเหตุ · ใส่ชื่อบริษัท ลูกค้า โปรเจกต์ ระบบภายใน และชื่อตัวเอง · **ไฟล์นี้อยู่นอก repo เสมอ** คำต้องห้ามจะได้ไม่ถูก publish ไปด้วย
2. เปิด hook ก่อน push: `git config core.hooksPath .githooks`
3. อีเมลของ commit: ใช้อีเมล noreply ของ GitHub เท่านั้น (`git config user.email <id>+<user>@users.noreply.github.com` · ดู id ด้วย `gh api user --jq .id`) · ตั้งใน clone นี้ก่อน commit แรก · hook ไม่ยอม push commit ที่ใช้อีเมลอื่น และไม่ยอม push `refs/notes/*` (เครื่องมือบางตัว เช่น git-ai เขียน notes ที่มีอีเมลไว้)

ด่านตรวจ (`tools/scan.py`) หาคำในรายการ · อีเมลจริง (ยกเว้นตัวอย่างอย่าง `name@…` · `@example.com`) · path ในเครื่อง (`/Users/<ชื่อ>/` …) · เจอแล้วบอกไฟล์ บรรทัด และเลขข้อ ไม่พิมพ์คำออกมา
- `publish.py` ตรวจ skill ก่อนนำเข้า เจอแล้วไม่นำเข้า
- hook ตรวจทุก commit ที่จะ push (รวม commit กลางทาง เพราะ history ก็ public) เจอแล้วไม่ push · แก้ไฟล์แล้วต้องแก้ commit เดิม (`git commit --amend` หรือ `git rebase`) ไม่ใช่ commit ลบทับ
- ตรวจเองได้ทุกเมื่อ: `python3 tools/scan.py` (ไฟล์ในเครื่อง) · `python3 tools/scan.py --rev HEAD`

ถ้าหลุดขึ้นไปแล้ว: ลบหรือทำ repo เป็น private ทันที (Settings > Danger Zone) แล้วค่อยแก้ history · คนที่โหลดไปแล้วยังมีไฟล์อยู่ จึงต้องกันไว้ก่อน push

## ออกรุ่นใหม่ของ plugin (เช่น brandkit)

1. ที่ repo source: ขยับ `VERSION` เพิ่มหัวข้อใน `CHANGELOG.md` แล้ว build (brandkit: `python3 tools/check.py` ต้องไม่มี FAIL แล้ว `python3 tools/build-skill.py` · ได้ skill ที่ `dist/skills/<name>/` · ขั้นตอนทั้งหมดอยู่ใน skill ผู้ดูแล `release-brandkit` ของ repo นั้น)
2. ที่ repo นี้:

   ```bash
   python3 tools/publish.py brandkit ../brandkit-design-system/dist/skills/brandkit-prototype --kit brandkit
   ```

   script แทนที่โฟลเดอร์ skill ทั้งก้อน ตั้งเวอร์ชันใน `plugin.json` ให้ตรงกับ `VERSION` (Claude Code อ่านเวอร์ชันจากที่นี่ · ใน `marketplace.json` ไม่ใส่) และทำ `dist/<skill>.skill` กับ `dist/<plugin>-plugin.zip` ไว้แนบ release · ถ้าเนื้อหาเปลี่ยนแต่เวอร์ชันไม่ขยับ script จะไม่ยอม (ผู้ใช้จะไม่ได้รุ่นใหม่)
3. ตรวจ `git diff` แล้ว commit · tag · push · ทำ release ตามที่ script พิมพ์ออกมา:

   ```bash
   git add -A && git commit -m "brandkit 1.2.0"
   git tag -a brandkit-v1.2.0 -m "brandkit 1.2.0" && git push --follow-tags   # -a: push --follow-tags sends only annotated tags
   gh release create brandkit-v1.2.0 dist/brandkit-prototype.skill dist/brandkit-plugin.zip --title "brandkit 1.2.0" --notes "<ส่วนของ CHANGELOG รุ่นนี้>"
   ```

ผู้ใช้ได้รุ่นใหม่เมื่อ: Claude Code อัปเดต marketplace · เครื่องมืออื่นรัน `install.sh` ซ้ำ · Cowork/claude.ai อัปโหลด `.skill` จาก release

## เพิ่ม plugin ใหม่

source เป็นได้สองแบบ:

```bash
# skill ที่ build แล้ว (มี SKILL.md · VERSION · CHANGELOG.md) → plugins/<plugin>/skills/<skill>/
python3 tools/publish.py <plugin> <โฟลเดอร์ skill> --kit <kit> --description "<บอกว่าคืออะไร>"
# plugin ทั้งก้อน (มี .claude-plugin/plugin.json ที่มี version) → แทนที่ plugins/<plugin>/ ทั้งโฟลเดอร์
python3 tools/publish.py <plugin> <โฟลเดอร์ plugin> --kit <kit>
```

- plugin จาก skill: หนึ่ง plugin มีหลาย skill ได้ (รันซ้ำทีละ skill) · เวอร์ชันของ plugin = เวอร์ชันสูงสุดของ skill ในนั้น
- plugin ทั้งก้อน (เช่น plugin ของ component-repo-kit ที่มี standards/ หรือ commands/): เวอร์ชันมาจาก `plugin.json` ของ source · ขยับเวอร์ชันที่ source ทุกครั้งที่เนื้อหาเปลี่ยน
- `--kit` บันทึกเป็น `category` ใน `marketplace.json` · ชื่อ plugin ที่ kit อื่นใช้แล้ว script ไม่ยอม
- แล้วเพิ่มแถวในตาราง "มีอะไรบ้าง" ของ README (เรียงตาม kit)
- ทดลองก่อนด้วย `--dry-run`: บอกเวอร์ชันเก่า → ใหม่ และสแกนให้โดยไม่แก้อะไร

## ออกรุ่น CLI

1. ที่ repo source: ขยับ `version` ใน `package.json` แล้ว `npm pack` (ได้ไฟล์ `.tgz`)
2. ที่ repo นี้: `python3 tools/publish-cli.py <ไฟล์ .tgz>` · script แตกไฟล์ สแกนทุกไฟล์ในนั้น ไม่ยอมถ้า tag ของเวอร์ชันนี้มีแล้ว แล้วก๊อปไป `dist/<cli>-<เวอร์ชัน>.tgz`
3. tag · release ตามที่ script พิมพ์ · เพิ่มหรือแก้แถวในตาราง CLI ของ README (ใส่คำสั่ง `npm install -g` ที่ script พิมพ์ให้)

ไฟล์แนบ release ไม่ผ่าน hook ก่อน push · ต้องออกรุ่นผ่าน `publish-cli.py` (และ `publish.py`) เท่านั้น อย่า `gh release upload` ไฟล์ที่ไม่ได้สแกน

## กติกา

- เนื้อหาใน repo นี้เป็น public: ห้ามมีชื่อลูกค้า ข้อมูลภายใน หรือ secret · ตรวจที่ repo source ก่อน build (brandkit: `tools/check.py banned`) แล้วด่านตรวจของ repo นี้ตรวจซ้ำ · เจอคำใหม่ที่ไม่ควรหลุด ให้เพิ่มใน `banned.txt` ทันที
- skill ต้องใช้ได้ทุกเจ้า (มาตรฐาน Agent Skills) · ส่วนที่ใช้ได้แค่ Claude Code (hooks · commands · agents) ใส่ใน plugin ได้ แต่ `install.sh` ก๊อปไปแค่ skill
- push ขึ้น main ของ repo นี้ = แจกให้ผู้ใช้ทันที
- commit ด้วยอีเมล noreply ของ GitHub เท่านั้น (ตั้งตามข้อ 3 ของ "ตั้งค่าครั้งแรกหลัง clone")

## ย้ายไปแจกที่อื่นภายหลัง (เช่น เว็บที่มี login)

ของที่แจกเป็นไฟล์ธรรมดา: repo นี้ทั้งก้อน (`.tar.gz`) · `dist/*.skill` · `dist/*-plugin.zip` · ให้เว็บเสิร์ฟไฟล์ชุดเดียวกันได้เลย
- `install.sh --from <url ของ .tar.gz>` (หรือ `$BEBESTKITS_FROM`) · server ที่ต้อง login ส่ง header ผ่าน `$BEBESTKITS_HEADER` เช่น `Authorization: Bearer <token>`
- Claude Code เพิ่ม marketplace จาก URL หรือ git repo อื่นได้ · ขั้นตอน `publish.py` ใช้ต่อได้ เปลี่ยนแค่ปลายทางที่ upload
