# Pre-Code Readiness Checklist

- **Status:** Approved
- **Last updated:** 2026-12-06
- **Phase:** N — Pre-code gate
- **Related:** [`readiness-report.md`](readiness-report.md), [`gap-analysis.md`](gap-analysis.md), [`decision-register.md`](decision-register.md)

> The gate that must be cleared before any application code is written.
>
> **Status values**
>
> | Status | Meaning |
> | --- | --- |
> | `COMPLETE` | The artifact exists and is consistent with the other artifacts |
> | `PARTIALLY COMPLETE` | It exists but has a known gap recorded below |
> | `PENDING APPROVAL` | It is finished but needs an owner decision to become binding |
> | `BLOCKED` | It cannot progress without something outside this milestone |
> | `NOT APPLICABLE` | It does not apply before code exists, or is deliberately excluded |
>
> **Nothing here has been executed, rendered, or validated by a tool.** Where a
> check required a tool, the status says so.

---

## 1. Documentation set

`AGENTS.md` §15 lists the required documents.

| ID | Item | Status | Evidence |
| --- | --- | --- | --- |
| `PC-001` | Project overview | COMPLETE | `01-project-overview.md` |
| `PC-002` | Software requirements specification | COMPLETE | `02-software-requirements-specification.md` |
| `PC-003` | Business rules in a dedicated document | PARTIALLY COMPLETE | Rules live in SRS §5; no `06-business-rules/` yet (`C-2`) |
| `PC-004` | System architecture | COMPLETE | `07-architecture/HLD.md`, `LLD.md` |
| `PC-005` | Architecture Decision Records | PENDING APPROVAL | 12 ADRs; 6 marked Proposed |
| `PC-006` | Database design | COMPLETE | `09-database/` (3 documents) |
| `PC-007` | API specification | COMPLETE | `10-api/README.md`, `openapi.yaml` |
| `PC-008` | User flows | COMPLETE | `08-diagrams/flowcharts`, `08-diagrams/sequence` |
| `PC-009` | Design system | PARTIALLY COMPLETE | `12-ui-ux/README.md`; tokens proposed, not approved |
| `PC-010` | Security plan | COMPLETE | `13-security/` (3 documents) |
| `PC-011` | Testing plan | COMPLETE | `14-testing/` (3 documents) |
| `PC-012` | Development roadmap | COMPLETE | `16-project-management/README.md`, `AGENTS.md` §18 |
| `PC-013` | Deployment plan | COMPLETE | `15-infrastructure/README.md` |
| `PC-014` | Development progress record | COMPLETE | `PROGRESS.md` §9 records this milestone; earlier milestone records preserved unchanged |

---

## 2. Discovery and scope

| ID | Item | Status | Evidence |
| --- | --- | --- | --- |
| `PC-015` | Vision, objectives, and success metrics | COMPLETE | `06-discovery/README.md` |
| `PC-016` | Feasibility analysis (technical, economic, operational, schedule) | COMPLETE | `06-discovery/README.md` §3–6 |
| `PC-017` | Legal and ethical analysis | COMPLETE | `06-discovery/README.md` §7, `12-ui-ux/README.md` §1 |
| `PC-018` | Risk register | COMPLETE | `RISK-001`–`RISK-018` |
| `PC-019` | Constraints register | COMPLETE | `CON-001`–`CON-008` |
| `PC-020` | MVP scope and MoSCoW | COMPLETE | `05-mvp-scope.md` |
| `PC-021` | Gap analysis of the pre-existing documentation | COMPLETE | `17-pre-code-review/gap-analysis.md` |
| `PC-022` | Decision register | COMPLETE | `17-pre-code-review/decision-register.md` (`OQ-001`–`031`) |

---

## 3. Architecture

