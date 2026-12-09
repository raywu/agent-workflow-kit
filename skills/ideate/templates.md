# Templates

## Master plan (docs/ideation/<slug>.md)
Keep it one self-contained file. Edit sections in place; append to Log. The top is a product requirements document (PRD): the problem space and what the product must achieve, with no chosen tech stack, framework, language, database, hosting or component design (the build plan chooses those). Its headings, Problem through Open questions and decisions, exist from the first write; one with nothing settled yet holds `Open: <question>`, and Impact sizing may hold `Not applicable: <reason>`. Open questions and decisions is the PRD's working surface: the solution is worked out there with the founder, and an answered question moves to the Decision register. Name existing products, platforms, services and assets the founder already uses or owns where they matter (Reusable assets, Evidence, Guardrails); never choose, compare or recommend a stack or technology for the new build, and never record a stack preference: the build plan takes it from the founder's own words. A binding stack requirement the founder states for the new build goes in Open questions for the build plan, quoting the founder, not in Guardrails. Below the PRD, start with only Decision register and Log, and add a section when a stage first produces content for it. An older file keeps its headings, and each old heading counts as its PRD heading (Product thesis as Problem, Prioritized use cases as User stories, Architecture as Approach); add a missing PRD heading only when an edit writes under it, and leave the structure alone otherwise; nothing is migrated.

~~~markdown
# <Product> ideation plan
Updated: <YYYY-MM-DD> | Focus: <stage(s)> | Next: <one line>

## Immediate next actions
- Agent: <next step>
- Founder (pending): <setup, access, answers, tests only the founder can do>

## Problem
<who has it, what it costs them today, existing workarounds, why now>

## Goals and non-goals
<the outcome the product must achieve and how success will be seen; what it will not do>

## Participants
<purchaser, user, beneficiary, others, where they differ>

## User stories
<one per row, prioritized: "As a <participant>, I want <outcome> so that <value>"; or each participant's minimum useful path once the experience is designed>
| Story | Frequency | Urgency | Severity | Existing alternative | Ease of validation | Priority |

## Guardrails
<founder-set constraints and hard requirements; persistent>

## Impact sizing
<who is affected, how many, how often, what it is worth or costs them: ranges with stated assumptions; or "Not applicable: <reason>">
| Measure | Range | Assumptions | Evidence status |

## Milestones
<the phases: one milestone block per milestone, below, each with acceptance criteria and a go/no-go>

## Open questions and decisions
<what is still to be settled with the founder; an answered question moves to the Decision register>
| Question | Why it matters | Who answers | Blocking? |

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
- Acceptance criteria: <thresholds marked "proposed" until measured; behavioural evidence preferred>
- Go/no-go decision: <who decides; what go and no-go each trigger>
- Conditions for revisiting earlier decisions:
- Next smallest experiment if no-go:
