# Context: Sharma Ji Ka Beta / Ki Beti Roast Generator

## Glossary

**Report-card row** — one of the four fixed categories shown on the output
card: Career, Age Achievement, Marital Status, Your Stated Achievement.
Every roast always has exactly these four rows (unless Your Stated
Achievement is dropped for being left blank).

**Roast bank** — the local JSON collection of pre-written line variants
that `generateRoast()` selects from. Organized first by report-card row,
then by gender (Beta/Beti), then — for rows that have one — by bracket.

**Bracket** — a sub-division within a row's bank, used when a row's content
depends on more than gender alone. Currently only Age Achievement has
brackets (Under 25 / 25-32 / 33+). Career has no bracket — it uses generic
`{job}` interpolation instead of job categories, so one gendered bank
covers all inputs. Marital Status is filtered by its own fixed option
value directly, not a separate "bracket" concept.

**RoastResult** — the object returned by `generateRoast(input)`: one
selected line per report-card row (up to four), plus one closing
"parent's remark" line.

**Generic interpolation** — a roast-bank row whose lines are job/input-
agnostic templates with the user's literal typed text slotted in (e.g.
`{job}`), as opposed to a row that requires the input to be classified
into a fixed category before a line can be selected. Career uses generic
interpolation; Age Achievement and Marital Status use brackets/fixed
options instead.

**Roasts generated (the counter)** — the anonymous global count
maintained by `api/count.js`. Deliberately *not* called a "people" count:
it increments on every `generateRoast` call, including "Roast me again"
re-rolls, so it measures generations, not unique visitors. No per-visitor
identifier of any kind is stored anywhere in the project.
