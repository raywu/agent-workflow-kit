# Templates

## Master plan (docs/ideation/<slug>.md)
Keep it one self-contained file. Edit sections in place; append to Log. The top is a product requirements document (PRD): the problem space and what the product must achieve, with no chosen tech stack, framework, language, database, hosting or component design (the build plan chooses those). Its headings, Overview through Open questions and decisions, exist from the first write; one with nothing settled yet holds `Open: <question>`, and one that does not apply holds `Not applicable: <reason>` (a small, cheap or reversible idea keeps each to a line; adjacent short sections may share one heading that names both). Open questions and decisions is the PRD's working surface: the solution is worked out there with the founder, and an answered question moves to the Decision register. Name existing products, platforms, services and assets the founder already uses or owns where they matter (Reusable assets, Evidence, Guardrails); never choose, compare or recommend a stack or technology for the new build, and never record a stack preference: the build plan takes it from the founder's own words. A binding stack requirement the founder states for the new build goes in Open questions for the build plan, quoting the founder, not in Guardrails. Below the PRD, start with only Decision register and Log, and add a section when a stage first produces content for it; those sections (Validation milestones, Evidence, Reusable assets, Decision register, Execution checklist and the rest) support the PRD and do not repeat it. Product milestones (a capability or user outcome becomes available) are not validation milestones (an uncertainty tested, stage 8); Execution phases (build work) are planned later by draft-plan and never listed here. An older file keeps its headings, and each old heading counts as its PRD heading (Product thesis as Problem, Prioritized use cases as User stories, Architecture as Approach, Milestones as Validation milestones); add a missing PRD heading only when an edit writes under it, and leave the structure alone otherwise; nothing is migrated.

~~~markdown
# <Product> ideation plan
Updated: <YYYY-MM-DD> | Focus: <stage(s)> | Next: <one line>

## Immediate next actions
- Agent: <next step>
- Founder (pending): <setup, access, answers, tests only the founder can do>

## Overview
<what it is, for whom, and why it matters, in a few sentences a reader without context can follow>

## Problem
<the current experience, what it costs the user, existing workarounds, why now; what is known (with evidence status) and what is hypothesized>

## Goals and non-goals
<the outcome the product must achieve and how success will be seen; what it will not do>

## Participants
<purchaser, user, beneficiary, operators or support staff with product responsibilities, others, where they differ>

## User stories
<one per row, prioritized: "As a <participant>, I want <outcome> so that <value>"; or each participant's minimum useful path once the experience is designed>
| Story | Frequency | Urgency | Severity | Existing alternative | Ease of validation | Priority |

## Guardrails
<founder-set constraints and hard requirements; persistent>

## Proposed experience
<main journey, entry points, important states and recovery; then the rules a builder would otherwise guess (stages.md, Design the experience), each marked Agreed (founder decision), Proposed, or verified current behaviour; or `Not applicable: <reason>`>

## Impact sizing
<historical baseline, expected benefit and projections, each labelled as such: who is affected, how many, how often, what it is worth or costs them, as ranges with stated assumptions; or "Not applicable: <reason>">
| Measure | Range | Assumptions | Evidence status |

## Analytics and success measures
<how the success named under Goals is assessed, without repeating that line, scaled to the feature (stages.md, Analytics and success measures); a small feature needs only prose lines, and the table is for several measures that need definitions; or `Not applicable: <reason>`>
- Primary outcome and journey: <required stage> -> <required stage> -> <outcome> (optional steps are side branches, not stages)
| Measure | Definition (unit, numerator / denominator, cohort, window) | Exclusions, duplicates, retries, attribution | Baseline (status) | Target (status) |
- Baseline and target each say Agreed, Proposed or not yet established; never invented.
- Diagnostics and guardrails: <a few>
- Instrumentation gaps and privacy limits: <material ones only>

## Product milestones
<capabilities or user outcomes in the order they become available; never an activity such as a review or an inspection; no dates the founder did not set; the order is a proposal, not approval to release part of the product. Acceptance criteria say what the user can do when it is done; evidence thresholds (go/no-go) belong to validation milestones. Status: Proposed or Agreed, as in the Decision register>
| Milestone | What becomes available, to whom | Acceptance criteria (what the user can do when done) | Stories covered | Depends on (validation milestones, launch dependencies) | Status |

## Open questions and decisions
<what is still to be settled: founder decisions, technical unknowns (Open, with evidence status, never verified; the build plan resolves them) and launch dependencies; an answered question moves to the Decision register>
| Question | Kind | Why it matters | Who answers, next action | Blocks |

## Validation milestones
<added when stage 8 first produces one: one validation milestone block per milestone (template below), each with its go/no-go thresholds and decision>

## Competitive research
<offering table from research.md, plus the shortlist to test firsthand>

## Reusable assets
| Asset | Checked (how, date) | Classification | Shared running service? |

## Approach
<adopt, partner or build, at the product level: chosen approach, alternatives table, what evidence would change it>

## Security and privacy requirements

## Business and operating model
<model, cost estimates with assumptions, sensitivity, cost ceiling>

## Distribution strategy

## Evidence
| Claim | Status | Source and date | Note |

## Risks and blockers

## Prototypes
<created when the first mock exists>
| Link | Revision | Status | Approved by, when |

## Working assumptions
| Assumption | Basis | What would change it |

## Decision register
| Decision | Status | Rationale | Evidence | Revisit trigger |

## Execution checklist
- [ ] <item> (applies decision <n>; where applied so far)

## Log
- <YYYY-MM-DD> <what changed and why; which decisions it touched>
~~~

## Decision register rules
| Decision | Status | Rationale | Evidence | Revisit trigger |
|---|---|---|---|---|
| <what was decided> | Agreed / Proposed / Deferred / Rejected | <why; "supersedes <row>" if it replaces one> | <evidence, with status> | <what would change it> |

Status meanings and the lists kept outside the register: SKILL.md, "Decisions". Prototypes holds each mock's link and revision so a fresh session finds the approved one.

## Validation milestone
### <M-id> <name>
- Objective:
- Hypotheses being tested: <each with its current status>
- Activities:
- Deliverables:
- Dependencies:
- Estimated effort and cost: <figures with assumptions>
- Go/no-go thresholds: <marked "proposed" until measured; behavioural evidence preferred; never build acceptance>
- Go/no-go decision: <who decides; what go and no-go each trigger>
- Conditions for revisiting earlier decisions:
- Next smallest experiment if no-go:
