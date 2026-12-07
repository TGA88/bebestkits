"""Read the markdown-table spec files (colors.md, shadows.md, typography.md, brand.md)."""
import re


class SpecError(Exception):
    pass


def sections(md: str) -> dict:
    """Split markdown into {heading_path: [table rows]}. '## a' -> 'a', '### b' under it -> 'a/b'.
    Header rows are kept (first row); separator rows (|---|) are dropped."""
    out, h2, current = {}, None, None
    for line in md.splitlines():
        if line.startswith("## "):
            h2 = line[3:].strip()
            current = out.setdefault(h2, [])
        elif line.startswith("### "):
            current = out.setdefault(f"{h2}/{line[4:].strip()}", [])
        elif line.startswith("|") and current is not None:
            cells = [c.strip() for c in line.strip().strip("|").split("|")]
            if all(re.fullmatch(r":?-{3,}:?", c) for c in cells):
                continue
            current.append(cells)
    return out


def rows(sec: dict, key: str, head: list, optional: bool = False) -> list:
    """Body rows of the table under heading `key`, checked against `head`."""
    if key not in sec or not sec[key]:
        if optional:
            return []
        raise SpecError(f"missing section '## {key}' (with a table)")
    table = sec[key]
    if table[0] != head:
        raise SpecError(f"section '{key}' must start with header | {' | '.join(head)} |, got {table[0]}")
    body = table[1:]
    for r in body:
        if len(r) != len(head) or not all(r):
            raise SpecError(f"section '{key}': bad row {r}")
    return body


def table(head: list, body: list) -> str:
    lines = ["| " + " | ".join(head) + " |", "|" + "|".join("---" for _ in head) + "|"]
    return "\n".join(lines + ["| " + " | ".join(r) + " |" for r in body])
