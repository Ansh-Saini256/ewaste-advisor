# E-Waste Advisor
Green-Computing & E-Waste Advisory Tool - 2026CSAE102 Technology and Sustainability (Bennett University), Milestone 2.
SDG 12 (Responsible Consumption and Production). Problem Bank: Section 5, #28.

Enter a device type, its age and its condition. The tool suggests **repair, resell, donate or recycle** and explains why in plain words.
No account, no server, nothing stored: all logic runs in the browser.

## Run
Open `index.html` in any browser. No install needed.

## Test
`node tests/test_rules.js` (Node 18+). 35 tests, including full rule coverage, safety and Hindi-completeness checks. Latest output is in `tests/test_output.txt`.

## Structure
- `js/rules.js` - device catalogue + rule table (R01-R12) + matching engine. Advice lives in data, not code.
- `js/i18n.js` - Hindi text (English / हिन्दी toggle on the page).
- `js/app.js` - form handling, language toggle and result display.
- `css/style.css` - responsive, light/dark theme.
- `tests/` - unit tests.
- `docs/` - screenshots, diagrams, `sources.md`, `rules-review.md`, `lifespan-assumptions.md`, `contribution-log.md`, `interview-questions.md`.

## Add a new rule or device
1. Edit `RULES` or `DEVICES` in `js/rules.js`.
2. Add the Hindi text in `js/i18n.js` (same rule id / device key).
3. Run `node tests/test_rules.js`. The coverage and Hindi tests show what is missing.

## Video
Progress video link: (add after upload)

## Team (GreenLoop)
Ansh Saini (S26CSEU3522), Aryan Bhati (S26CSEU3529), Shashank Sharma (S26CSEU3520), Gurpreet Singh (S26CSEU3495)

## Sources
E-Waste (Management) Rules, 2022 (India); waste hierarchy (reduce, reuse, repair, recycle). Rule wording must be checked against the official text before the final report.