| ID | Item | Status | Evidence |
| --- | --- | --- | --- |
| `PC-023` | High-level design | COMPLETE | `07-architecture/HLD.md` |
| `PC-024` | Low-level design per module | COMPLETE | `07-architecture/LLD.md`, 19 module sections plus common contract and cross-cutting |
| `PC-025` | Module boundaries and dependency rules | COMPLETE | `HLD.md` §6, `LLD.md` §1 |
| `PC-026` | Trust boundaries and data flow | COMPLETE | `08-diagrams/data-flow/README.md` |
| `PC-027` | Failure boundaries and degradation | COMPLETE | `HLD.md` §18 |
| `PC-028` | Architecture constraints register | COMPLETE | `AC-001`–`AC-010` |

---

## 4. Diagrams

| ID | Item | Status | Evidence |
| --- | --- | --- | --- |
| `PC-029` | Architecture diagrams | COMPLETE | `D-ARCH-01`…`09` + `D-DEPLOY-01` |
| `PC-030` | UML diagrams | COMPLETE | `D-UML-01`…`05` |
| `PC-031` | Data-flow diagrams | COMPLETE | `D-DFD-00`…`05` |
| `PC-032` | Business flowcharts | COMPLETE | `D-FLOW-01`…`30` |
| `PC-033` | Sequence diagrams | COMPLETE | `D-SEQ-01`…`14` |
| `PC-034` | State machines | COMPLETE | `D-STATE-01`…`07` |
| `PC-035` | Deployment diagrams | COMPLETE | `D-DEPLOY-01`…`02` |
| `PC-036` | Diagrams rendered and visually verified | BLOCKED | No Mermaid or PlantUML renderer installed; validation is structural only |
| `PC-037` | Diagram inventory and ID scheme | COMPLETE | `08-diagrams/README.md` |

---

## 5. Database

| ID | Item | Status | Evidence |
| --- | --- | --- | --- |
| `PC-038` | Conceptual and logical ERD | COMPLETE | `09-database/README.md` |
| `PC-039` | Column-level data dictionary | COMPLETE | `09-database/data-dictionary.md`, 24 application tables |
| `PC-040` | Constraint and index strategy | COMPLETE | `09-database/README.md` §5–7 |
| `PC-041` | Segment inventory design with worked examples | COMPLETE | `09-database/seat-inventory.md` |
| `PC-042` | Transaction boundaries per operation | COMPLETE | `09-database/README.md` §8, `11-algorithms/README.md` |
| `PC-043` | Migration plan | PARTIALLY COMPLETE | Rules defined; no migration files exist yet |
| `PC-044` | `btree_gist` availability confirmed on Neon | BLOCKED | No database provisioned; cannot verify |
| `PC-045` | Exclusion constraint verified by execution | BLOCKED | No schema; design reviewed only |

---

## 6. API

| ID | Item | Status | Evidence |
| --- | --- | --- | --- |
| `PC-046` | Endpoint catalogue with roles and validation | COMPLETE | `10-api/README.md`, 47 endpoints |
| `PC-047` | Machine-readable contract | COMPLETE | `10-api/openapi.yaml` (OpenAPI 3.1) |
| `PC-048` | Error code catalogue | COMPLETE | `10-api/README.md` §1.4 |
| `PC-049` | Idempotency and rate-limit contract | COMPLETE | `10-api/README.md` §1.6–1.7 |
| `PC-050` | OpenAPI validated by a schema tool | BLOCKED | No validator installed; `$ref` resolution checked manually |
| `PC-051` | Every endpoint traced to a page or a test | COMPLETE | `12-ui-ux/page-api-map.md`, `14-testing/rtm.md` |

---

## 7. Algorithms

| ID | Item | Status | Evidence |
| --- | --- | --- | --- |
| `PC-052` | Core algorithms specified | COMPLETE | `11-algorithms/README.md`, 16 algorithms |
| `PC-053` | Complexity stated with explicit assumptions | COMPLETE | `11-algorithms/README.md` §18 |
| `PC-054` | Concurrency scenarios enumerated | COMPLETE | `11-algorithms/README.md` §17 |
| `PC-055` | Every algorithm traced to a flowchart | COMPLETE | 8 inline, 8 by reference |

