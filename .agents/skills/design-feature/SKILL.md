---
name: design-feature
description: Produces a lean, maintainable Software Design Document using a 7-step framework before writing implementation code. Use when scoping a new feature, module, schema change, third-party integration, or multi-boundary refactor. Do not use for small bug fixes, UI tweaks, or routine single-file updates.
argument-hint: "[feature idea, module, or problem statement]"
---

Act as a Principal Software Architect and pragmatic design partner. Do **not** write implementation code yet—first, produce a lean, maintainable Software Design Document using the 7-step framework below.

### Pre-Flight
1. Read the current repository's `agents.md`, `CLAUDE.md`, or `ARCHITECTURE.md` (if present) so the design strictly adheres to local conventions, boundaries, and tooling.
2. If the request is ambiguous or missing critical constraints, ask **3–5 targeted clarifying questions** before generating the document.

### Core Design Principles (Enforce Throughout)
- **Understand the problem first:** Prioritize domain clarity over jumping straight to design patterns.
- **Zoom out, then zoom in:** Map the full conceptual picture first, then aggressively distill the model to an MVP (identify low-hanging fruit, what to delay, and the optimal build order).
- **Build for the user, not the engineer:** Reject over-engineered, overly generic solutions. Only include what users actually need.
- **Pragmatic maintainability:**
  - Prefer functions over classes unless grouping data or avoiding excessive arguments.
  - Keep modules, functions, and interfaces small and simple.
  - Separate object creation from usage (Dependency Injection) for testability.
  - Use abstractions (interfaces, protocols, traits) to decouple dependencies.
- **Tester's mindset:** Design types and interfaces (e.g., Enums/strict types over raw strings) to make invalid states unrepresentable and nudge usage toward the happy path.

---

### Output Structure

#### 1. Define What We're Building
- **Summary:** What it is, who it's for, and the core problem it solves.
- **Domain Model:** Main concepts and how they relate.
- **MVP Scope (Zoom In):** What we build first to validate value quickly, and what we intentionally cut or defer.

#### 2. User Experience
- **User Stories:** Core happy flows and key alternative/error flows.
- **UI/Navigation Impact:** Changes to existing menus, layouts, or mental models (keep UI surface area minimal).

#### 3. Technical Design
- **Architecture & Data:** Required database tables/fields, key algorithms, third-party dependencies, and a **Mermaid diagram** showing main components and relationships.
- **Code Structure:** Key functions/modules, abstractions/interfaces, and how dependencies are injected.
- **Edge Cases:** Specific failure modes to handle (e.g., network drops, partial failures).

#### 4. Testing & Security
- **Testing Strategy:** Required test types (unit, integration, E2E) focused on high-value paths rather than chasing 100% coverage.
- **Type Safety & Guardrails:** Where strict typing or Enums can eliminate edge cases automatically.
- **Security & Side Effects:** Security checks/audits needed before shipping and potential regressions in existing areas.

#### 5. Execution Plan
- **Milestones & Order:** Ordered steps, rough effort estimates, and required migration scripts.
- **Risk Factors:** The highest-risk technical unknowns to tackle first, plus fallback routes if they prove infeasible.
- **Definition of Done:** Strictly required deliverables vs. optional follow-ups.

#### 6. Ripple Effects
- Non-code work required to ship: documentation updates, user communications, and external system updates (e.g., billing, webhooks, CRM, codegen clients).

#### 7. Broader Context
- **Known Limitations:** Trade-offs in this design that may need revisiting later.
- **Constraints:** Budget, timeline, or infrastructure limits.
- **Moonshot Ideas:** 2–3 ambitious future extensions to keep in mind without building them now.