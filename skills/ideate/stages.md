# Stages: checklists (load only the section you are working)

## Frame the opportunity
- Overview: what it is, for whom and why it matters, in a few sentences a reader without context can follow.
- Problem and evidence: the current experience, what it costs the user, existing workarounds, and which parts are known (with evidence status) and which hypothesized.
- Participants: purchaser, user, beneficiary, operators or support staff with product responsibilities, and anyone else affected, when they differ.
- User stories (use cases): primary and secondary, prioritized by frequency, urgency, severity, existing alternatives and ease of validation.
- Motivations and adoption barriers for each participant.
- Impact sizing, where it applies: who is affected, how many, how often, and what it is worth or costs them, as ranges with stated assumptions and an evidence status for each number. No invented precision; if sizing would not change a decision, write "Not applicable: <reason>". Keep the historical baseline, the expected benefit and any projection apart, each labelled.
- Goals, non-goals and guardrails. Record the founder's hard requirements and domain expertise as guardrails (a binding stack requirement for the new build goes to Open questions, quoting the founder, not here); they outrank web sources.
- Success measures: how success will be assessed (Analytics and success measures, below), or `Not applicable: <reason>`.
- Initial hypotheses, each as a Hypothesis row in the Evidence table.

## Research the landscape
- Cover only the areas the open decision needs; the list below is a menu.
- Direct and indirect competitors, workarounds, adjacent products, open-source projects, commercial APIs and managed services, standards and regulations, pricing and business models, distribution approaches, public evidence of adoption and satisfaction.
- Use the offering table in research.md. Competitors can be partners or resale channels, not only threats; state what would differentiate the founder's product.
- Look for behaviour as evidence of demand (reviews over time, active communities, paid tiers that persist), and label what you find.
- End with a shortlist of at most three offerings the founder can test firsthand, chosen for access, cost and the founder's geography.
- Before recommending a build, check the founder's current tool (if any) and at least two alternative offerings against the goal, each with its evidence status; if you cannot find two alternatives, say so and ask the founder for any they know.
- If an existing offering already meets the goal, say so first and recommend adopting it; the plan can end there.

## Discover reusable assets
- Ask about and look for: repos, libraries, internal services, infrastructure, deploy and monitoring, prior experiments, suppliers, manufacturing, channels, domain expertise, a collaborator's prototype.
- Verify each claimed asset exists and is current (resolves, builds, version and security releases) before the plan depends on it.
- With repo access, read source, dependencies, docs and tests, not the description. Record file anchors.
- Classify each asset the product would use: Reuse unchanged / Reuse with adaptation / Replace / Build new / Defer.
- Reusing an asset is not sharing a running production service: when the product would share one, record that as a risk (what else fails if it fails) for the build plan, which designs the isolation.

## Compare solution approaches
- Two or three materially different approaches, drawn from: adopt an existing product, partner or resell, no-code or concierge, open-source integration, managed services, lightweight custom, fuller custom.
- Compare in one table: user experience, effort, security and privacy, reliability, operating cost, maintenance, scalability, platform dependency, compliance, reversibility.
- Recommend one, and name the evidence that would change it.
- Stay at the product level: name the existing products, services or assets an approach would adopt or reuse, and any new-build part only by category (for example "a booking page"), never a tech stack, framework, language, database, hosting or component design; the build plan chooses those. Heavy custom builds are a gated later option; start with the smallest approach over what exists.
- When rebuilding an existing system, its current behaviour is the baseline to match.
- When a complexity question can be settled by real usage data ("do we still need X?"), ask for the data before reasoning about it.

## Validate feasibility and risks
- List the assumptions that must hold; investigate the riskiest first.
- Technical capability (can it be done at all, with what exists or with a build); platform policies, terms and usage limits; device limits users would feel; security vulnerabilities; privacy; abuse scenarios; operational failure modes; legal and regulatory constraints; manufacturing and supplier constraints; long-term maintenance.
- Feasible, permitted, reliable and viable are four claims; status each one.
- Security: data minimization, who sees what, abuse and harassment paths, rate limits, revocation. Gate credentials, data leaving the system and recurring spend at the latest step that needs them, and say what each gate does not block.
- Test safely: live tests only with consenting test participants or the founder's own accounts.

## Design the experience
- For each participant, the minimum useful path: discovery, onboarding, core interaction, completion, error and failure states, privacy controls, accessibility, repeat use, organic acquisition, optional monetization.
- Write the chosen path into Proposed experience: the main journey, entry points, important states and recovery.
- Before handoff, consolidate there the rules a builder would otherwise guess, where they apply: eligibility and timing; what triggers each state change; confirmation and communication; which actions are optional and which required; duplicate submission and retry; expiry, cancellation, unavailable capacity and recovery; operator configuration and what a change does to people already in progress; existing behaviour that must stay unchanged. Mark each rule Agreed (a founder decision in the Decision register), Proposed (yours), or verified current behaviour (with its evidence status).
- When an ambiguous rule would change what gets built, first look for a settled answer in the plan file and sources; if there is none, ask only when the answer materially changes direction and no stated assumption will do, through one concrete scenario ("someone submits twice within a minute: one request or two?"), and never re-ask a settled one. Otherwise record a labelled assumption (Working assumptions) instead of asking.
- For every new surface, say how users find it.
- Lowest fidelity that answers the open question: a flow list, a wireframe, then an interactive mock. No high-fidelity design before the direction is agreed.
- Physical-digital: treat the object and the digital path as one system (where it lives, how it wears, how it is replaced, what happens when the link or service changes). Long-lived printed links need opaque permanent IDs, revocation, and a destination that can change without reprinting.
- Only promise in copy what the product actually does today.