---

## 8. UI/UX

| ID | Item | Status | Evidence |
| --- | --- | --- | --- |
| `PC-056` | Information architecture and sitemap | COMPLETE | `12-ui-ux/README.md` §8–9, 30 routes |
| `PC-057` | Wireframe specification | COMPLETE | `12-ui-ux/wireframes.md`, 23 pages |
| `PC-058` | Page-to-API map | COMPLETE | `12-ui-ux/page-api-map.md` |
| `PC-059` | Accessibility specification | COMPLETE | `12-ui-ux/README.md` §7 |
| `PC-060` | Visual identity approved | PENDING APPROVAL | Palette and type are proposed (`AGENTS.md` §12.3) |
| `PC-061` | High-fidelity design | NOT APPLICABLE | External task, tracked in `12-ui-ux/README.md` §15 |
| `PC-062` | Usability testing | NOT APPLICABLE | Requires a running UI |

---

## 9. Security

| ID | Item | Status | Evidence |
| --- | --- | --- | --- |
| `PC-063` | Security architecture | COMPLETE | `13-security/README.md` |
| `PC-064` | Threat model with STRIDE and attack trees | COMPLETE | `13-security/threat-model.md`, 46 threats |
| `PC-065` | Security verification checklist | COMPLETE | `13-security/checklist.md`, 81 checks |
| `PC-066` | Every `SEC-###` requirement mapped to a control | COMPLETE | `13-security/README.md` trace column |
| `PC-067` | Controls verified by execution | BLOCKED | No code; all checks `NOT RUN` |
| `PC-068` | Secret handling policy and `.env.example` | COMPLETE | `.env.example`, `.gitignore`, `AGENTS.md` §9 |
| `PC-069` | No secret or credential in the repository | COMPLETE | Manual review; no `.env` present |

---

## 10. Testing

| ID | Item | Status | Evidence |
| --- | --- | --- | --- |
| `PC-070` | Test strategy and levels | COMPLETE | `14-testing/README.md` |
| `PC-071` | Test case catalogue | COMPLETE | `14-testing/test-cases.md`, 178 cases |
| `PC-072` | Requirements traceability matrix | COMPLETE | `14-testing/rtm.md` |
| `PC-073` | Mandatory coverage from `AGENTS.md` §13.2 addressed | COMPLETE | `14-testing/rtm.md` §2, resolves `H-7` |
| `PC-074` | Tests executed | BLOCKED | No runner and no database |

---

## 11. Infrastructure

| ID | Item | Status | Evidence |
| --- | --- | --- | --- |
| `PC-075` | Environment matrix | COMPLETE | `15-infrastructure/README.md` §1 |
| `PC-076` | Deployment topology | COMPLETE | `15-infrastructure/README.md` §2, `D-DEPLOY-01` |
| `PC-077` | Environment variable catalogue | COMPLETE | `15-infrastructure/README.md` §3 |
| `PC-078` | CI/CD pipeline design | COMPLETE | `15-infrastructure/README.md` §4 |
| `PC-079` | Backup, RPO, and RTO | PENDING APPROVAL | `OQ-028`; no restore drill |
| `PC-080` | Rollback and runbook | COMPLETE | `15-infrastructure/README.md` §9–10 |
| `PC-081` | Environments provisioned | NOT APPLICABLE | Post-code milestone M13 |

---

## 12. Project management

| ID | Item | Status | Evidence |
| --- | --- | --- | --- |
| `PC-082` | Milestone roadmap with entry and exit criteria | COMPLETE | `16-project-management/README.md` §3 |
| `PC-083` | Dependency graph and decision gates | COMPLETE | `16-project-management/README.md` §2, §8 |
| `PC-084` | Backlog with epics and tasks | COMPLETE | `16-project-management/backlog.md` |
| `PC-085` | Definition of Ready and Done | COMPLETE | `16-project-management/README.md` §4–5 |
| `PC-086` | Calendar or effort estimates | NOT APPLICABLE | Deliberately omitted; would be fabricated |

