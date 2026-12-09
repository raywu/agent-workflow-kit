# Research and reuse standards

## When to stop
Research until the open decision can be made, then stop. Budget: a reversible choice gets one quick check; a choice that commits money, time or the approach gets enough sources to show agreement or conflict. If two credible sources agree and nothing material conflicts, stop.

## Sources
- Prefer primary sources, official docs and actual source code; then independent reviews and customer experiences.
- For every source used: what it supports, its URL or repo file, its date or version, and whether it is a vendor claim or independent.
- Check that the product, feature and price actually match the use case and the founder's geography.
- Record retrieval dates for anything time-sensitive (prices, policies, availability).
- State plainly when no hands-on test was done.
- Never fabricate adoption figures, implementation details, prices or results. If you cannot reach a source, record "not accessed" and keep the claim at its current status. Inherited records follow "Inherited research" below.

## Offering table (one row per relevant offering)
| Offering | What it does | How it works | Who it serves | Pricing and availability (date) | Strengths | Weaknesses | Security and privacy | Worth learning from | Test / buy / integrate / reuse? |

## Inherited research
Records inherited from an earlier session or another person keep their recorded status only if you can reproduce a sample; otherwise mark them Hypothesis and say so. Never approve an inherited "verified" claim you have not re-checked.

## Reuse inspection (repo access)
1. Confirm the repo exists and is the one meant; note its current commit and dependency versions, including pending security releases.
2. Read the code paths that matter, the tests and the docs; anchor findings to files.
3. Classify each asset: Reuse unchanged / Reuse with adaptation / Replace / Build new / Defer, with one line of reason.
4. For anything running in production, separate code reuse from service sharing; record any sharing, with its credential and failure-propagation risks, for the build plan.
5. Status: what you read is Code reviewed; what runs in production per the founder is Hypothesis until observed (Documented only when there is documentation).

## Generating alternatives
Draw options from several categories, not one; check new options against the Rejected rows (SKILL.md, Decisions); when the founder asks for many ideas, keep a list of earlier ones and avoid repeats.