## Analytics and success measures
- Every product ideation says how success will be assessed before any handoff or before it is called ready, or holds `Not applicable: <reason>`. Build on the success line under Goals without repeating it. Scale to the feature: a small idea gets one line naming the outcome and how it is seen; use a table only when several measures need definitions.
- Primary outcome and its journey: the required stages in order, ending at the outcome, and what counts as reaching each stage. An optional step is a side branch, measured on its own if at all, never a stage everyone must pass.
- Define each measure so two people would count the same thing: the counting unit (people, attempts and items are different units), numerator and denominator, and, where needed, the cohort (who is eligible to be counted, from when) and the observation window. Say how exclusions, duplicates, retries and attribution are handled.
- A few diagnostic measures and guardrails (what must not get worse), not a full metric catalogue.
- Baseline and target: each is Agreed (the founder's words), Proposed (labelled, with its reasoning) or not yet established. Never invent a baseline or a target; a missing number goes to Open questions with how it will be established.
- Material instrumentation gaps (what cannot be measured today) and privacy limits on what may be collected.
- Stay at the product level: suggested tracking names are labelled proposed; event schemas, pipelines, queries and dashboards are the build plan's; one that decides feasibility goes to Open questions as a technical unknown.
- Example (invented): a referral feature's journey is invite sent, invite accepted, first purchase by the invitee; resending an invite is a retry, not a stage; invites, accounts and purchases are different units.

## Economics and distribution
- Match the operating model to the founder's objectives: free service, community utility, one-time purchase, optional premium physical product, donations, subscription, bulk distribution, partnership. Do not assume subscription or venture scale.
- Estimate fixed infrastructure, variable cost per user or interaction, manufacturing and fulfilment, maintenance and support, acquisition cost, abuse cost exposure, long-term service obligations. Show assumptions; run sensitivity on the uncertain ones; set a cost ceiling (for example per 1,000 users).
- Frame cost questions against the real alternative (added cost vs doing nothing), and, when costs are per run, per run and per month at two frequencies, with a cap.
- Distribution inside the product: can existing users bring in new ones without hurting usability or trust? Tag outbound links from day one so acquisition can be measured.
- Partner channels: research the partners' actual platforms; pilot the lightest integration (embed or link) with a fallback; defer native integrations behind a demand gate.

## Product milestones
- A product milestone is a capability or user outcome becoming available ("members can list an item"), with its acceptance criteria (what the user can do when it is done), the user stories it covers and what it depends on (validation milestones, launch dependencies).
- An evidence threshold (adoption, return use over weeks) is a validation milestone's go/no-go, never a product milestone's acceptance criteria.
- Planning and review steps (a plan reviewed, research or a source inspection complete) are activities, never a product milestone.
- No dates the founder did not set. The order is a proposal, not approval to release part of the product.

## Validation milestones
- Validation milestones (`## Validation milestones` in the plan) test an uncertainty and name the decision it informs. They are not product milestones, and neither are execution phases (build work), which the build plan plans later. A validation milestone that ships something (an MVP, a pilot) names the product milestone it tests. A go on one that needs build work hands it off with that product milestone (in an older file, draft it as Proposed if absent, or ask which one it serves), limited to the work that experiment needs: it is not approval for wider scope, and the experiment's thresholds are its go/no-go, not build acceptance.
- Organize around uncertainties, not build phases. Typical: M0 problem and competitive validation, M1 technical or physical proof of concept, M2 functional MVP, M3 closed field pilot, M4 operational and demand validation, V1 public release. Adapt freely; run independent workstreams in parallel.
- Each milestone uses the template in templates.md and names the next smallest experiment.
- Prefer behavioural evidence (sign-ups that act, pilots that pay or return, repeated use) over stated interest.
- Size founder-dependent work to what the founder can actually do (a 20-item review, not 200).
- Demos for real prospects use real data, one page, no jargon; open questions labelled.
- Risky moves (a domain change, a public launch, a pricing change) sit behind an evidence gate with a written fallback.
- Skip monetization validation when monetization is not an objective.

## Completeness pass (before any handoff, and before calling the ideation ready)
A quick read of the whole file, not new research and not a build authorization. Fix or record each gap:
- A reader without context can follow Overview, Problem and Proposed experience.
- Goals, non-goals, scope, experience and rules agree with each other and with the Decision register.
- Analytics and success measures is present, or says `Not applicable: <reason>`.
- Product milestones are capabilities or outcomes with acceptance criteria, separate from validation milestones and from activities.
- Impact claims carry evidence statuses; projections are labelled as projections.
- Open questions separate founder decisions from technical unknowns and launch dependencies; each material one names its next action and what it blocks. A technical unknown goes to the build plan as Open, with its evidence status, never as verified.
- Founder decisions (Agreed, quoted), your proposals (Proposed) and verified current behaviour (with evidence status) can be told apart.
- Independent check: its status and what it covered (Log); material added after it, including fixes made in this pass, is named as not covered, and the handoff says so.
A missing number is not by itself a blocker. An undefined primary outcome or a contradictory product rule is resolved with the founder or explicitly bounded (an Open question saying what it blocks) before any handoff or calling the ideation ready. A bounded one that blocks the milestone being handed off stops that handoff until the founder resolves it. A small ideation passes with a line per section.