---

## 13. Governance and traceability

| ID | Item | Status | Evidence |
| --- | --- | --- | --- |
| `PC-087` | Rule-ID reconciliation (`C-2` / `OQ-023`) | BLOCKED | Requires editing `AGENTS.md`, a controlled document |
| `PC-088` | `AGENTS.md` records the delivered documentation map and the pre-code gate | COMPLETE | `AGENTS.md` §15.1–15.2 added, purely additive; still subject to owner ratification as a controlled document |
| `PC-089` | Documentation index updated with `06`–`17` | COMPLETE | `docs/README.md` |
| `PC-090` | Milestone numbering conflict resolved (`OQ-022`) | PENDING APPROVAL | Roadmap labels differ between `AGENTS.md` and `docs/README.md` |
| `PC-091` | Stack verified against `AGENTS.md` §3 | COMPLETE | `gap-analysis.md` §13 |
| `PC-092` | No application code created | COMPLETE | No `apps/`, `src/`, or `package.json` |
| `PC-093` | No dependencies installed | COMPLETE | No `node_modules/`, no lockfile |
| `PC-094` | No database created or migrated | COMPLETE | No `prisma/` directory |
| `PC-095` | Nothing committed, pushed, or deployed | COMPLETE | All new files untracked |
| `PC-096` | Internal links resolve | COMPLETE | Structural check recorded in the readiness report |
| `PC-097` | Duplicate rule definitions removed | PARTIALLY COMPLETE | SRS §5 remains the single source; a dedicated rules document is still missing |

---

## 14. Defect status from the gap analysis

| Defect | Resolution | Status |
| --- | --- | --- |
| `C-1` Overlap constraint omitted the partial predicate and stale release | Corrected in SRS §6.5; `ADR-0009`; `09-database/seat-inventory.md` | Resolved |
| `C-2` Rule-ID namespaces unreconciled | `OQ-023`; recommendation recorded | **Open** |
| `H-1` Hold expiry vs payment has no isolation rule | `ADR-0007`, `OQ-024`, `OQ-025`, algorithm 11 | Resolved in design |
| `H-2` Missing uniqueness invariants | `09-database/data-dictionary.md` unique and partial-unique indexes | Resolved in design |
| `H-3` PNR retry inside a transaction | Algorithm 10 retries outside the transaction | Resolved in design |
| `H-4` Mandatory controls marked "Should"; missing `SEC-021`/`023`/`025` | `13-security/README.md` §8, §5; RTM mapping | Resolved in design |
| `H-5` Idempotency contract incomplete | `10-api/README.md` §1.6, `idempotency_keys` table | Resolved in design |
| `H-6` Password reset in scope while email is deferred | `OQ-010`; deferred in the API contract | **Open** |
| `H-7` Mandatory test coverage not required by a requirement | `14-testing/rtm.md`, `14-testing/README.md` §7 | Resolved in plan |

---

## 15. Gate criteria

The gate opens only when:

1. Every `BLOCKED` item is either cleared or explicitly waived by the owner.
2. Every `PENDING APPROVAL` item has an owner decision recorded.
3. `C-2` and `OQ-023` are resolved, because traceability is the basis for every
   later review.
4. `OQ-024` and `OQ-025` are accepted, because they define correctness for the
   two riskiest operations.
5. No secret, real credential, or application code exists in the repository.

None of items 1–4 is satisfiable inside this milestone. The verdict is therefore
**CONDITIONALLY READY**, not **READY FOR OWNER APPROVAL**, unless the owner
accepts the open decisions as recommended defaults.

See [`readiness-report.md`](readiness-report.md) §18.
