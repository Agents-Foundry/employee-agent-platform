# Agents Foundry unified product program

Status: owner-authorized engineering program; production release remains NO-GO. This is a roadmap, not a declaration of implementation, design acceptance, or live readiness.

## Canonical boundaries

The six active repositories are the platform monorepo (identity, catalog, control plane, runtimes, governance), website (discovery and commercial information), documentation, prototypes (proposals only), pilot infrastructure and private smoke target. The 68 transferred public legacy repositories remain archived. Do not reactivate a duplicate product or import mock authentication, mock billing or simulated output into a production path. Preserve original license and provenance; review artwork rights before republishing.

First customer scope: governed engineering workforce. Five existing role identities (QA, frontend, backend, code reviewer, test automation) are the starting executable catalog. Legacy roles remain unqualified drafts until versioned skills, schemas, supported tools, policy, evaluations and real acceptance prove each role. Marketplace browsing does not authorize execution. Agent Studio authors draft packages; publication and installation must be separate permissioned actions. Billing entitlements must be server-side, never browser credit counters. Keep current deterministic policy and signed single-use grant boundary.

## Dependency-ordered closure plan

| Phase | Deliverable | Acceptance gate |
| --- | --- | --- |
| 1 | Complete archived source inventory | All 68 original repository IDs, archived state, exact commits and complete tree entries captured; missing or changed identity fails closed. |
| 2 | Extract reusable role definitions, prompt examples and UI/asset references | 55 distinct legacy manifests; hash-verified allowlisted text artifacts; no executable import; individual provenance and license/asset review before use. |
| 3 | Unified product scope | Engineering workforce first; roles and commercial features labelled by evidence; existing four prototype surfaces retained. |
| 4 | Architecture reconciliation | Preserve tenant RLS, signed manifests, control-plane authority, credential leases, sandbox and approval evidence; review ADRs and close only tested gaps. |
| 5 | Delivery and release ledger | Track AF-REL-01–10 and dependency PRs; no gate closed without its proof. |
| 6 | Core platform | Generic workspace and evidence retrieval, failure and recovery states, bounded model/tool execution; unit, integration and tenant-negative tests. |
| 7 | Marketplace and customer onboarding | Public discovery reads safe catalog metadata; authenticated install, version pinning, assignment and authorization; end-to-end and cross-tenant denial tests. |
| 8 | Agent Studio | Draft/validate/review/publish immutable blueprints through existing catalog contracts; separate publish authority, evaluation and rollback; no arbitrary tool execution. |
| 9 | Commercial capabilities | Server-authoritative entitlement, payment provider sandbox, signed/idempotent webhook, reconciliation, refunds and tax review; no live charging without verified configuration. |
| 10 | Production qualification | Same-SHA live proofs, real model quality, restore drill, independent security/privacy/accessibility review, operational support and explicit customer pilot acceptance. |

See [existing pilot gate register](../release/CONTROLLED-QA-PILOT-GATES-2026-11-09.md), [pilot readiness](pilot-readiness.md), [existing roadmap](roadmap.md) and [legacy audit](../legacy-audit/README.md). The existing release gates are authoritative; this program does not weaken them.

## Execution discipline

Use focused dependency-ordered PRs, fresh main and exact-head required checks, review repository rules and actual diffs, then verify post-merge CI. Keep independent review and product sign-off distinct from owner authorization to merge engineering changes. Do not deploy live infrastructure or charge customers solely because tests are green. Record blockers explicitly and continue independent work.
