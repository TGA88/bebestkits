# Review rounds

A review round is one page that the people the prototype is for open in a browser. They go through
every screen and answer the items to confirm. Their answers come back as files, and
`new_review.py --read` turns those files into a summary. Each round lives in its own folder, so
you can always see what was asked and what came back.

## Folder

```
review/
  items.md                  what to confirm in the next round (you write it)
  round-1/
    index.html              the review page (new_review.py)
    items.md                copy of the items this round asked
    feedback-<name>.json    one per reviewer (they send these back)
    summary.md              new_review.py --read review/round-1
  round-2/ …
```

The review page shows the project's own pages in frames, from `../../`. The project folder must
therefore travel whole: zip it, and the reviewer unzips it and opens `review/round-<N>/index.html`.
It works straight from disk, and from any web server that serves the folder. Answers are kept in
the reviewer's browser until they press Send, so they can stop and come back.

## Writing items.md

```markdown
## Changes since round 1
- The list has an Approver column (approvals.html)
- The minimum amount is now 100 baht (request.html)

## Rules from the requirement
- Users without edit rights do not see Add and Delete (approvals.html)
- The list shows 20 rows per page

## Assumptions
- An approved request cannot be edited; to change it, cancel it and make a new one (request.html)
- Attachments are at most 10 MB
```

- **Keep it short: about 15 items.** A long list gets skimmed. Put first what would cost the most
  if it is wrong (limits, who may do what, what happens after approval); leave out what the
  request said in so many words and what the reviewer sees at a glance on the page.
- **One fact per line, phrased so yes / no answers it.** "The minimum amount is 100 baht", not
  "Check the amount rules". When a line holds two facts, a "no" doesn't tell you which one is wrong.
- **Concrete:** numbers, names of fields and buttons, who can do what. The reviewer should not need
  the requirement document to answer.
- **The reviewers' language and words** (the document's terms), not the kit's or the code's.
- **Assumptions matter most.** Everything you decided because the request did not say, such as a
  limit, a default, who may delete or what happens after approval, goes here. These are the lines
  the reviewer is most likely to answer "no".
- **Link the page** with `(page.html)` at the end, so the reviewer can jump to it. `(page.html#id)`
  is allowed too.
- Indented lines continue the line above. Lines before the first `##` go into one group.
- **From round 2 on:** first a group with what you changed because of the last round, then every
  item that was answered no or not sure and is still open (rewritten if you changed it). Leave out
  items that everyone answered yes. The last round's answers show beside an item when its text is
  the same, so keep the text of an item you did not change.

## Making the round

```bash
python3 <skill>/scripts/new_review.py --project .                     # next round, all pages
python3 <skill>/scripts/new_review.py --project . --pages list.html form.html --title "Purchase requests"
python3 <skill>/scripts/new_review.py --project . --round 2 --force   # write round 2 again (answers already given are kept)
```

By default it takes every `.html` page in the project except `brandkit/` and `review/`,
`index.html` first. Pass `--pages` to choose the pages and their order, and leave out pages that
are not part of the flow. The page's language follows the first page's `<html lang>` (`--lang`
overrides it). The page uses the project's brand.

## Reading the feedback

```bash
python3 <skill>/scripts/new_review.py --read review/round-1          # every feedback-*.json there, writes summary.md
python3 <skill>/scripts/new_review.py --read ~/Downloads/feedback-Ann.json
```

The summary lists, in this order: pages that need a change, items answered no or not sure, what
some reviewers answered and others did not, other comments, general comments, what nobody
answered, then what everyone agreed with. Every page and item is in one of these lists. With
several reviewers, each answer carries its reviewer's name, and a line "not answered yet" names who
gave no answer, so you can see where they disagree or who still has to answer. Don't pick a side:
ask the user.

Check each comment against the page before you pass it on: open the page (or search its file) for
what the comment is about. A reviewer may praise or ask about something the page does not have
(a button that is not there), or a page may already say something that contradicts an item the
reviewers agreed with. Tell the user about each mismatch, with the page and what it shows.

If a reviewer could not send the file and pasted the text from "Copy as text" instead, read that
text the same way.

## feedback-<name>.json

```json
{
  "kind": "brandkit-review", "version": 1, "lang": "th",
  "project": "po-prototype", "title": "Purchase requests", "round": 1,
  "reviewer": "Ann, Purchasing", "submitted_at": "2026-12-08T09:30:00.000Z",
  "pages": [
    {"page": "approvals.html", "title": "Approvals", "status": "change", "comment": "Add an Approver column"}
  ],
  "items": [
    {"id": "3f9c2a1b", "group": "Rules from the requirement", "text": "The amount must be more than 0",
     "page": "request.html", "answer": "no", "comment": "At least 100 baht"}
  ],
  "general": "We also need an approval history page"
}
```

`status` is `ok`, `change` or `null` (not answered). `answer` is `yes`, `no`, `unsure` or `null`.
`id` is made from the item's text, so an item keeps its id (and the answers already given in a
browser) while its text stays the same.
