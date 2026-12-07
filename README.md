# bebestkits

kit สำหรับ AI agent จาก bebestdev: skill และ plugin ที่ใช้ได้กับ Claude Code · Cowork / claude.ai · Codex · Copilot และเครื่องมืออื่นที่อ่าน Agent Skills

*Skills and plugins for AI coding agents. Install with the commands below; each kit's own guide is inside its skill folder.*

## มีอะไรบ้าง

### plugin (skill · command · agent สำหรับ AI agent)

| kit | plugin | skill | ใช้ทำอะไร | คู่มือ |
|---|---|---|---|---|
| brandkit | `brandkit` | `brandkit-prototype` | หน้า prototype ของระบบหลังบ้าน / ERP ที่คลิกได้จริง ในแบรนด์ของลูกค้า | [USAGE.md](plugins/brandkit/skills/brandkit-prototype/USAGE.md) · [CHANGELOG](plugins/brandkit/skills/brandkit-prototype/CHANGELOG.md) |

brandkit ต้องมี Python 3 ในเครื่อง (skill ใช้รัน script · ไม่ต้องติดตั้งอะไรเพิ่ม)

### CLI (เครื่องมือ command line)

ยังไม่มี · CLI แต่ละตัวแจกเป็นไฟล์ `.tgz` ใน [Releases](https://github.com/TGA88/bebestkits/releases) (tag `<cli>-v<เวอร์ชัน>`) ติดตั้งด้วย Node.js:

```bash
npm install -g https://github.com/TGA88/bebestkits/releases/download/<cli>-v<เวอร์ชัน>/<cli>-<เวอร์ชัน>.tgz
```

อัปเดต: รันคำสั่งเดิมด้วยเวอร์ชันใหม่ · plugin ที่ต้องใช้ CLI จะบอกไว้ในคู่มือของมัน

## ติดตั้ง

**Claude Code**

```
/plugin marketplace add TGA88/bebestkits
/plugin install brandkit@bebestkits
```

หรือใน terminal: `claude plugin marketplace add TGA88/bebestkits` แล้ว `claude plugin install brandkit@bebestkits`

**Cowork · claude.ai · Claude desktop**

Customize > Plugins > **Add** > **Add marketplace** → ใส่ `TGA88/bebestkits` → เลือก `brandkit` → **Add**

ถ้าเพิ่ม marketplace ไม่ได้ (บางองค์กรปิดไว้): โหลด `brandkit-plugin.zip` จาก [Releases](https://github.com/TGA88/bebestkits/releases) แล้ว Customize > Plugins > Add > **Upload plugin**

**Codex · VS Code · Copilot · เครื่องมืออื่น**

```bash
curl -fsSL https://raw.githubusercontent.com/TGA88/bebestkits/main/install.sh | bash -s -- brandkit-prototype --tool codex
```

| `--tool` | ติดตั้งที่ |
|---|---|
| `codex` | `<project>/.agents/skills/` (Codex · VS Code) |
| `copilot` | `<project>/.github/skills/` |
| `claude` | `~/.claude/skills/` (Claude Code แบบไม่ใช้ plugin) |
| `claude-project` | `<project>/.claude/skills/` |
| `--dest <folder>` แทน `--tool` | โฟลเดอร์ skills ของเครื่องมืออื่น |

`<project>` คือโฟลเดอร์ปัจจุบัน หรือบอกด้วย `--project <folder>` · `--list` ดูว่ามี skill อะไรบ้าง · `--help` ดูตัวเลือกทั้งหมด · ต้องมี curl และ tar

หลังติดตั้ง: เปิด session ใหม่ของ agent แล้วสั่งงานเป็นภาษาธรรมดา เช่น "ทำ prototype หน้ารายการใบขอซื้อที่รออนุมัติ ใช้แบรนด์ sample"

## อัปเดต

| เครื่องมือ | วิธี |
|---|---|
| Claude Code | `/plugin marketplace update bebestkits` แล้ว `/plugin` > Installed > `brandkit` > **Update now** แล้ว `/reload-plugins` (terminal: `claude plugin marketplace update bebestkits` แล้ว `claude plugin update brandkit@bebestkits`) |
| Cowork · claude.ai | marketplace ที่เพิ่มจาก claude.ai อัปเดตเอง · ถ้าอัปโหลด zip ไว้ ให้อัปโหลดรุ่นใหม่ทับ |
| เครื่องมืออื่น | รันคำสั่ง `curl … install.sh …` เดิมซ้ำ (แทนที่โฟลเดอร์เดิมทั้งก้อน) |

ให้ Claude Code อัปเดตเอง: `/plugin` > Marketplaces > `bebestkits` > เปิด auto-update (marketplace ที่ไม่ใช่ของ Anthropic ปิดไว้เป็นค่าเริ่มต้น)

ดูว่ามีอะไรใหม่: CHANGELOG ของแต่ละ skill · โปรเจกต์ที่ทำไว้แล้วอาจต้องอัปเดตไฟล์ของ kit ด้วย (brandkit: สั่ง agent ว่า "อัปเดต brandkit ของโปรเจกต์นี้เป็นเวอร์ชันล่าสุด" · ดู USAGE.md)

**เคยติดตั้งแบบแตกไฟล์ `.skill` เองไว้ก่อน** แล้วเปลี่ยนมาใช้ plugin: ลบตัวเก่าออก จะได้ไม่มีสองชุด เช่น `rm -rf ~/.claude/skills/brandkit-prototype`

## ใช้รุ่นที่ระบุ

แต่ละรุ่นมี tag `<plugin>-v<เวอร์ชัน>` เช่น `brandkit-v1.1.0`:

- Claude Code: `/plugin marketplace add TGA88/bebestkits#brandkit-v1.1.0`
- install.sh: เพิ่ม `--ref brandkit-v1.1.0`
- ไฟล์ของแต่ละรุ่น: [Releases](https://github.com/TGA88/bebestkits/releases)

## ปัญหาและข้อเสนอ

เปิด issue ที่ repo นี้ · ผู้ดูแล kit: ดู [MAINTAINING.md](MAINTAINING.md)
