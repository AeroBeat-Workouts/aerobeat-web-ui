# Achievements critic input157 diagnosis

Date: 2026-12-09. Bead: aerobeat-web-ui-ibp. Producer baseline: f52f191203bf683b67b5adc53bda1b11142e37a0. Scope: achievements.js only, plus this record. Written before product edits.

## Exact observed failure

Inspected both original JPEGs in `/home/derrick/.dsh/projects/aerobeat/.review/home-v2-round3-20261204/critic-r2/shots/`: `157-home-v2-achievements-flat.jpg` (1600x1000, SHA256 a98702a01faba0b75d2a18a2f65e6acf689f89cf760105d960cbbb4dfaa46890) and `157-home-v2-achievements-vr.jpg` (1280x800, SHA256 f92ab35762268d827dd6ed620f39db7495772dfd0fc9cc0bd5c330b091a5b010). Supplied capture cohort: host72dd82e2 + kit3ae58c2.

Flat shows two inset rounded card faces with separate exterior glass rims; adjacent exterior rims touch. Both badges contain checks; First Steps is yellow and Aero grey. VR also shows the two rims and both checks, at a smaller projected size. Critic calls the latter a locked item. Pixels establish grey versus yellow, not actual earned/locked account truth. The screenshot's approximate12px report is not a measured spacing requirement.

These are historical host captures, not current-producer adoption or failure evidence. Contrary to the assignment's earlier source snapshot, the read-only mock file now imports the public screens export (screens-home-v2-utilities.js2,10,74). That source change establishes a current import, not that the historical gallery or a deployed build used it.

## Expected behavior

Each informational card should have its single authored rounded face within the enclosing native panel, not a separate panel glass shell. Preserve live geometry, profile floors, IDs, text, scrolling, input guards and lifetime. The mark for an earned versus locked achievement must reflect an explicit host fact. `selected` is only a linked/highlight state, explicitly not an earned fact in achievements-contracts.js3–8. Do not reinterpret it as completion or entitlement.

## Execution path

Current mock route home-v2-achievements calls achievements() in screens-home-v2-utilities.js70–75, maps two fixture records with selected/animate from route parameters, and mounts createAchievementsScreen via the public screens import. Its model supplies no earned or locked field.

Producer createAchievementsScreen -> install -> buildBody -> outer part(...v2-achievements-panel...) -> one part(...v2-achievement-ID...) per supplied row. bars.js35–37 defaults every part to kind:'panel' and a fillPanel canvas background. The card adds its own rounded palette.cardFill face at achievements.js60. kit.js460–465 allocates an exterior native glass slab for every panel (PANEL_FRAME_OUTSET per edge); plate parts do not enter this branch. Thus each card receives an unintended independent glass shell in addition to its own face. card.panel=panel does not change its kind or stop slab creation. panelFor also treats kind:'panel' as a separate plane before considering explicit ownership (kit.js379–382).

The badge painter at achievements.js61–63 chooses its fill from selected, then always strokes the check path. Updating selection redraws it, but there is no earned/locked input. The current host passes only selected/animate; its comment explicitly says the linked milestone is not granted to this account.

## Most likely root cause

Duplicate rim: demonstrated leaf allocation error. An informational child card uses the generic part helper's panel default instead of the existing kind:'plate',noMat:true convention used by sibling native rows/cards. The kit correctly implements the requested panel shell. The card's explicit face needs neither a second fillPanel nor an exterior slab. Both the source causal path and historical visible shell agree; current built output still needs verification.

Grey check: demonstrated unconditional check painting, but missing host state prevents a justified semantic correction here. It is not safe to equate !selected with locked. This is a host/model boundary gap, not permission to infer entitlement in this leaf.

## Ranked alternative hypotheses

1. Generic helper default produces the extra card frame: confirmed by allocation path; smallest owned correction is below.
2. Host supplies insufficient achievement facts: confirmed by current contract and adapter. This explains why this producer cannot correctly distinguish earned/locked, although historical host account facts remain unknown.
3. Caller mounts duplicate screen bodies: not established by these images; the current leaf deterministically allocates one card per ID and already requests its own unwanted shell. Test native unique parts/lifetime in the existing fixture rather than altering host lifecycle speculatively.
4. Shared kit globally adds a wrong rim: contradicted by its documented panel-versus-plate API. The enclosing panel and shared bars intentionally need native frames; no global patch is warranted.
5. Profile gap or world lighting problem: unrelated to the confirmed allocation error. No new minimum-gap rule or text/material token change follows from this diagnosis. Current VR floor25/BODY38 and already-unlit FS_TEX/FACE are retained.

## Why previous fixes failed

No previous fix for this bounded issue was attempted in this session or identified in the supplied Bead. Existing historical captures cannot establish that a later producer fix failed. Do not replay a speculative gap increase or hide the grey check by treating highlight as achievement truth.

