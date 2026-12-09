# Stages: checklists (load only the section you are working)

## Frame the opportunity
- Concept and intended outcome; problem statement; existing workarounds.
- Participants: purchaser, user, beneficiary and anyone else affected, when they differ.
- Use cases: primary and secondary, prioritized by frequency, urgency, severity, existing alternatives and ease of validation.
- Motivations and adoption barriers for each participant.
- Goals, non-goals and guardrails. Record the founder's hard requirements and domain expertise as guardrails; they outrank web sources.
- Initial hypotheses, each as a Hypothesis row in the Evidence table.

## Research the landscape
- Cover only the areas the open decision needs; the list below is a menu.
- Direct and indirect competitors, workarounds, adjacent products, open-source projects, commercial APIs and managed services, standards and regulations, pricing and business models, distribution approaches, public evidence of adoption and satisfaction.
- Use the offering table in research.md. Competitors can be partners or resale channels, not only threats; state what would differentiate the founder's product.
- Existence of competitors is not demand. Look for behaviour (reviews over time, active communities, paid tiers that persist), and label what you find.
- End with a shortlist of at most three offerings the founder can test firsthand, chosen for access, cost and the founder's geography.
- If an existing offering already meets the goal, say so first and recommend adopting it; the plan can end there.

## Discover reusable assets
- Ask about and look for: repos, libraries, internal services, infrastructure, deploy and monitoring, prior experiments, suppliers, manufacturing, channels, domain expertise, a collaborator's prototype.
- Verify each claimed asset exists and is current (resolves, builds, version and security releases) before the plan depends on it.
- With repo access, read source, dependencies, docs and tests, not the description. Record file anchors.
- Classify each component: Reuse unchanged / Reuse with adaptation / Replace / Build new / Defer.
- Reusing source code is not sharing a running production service: decide isolation, separate credentials, operational dependencies and failure propagation explicitly.

## Explore solution architectures
- Two or three materially different approaches, drawn from: adopt an existing product, partner or resell, no-code or concierge, open-source integration, managed services, lightweight custom, fuller custom. Do not re-propose a Rejected option unless its revisit trigger fired.
- Compare in one table: user experience, effort, security and privacy, reliability, operating cost, maintenance, scalability, platform dependency, compliance, reversibility.
- Recommend one, and name the evidence that would change it.
- Put modular boundaries around uncertain or replaceable dependencies. Heavy architecture is a gated later option; start with the smallest interface over what exists.
- When rebuilding an existing system, its current behaviour is the baseline to match.
- When a complexity question can be settled by real usage data ("do we still need X?"), ask for the data before reasoning about it.

## Validate feasibility and risks
- List the assumptions that must hold; investigate the riskiest first.
- Technical capability; API limits and platform policies and terms; storage, browser and mobile limits; security vulnerabilities; privacy; abuse scenarios; operational failure modes; legal and regulatory constraints; manufacturing and supplier constraints; long-term maintenance.
- Feasible, permitted, reliable and viable are four claims; status each one.
- Security: data minimization, who sees what, abuse and harassment paths, rate limits, revocation. Gate credentials, data leaving the system and recurring spend at the latest step that needs them, and say what each gate does not block.
- Test safely: live tests only with consenting test participants or the founder's own accounts.

## Design the experience
- For each participant, the minimum useful path: discovery, onboarding, core interaction, completion, error and failure states, privacy controls, accessibility, repeat use, organic acquisition, optional monetization.
- For every new surface, say how users find it.
- Lowest fidelity that answers the open question: a flow list, a wireframe, then an interactive mock. No high-fidelity design before the direction is agreed.
- Physical-digital: treat the object and the digital path as one system (where it lives, how it wears, how it is replaced, what happens when the link or service changes). Long-lived printed links need opaque permanent IDs, revocation, and a destination that can change without reprinting.
- Only promise in copy what the product actually does today.

## Economics and distribution
- Match the operating model to the founder's objectives: free service, community utility, one-time purchase, optional premium physical product, donations, subscription, bulk distribution, partnership. Do not assume subscription or venture scale.
- Estimate fixed infrastructure, variable cost per user or interaction, manufacturing and fulfilment, maintenance and support, acquisition cost, abuse cost exposure, long-term service obligations. Show assumptions; run sensitivity on the uncertain ones; set a cost ceiling (for example per 1,000 users).
- Frame cost questions against the real alternative (added cost vs doing nothing), and, when costs are per run, per run and per month at two frequencies, with a cap.
- Distribution inside the product: can existing users bring in new ones without hurting usability or trust? Tag outbound links from day one so acquisition can be measured.
- Partner channels: research the partners' actual platforms; pilot the lightest integration (embed or link) with a fallback; defer native integrations behind a demand gate.

## Validation milestones
- Organize around uncertainties, not build phases. Typical: M0 problem and competitive validation, M1 technical or physical proof of concept, M2 functional MVP, M3 closed field pilot, M4 operational and demand validation, V1 public release. Adapt freely; run independent workstreams in parallel.
- Each milestone uses the template in templates.md and names the next smallest experiment.
- Prefer behavioural evidence (sign-ups that act, pilots that pay or return, repeated use) over stated interest.
- Size founder-dependent work to what the founder can actually do (a 20-item review, not 200).
- Demos for real prospects use real data, one page, no jargon; open questions labelled.
- Risky moves (a domain change, a public launch, a pricing change) sit behind an evidence gate with a written fallback.
- Skip monetization validation when monetization is not an objective.
