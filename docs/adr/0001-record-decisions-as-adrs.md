# ADR-0001: Record decisions as ADRs linked to SPEC decision IDs

- **Status:** Accepted
- **Date:** 2026-12-11
- **Spec links:** SPEC §0 (ID rules), §5 (decision log)

## Context

`docs/SPEC.md` already has a decision log (`D-n`) with one line of rationale for each decision. Some decisions need more room than a table row: the options considered, the sources checked, and the consequences for code and process. The assignment also grades how decisions were made, so the reasoning has to be easy to find.

## Decision

- Decisions that affect structure, tooling or process get a short ADR in `docs/adr/`, named `NNNN-kebab-title.md`.
- Each ADR has: Status, Date, Spec links, Context, Decision, Consequences. Aim for 20–40 lines.
- The SPEC decision log stays the single list of decisions. An ADR expands one or more `D-n`. A new decision gets a new `D-n` in the SPEC first, so the traceability gate (G-3) still covers it.
- Facts about third-party tools (versions, APIs) cite the official source and the date checked.
- ADRs are never deleted. A replaced ADR gets status **Superseded by ADR-NNNN**.

## Consequences

- The SPEC tells you *what* was decided, and the ADR tells you *why*.
- Changing a decision means changing two files: the SPEC (with a change-log row) and the ADR.
