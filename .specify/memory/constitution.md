<!--
Sync Impact Report
- Version change: N/A (template) → 1.0.0
- Modified principles:
  - [PRINCIPLE_1_NAME] → I. Strict Multi-Project & Workspace Isolation (NON-NEGOTIABLE)
  - [PRINCIPLE_2_NAME] → II. SOLID Architecture & Pluggable Abstractions
  - [PRINCIPLE_3_NAME] → III. DRY (Don't Repeat Yourself) & Single Source of Truth
  - [PRINCIPLE_4_NAME] → IV. Deterministic Resource Hygiene & Process Observability
  - [PRINCIPLE_5_NAME] → V. Automated Verification & Clean Code Standards
- Added sections:
  - Architectural & Security Constraints
  - Development Workflow & Quality Gates
- Removed sections: None
- Follow-up TODOs: None
-->
# SFaaS (SaaS AI Agent Orchestration Platform) Constitution

## Core Principles

### I. Strict Multi-Project & Workspace Isolation (NON-NEGOTIABLE)
Every registered project MUST be strictly isolated on disk and in execution state. Each project MUST own a dedicated base Git repository (`storage/projects/<project-slug>/repo`) and a dedicated worktrees directory (`storage/projects/<project-slug>/worktrees/<feature-branch>`). Projects MUST NEVER share a `.git` repository or working tree with other onboarded projects or with the SFaaS platform repository itself. Every concurrent agent task execution MUST run inside its own isolated `git worktree` and MUST deterministically remove and prune that worktree upon Pull Request creation, task cancellation, or unrecoverable failure.

### II. SOLID Architecture & Pluggable Abstractions
All application and worker modules MUST adhere to SOLID principles:
- **Single Responsibility (SRP)**: Each domain module (`WorktreeManager`, `SpecKitBootstrapper`, `TasksMdParser`, `TaskScheduler`, `HeartbeatMonitor`, `GitHostingService`) MUST have one well-defined responsibility and reason to change.
- **Open/Closed & Liskov Substitution (OCP/LSP)**: Agent CLI engines (`agy`, `mock`, and future CLI providers) and Git hosting modes (`github` vs. `local`) MUST implement strict, interchangeable TypeScript contracts (`AgentCliProvider`) so new providers can be added without modifying the orchestrator state machine.
- **Interface Segregation & Dependency Inversion (ISP/DIP)**: High-level orchestration workflows MUST depend on narrow abstractions rather than concrete subprocess or HTTP implementation details.

### III. DRY (Don't Repeat Yourself) & Single Source of Truth
Business rules, lifecycle state transitions, validation schemas, and database definitions MUST have a single canonical definition:
- The MySQL Drizzle schema (`src/db/schema.ts`) and shared domain libraries (`src/lib/`) MUST serve as the single source of truth across both the Next.js Web/API server and the standalone Node.js Background Worker daemon.
- Duplicating Git shell operations, status transition checks, or RBAC rules across API route handlers or UI components is strictly prohibited; shared logic MUST be extracted into reusable service functions.

### IV. Deterministic Resource Hygiene & Process Observability
Long-running AI agent subprocesses and temporary filesystem workspaces MUST be observable and leak-free:
- Every active agent execution MUST record its OS PID, active worktree path, and periodic heartbeat (`last_heartbeat_at`) in MySQL, and stream chronological output into `task_messages` and `agent_run_logs`.
- Teardown logic (`git worktree remove --force` and `git worktree prune`) MUST execute inside guaranteed cleanup paths (`try / finally` blocks and periodic stale-agent watchdog sweeps) so disk space and Git branch locks are never leaked.

### V. Automated Verification & Clean Code Standards
Code MUST be written with strict TypeScript type safety, explicit error boundaries, and deterministic testability:
- Core domain services (per-project worktree isolation, SpecKit `tasks.md` parsing, RBAC enforcement, and orchestrator state transitions) MUST be verifiable via automated unit and integration tests (`Vitest`) using local temporary repositories and mock CLI adapters without requiring external network dependencies.
- Functions and components MUST remain concise, readable, and free of dead code or magic constants.

## Architectural & Security Constraints

- **Database & Persistence**: MySQL 8.x with Drizzle ORM is the canonical persistence store for all users, projects, agents, feature requests, subtasks, conversation logs, and run telemetry.
- **Role-Based Access Control (RBAC)**: Every protected endpoint and action MUST enforce workspace role permissions (`admin` vs. `member`), ensuring only administrators can manage users, onboard/modify projects, or mutate the agent pool.
- **Credential Protection**: Project repository tokens (e.g., GitHub PATs) MUST never be exposed in plaintext API responses or logged into `task_messages` or `agent_run_logs`.

## Development Workflow & Quality Gates

- **Specification & Task Traceability**: All implementation work MUST map to explicit requirements and subtasks (`T001`..`T00N`) in `specs/<feature-id>/`.
- **Pre-Completion Verification**: Before marking a feature or subtask complete, TypeScript compilation, build checks, and automated tests MUST pass, and any temporary test worktrees MUST be cleaned up.

## Governance

This Constitution supersedes ad-hoc implementation shortcuts. All architecture plans (`plan.md`), task breakdowns (`tasks.md`), and code implementations MUST comply with the five Core Principles above—especially **Principle I (Strict Multi-Project & Workspace Isolation)** and **Principles II–III (SOLID & DRY)**.

Amendments to this Constitution require:
1. Updating `.specify/memory/constitution.md` via `/speckit-constitution`.
2. Incrementing the semantic version (`MAJOR` for breaking principle removals/redefinitions, `MINOR` for new principles or expanded mandates, `PATCH` for wording clarifications).
3. Verifying alignment across active `plan.md` and `tasks.md` artifacts.

**Version**: 1.0.0 | **Ratified**: 2026-11-12 | **Last Amended**: 2026-11-12
