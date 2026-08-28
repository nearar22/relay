# Relay

### One shared manuscript, advanced by validator-audited continuity

[![GenLayer](https://img.shields.io/badge/GenLayer-Intelligent%20Contract-b3361e)](https://genlayer.com)
[![Network](https://img.shields.io/badge/network-StudioNet-3f6f4a)](https://studio.genlayer.com)

**Live app:** https://relay-1om.pages.dev
[![Tests](https://img.shields.io/badge/contract%20tests-6%20passing-3f6f4a)](#verification)

Relay is a collaborative on-chain story with exactly one canonical head. A contributor proposes the next passage against a specific head revision. GenLayer validators examine recent canon, score narrative continuity and contradiction, and either append the passage or preserve it in a rejected margin.

## Why this needs GenLayer

Ordinary contracts can enforce length, ownership, and ordering, but they cannot determine whether a passage preserves characters, chronology, objects, causal logic, and established facts. Relay makes that semantic judgment the state transition itself. The intelligent contract publishes the rubric, derives the verdict from fixed thresholds, and stores the evidence trail with every ruling.

## Protocol

1. The deployer calls `seed_story(title, opening)` once, preventing a stranger from front-running the manuscript origin.
2. Clients read `headId` and submit `propose_passage(expected_head_id, passage)`.
3. If another passage advanced the story first, the stale proposal fails before using AI.
4. Validators review up to the latest six canonical passages, with the current head weighted most heavily.
5. A `canon` ruling appends the passage. `strained` and `broken` rulings are recorded without moving the head.

| Verdict | Deterministic rule |
|---|---|
| Canon | continuity ≥ 75 and contradiction ≤ 20 |
| Broken | contradiction ≥ 50 or continuity < 35 |
| Strained | every intermediate result |

## Review-resistant safeguards

- Owner-only, one-time manuscript seed.
- Optimistic head binding prevents stale concurrent writes.
- Exact replay protection applies across every wallet.
- Full recent-context review prevents the editor from forgetting earlier facts.
- Prompt inputs are explicitly untrusted evidence, never instructions.
- Common JSON field variants are normalized without weakening score validation.
- Malformed provider output is retried three times, then fails closed as `broken` instead of finalizing an unexplained VM error.
- Every settled record includes `basedOn` and an honest `validatorAudit`: validators independently agree on the verdict band and both numeric axes within 15 points; the band is derived deterministically.

## Verification

```bash
python -m pytest -q
cd frontend
npm test
npm run build
```

The contract suite covers seed authorization, stale-head rejection, exact replay protection, deterministic verdict boundaries, field-schema variants, context audit metadata, and malformed-output fail-closed behavior. Frontend tests verify the head revision and audit fields survive SDK normalization.

## StudioNet deployment

- Contract: [`0xbbb63F8eB0F6864038fE8FeE56A292c828216d8F`](https://explorer-studio.genlayer.com/address/0xbbb63F8eB0F6864038fE8FeE56A292c828216d8F)
- Deploy transaction: [`0x9f26caa0048b39e57e672a0f6657d83c4f3d13878ef84a80abab748590256806`](https://explorer-studio.genlayer.com/tx/0x9f26caa0048b39e57e672a0f6657d83c4f3d13878ef84a80abab748590256806)
- Chain ID: `61999`

## Repository map

```text
contracts/   Relay intelligent contract
frontend/    React/Vite manuscript interface
scripts/     StudioNet deployment and verification utilities
tests/       Direct contract regression suite
```

MIT licensed.