## Unknowns

- Actual earned/locked facts for each historical/current account: host owner must supply authoritative display fields and define unknown display before an earned/locked correction. Parent owns contract/API; mock owner owns adapter.
- Current built flat/VR output: parent must build genuine public entry, then host owner must use normal adoption/build and capture equivalent states. Source import alone is not deployed adoption.
- Candidate/token parity/diff/metric/residual artifacts and physical/manual/installed outcomes remain missing/pending. No fidelity verdict is issued.

## Minimal reproduction

Construct the public presenter with one supplied achievement and the existing kit. Before correction, its child card is kind:'panel' and receives frameEntity/native glass slab even though its draw callback already paints the rounded face. Two cards make the unintended shells visibly compete. A plate child should not allocate a frameEntity. Independently, any selected:false record still strokes the check; that does not demonstrate that the record is locked.

## Proposed verification

Parent runs one genuine public-entry build immediately after the leaf correction and one focused pass in the existing native fixture. Across desktop/mobile/VR assert that the enclosing part remains panel while achievement children are plates with noMat:true, no independent glass slab, unchanged dimensions/IDs, informational target absence, supplied title/detail/highlight and existing flash semantics. Retain host publication/target identity, overflow clipping/chevrons, staged one-kit rollback and scoped removal tests. This discriminates wrong part kind from duplicate mounting or global kit behavior. Host owner then captures actual flat/VR route and compares the single-face result to the original cohort plus approved correction. For earned/locked, first publish explicit true/false/unknown host facts through an agreed contract; test separately from selected true/false, never invent that contract locally.

## Recommended smallest fix

Change only the achievement child's extra options from depth alone to `{kind:'plate',noMat:true,depth:1.72}`. Preserve its face painter, depth, dimensions, position, IDs, parent assignment, model, actions and all lifetime code. This prevents allocation of the unintended glass shell and redundant panel background without changing the enclosing panel or global kit. Do not patch the check yet: parent/host must first resolve explicit earned/locked display facts. No new art, design, account policy or service.

Nonblocking simplicity finding: generic part() defaults make a content-only child accidentally allocate full panel rendering/plane behavior. Existing explicit plate/noMat options are the simpler local solution; introducing another helper/API would add indirection for this one correction. Tradeoff: callers must continue choosing the right existing kind explicitly.

## Implemented correction and source checks

Applied only the recommended child options at achievements.js67: kind:'plate',noMat:true with the original depth1.72. No check-mark, geometry, gap, token, model, action or lifecycle edits. `node --check src/screens/menu/achievements.js` passed (exit0); tracked owned-file `git diff --check` passed. A separate owned-file whitespace scan includes this new untracked report. Parent owns public build/native QA; no duplicate suite, browser, server, child, background job or hardware was started here. The parent-owned main plan became dirty concurrently and was not edited by this worker; protected `:memory:.ses` is untouched.

## Debugging record

Problem: critic157 Achievements rims and grey check.
Observed symptom: adjacent exterior card glass rims; grey Aero check.
Root cause: card uses part() panel default; earned/locked display fact absent while check is unconditional.
Evidence: original157 flat/VR; achievements.js58–67; bars.js35–37; kit.js379–382,460–465; contract3–8; current mock utilities2,66–75.
Failed approaches: none identified; no prior product edit in this diagnosis.
Corrective action: content-only plate/noMat child; defer semantic check change to explicit host facts.
Verification test: scoped syntax/whitespace here; parent public build and existing focused native fixture; host actual candidate captures.
Related files/components: Achievements leaf, public model, native part helper/kit, mock utility adapter.
Remaining uncertainty: current built pixels, authoritative earned/locked values, fidelity artifacts and physical/manual/installed acceptance.

## Parent semantic resolution before further product edits

The parent read the contract and complete painter. `selected` is explicitly only highlight, yet the check is unconditional for every row. Missing achievement truth must not paint a success claim. The smallest compatible display contract is optional `earned?: boolean | null`: only explicit true paints the existing check; false, null and absent remain unconfirmed and omit it. This neither treats unselected as locked nor invents an earned outcome. The existing badge circle, highlight, animation request, card geometry and service ownership stay unchanged. The host may supply its real earned fact or leave it unknown; the presenter never computes it.

Before editing, the proposed correction is therefore: add that optional display fact, gate only the check path, and include the painted earned state in retained-card redraw comparison. Document the contract for the adapter owner. Verify true/false/null/absent independently of selected, including true-to-unknown updates with stable native identity. Keep all existing flash/scroll/cleanup tests and the enclosing panel/child-plate assertions. The early1246 public build passed41modules/71ms/292174bytes before this parent semantic correction; a genuinely affected build must follow it. Actual adapter facts, built screenshots and fidelity/physical review remain pending.
