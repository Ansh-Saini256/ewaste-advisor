# Rule review (R01-R12)

Purpose: show which rules come from published guidance and which are the team's own judgement, so nobody over-claims in the report or viva.

| Rule | Advice | Where it comes from | Status |
|------|--------|---------------------|--------|
| R01 | Safety problem: recycle via registered recycler, with warning | General battery-safety practice + registered-recycler routing (sources.md #3-#4) | Guidance-based; **verify** battery-safety wording with a reputable safety source |
| R02 | Under warranty: repair first | Waste hierarchy + producer responsibility (sources.md #8) | Guidance-based; verify |
| R03-R05 | Working device: resell, then donate, then recycle | Waste hierarchy; refurbishing/reuse support (sources.md #7) | Guidance-based; **the young/mid/old split is a team assumption** |
| R06, R08 | Young device with minor/major fault: repair | Waste hierarchy | Guidance-based; "young" is a team assumption |
| R07 | Old, minor fault: recycle unless repair costs under about 1/3 of replacement | **Team rule of thumb** | Not from regulation. Say so in the report; test with a repair shop owner |
| R09 | Mid-age, faulty: repair unless quote is over about 1/2 of replacement | **Team rule of thumb** | Not from regulation. Same as above |
| R10-R11 | Old/faulty or not-repairable: recycle via registered recycler | Sources.md #3-#6 | Guidance-based; verify |
| R12 | Not repairable, works: donate | Waste hierarchy | Guidance-based |

## Known limits (be honest about these in the viva)
- Individual households have no direct legal duty under the 2022 Rules according to the secondary sources, so the tool gives guidance, not legal advice.
- Resale value, repair prices and recycler locations differ by city. The tool does not know them.
- The tool cannot see the real device; it relies on the user's description.
- The device type list is not complete.
- Data-wipe advice is general; it is not a guarantee of secure erasure.

## How to change a rule
1. Edit the rule in `js/rules.js` (`RULES` table).
2. Add or update its Hindi text in `js/i18n.js` (same rule id).
3. Run `node tests/test_rules.js`; the coverage and Hindi tests will tell you if something is missing.
4. Commit with a message saying what changed and why.
