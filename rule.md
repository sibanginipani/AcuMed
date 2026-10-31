# 📜 AcuMed Contributor & Engineering Rules (`rule.md`)

> **Repository Governance, Branching Strategy & Contribution Guidelines**  
> *Applicable to all human contributors, engineers, and AI coding assistants working on the AcuMed repository.*

---

## 🎯 Purpose & Philosophy

AcuMed is a clinical decision support and multimodal patient triage platform designed for hospital healthcare environments. Because clinical software directly impacts patient safety, code quality, and legal compliance (DPDP Act 2023, ABDM, ISO 13485), **strict engineering discipline, full traceability, and rigorous review processes are mandatory**.

Every contributor—whether human developer, AI pair programmer, or automated agent—**must strictly adhere to the rules outlined in this document without exception.**

---

## 🛡️ The 5 Core Development Rules

### Rule 1: `Decisions.md` — Record *Why*, Not Just *What*
* **Principle**: Code shows *what* was implemented; `Decisions.md` records *why* that choice was made.
* **Requirements**:
  1. Every significant architectural, clinical, structural, or UX decision must be recorded in [Decisions.md](file:///A:/OneDrive/Documents/Very%20Important%20docs/Sibangini/Project/Minor%20Project/AcuMed/Decisions.md).
  2. Each entry must document:
     - **Decision ID & Title**: (e.g. `DEC-010: ...`)
     - **Context & Problem**: The exact problem or user need addressed.
     - **Options Considered**: Alternatives evaluated (Option A, Option B, etc.) along with pros and cons.
     - **Clinical & Technical Rationale**: Why the chosen option was selected and trade-offs accepted.
  3. Update the **Decision Index** table at the top of `Decisions.md`.

---

### Rule 2: `Flow.md` — Map Execution Across Files & Functions
* **Principle**: Architecture must remain transparent and easily navigated by all team members.
* **Requirements**:
  1. Any addition or modification to the execution lifecycle, state management, or component hierarchy must be documented in [Flow.md](file:///A:/OneDrive/Documents/Very%20Important%20docs/Sibangini/Project/Minor%20Project/AcuMed/Flow.md).
  2. Document how data and execution flow across:
     - File boundaries and component hierarchies.
     - State management and event buses (e.g. `clinicalStore.ts`, BroadcastChannel, WebSockets).
     - Clinical decision engines (intake trees, deterministic triage scorers, SOAP verifiers).
  3. Use clear ASCII flowcharts or Mermaid diagrams to visualize control and data transitions.

---

### Rule 3: Explicit Comments — Code Must Explain Itself
* **Principle**: Code should not merely run; it must explain its rationale and clinical intent inline.
* **Requirements**:
  1. Every major file, component, clinical rule, and state store must begin with an informative header comment describing its purpose, inputs, and clinical context.
  2. Complex logic (such as triage scoring algorithms, queue age-boosting, regex parsers, and data transformations) must include inline comments detailing *why* the calculation is designed that way.
  3. Never leave "magic numbers" or unexplained constants without clinical citation or rationale.
  4. Preserve documentation integrity: do not strip existing comments or docstrings unrelated to your changes.

---

### Rule 4: One Change Per Request — Small, Atomic & Traceable
* **Principle**: Large, sprawling modifications introduce regressions and make code reviews difficult.
* **Requirements**:
  1. Keep each request focused on **one specific feature, fix, or enhancement**.
  2. Changes must be atomic, modular, and easy to review, verify, or revert if necessary.
  3. Avoid sweeping refactors or unnecessary stylistic changes in files unrelated to the active task.

---

### Rule 5: GitHub Branching, Push Permission & Admin-Only Merge Policy

This is the **critical rule** governing git operations and collaboration:

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                       STRICT GITHUB WORKFLOW POLICY                         │
│                                                                             │
│  1. WORK IN FEATURE BRANCH  ──►  2. VERIFY LOCALLY (build & test)           │
│                                            │                                │
│  4. WAIT FOR USER "GO"      ◄──  3. REQUEST USER PERMISSION TO PUSH         │
│         │                                                                   │
│         ▼                                                                   │
│  5. PUSH TO FEATURE BRANCH  ──►  6. OPEN PULL REQUEST (Never directly merge)│
│                                            │                                │
│                                            ▼                                │
│                                  7. ADMIN MERGES TO MAIN                    │
└─────────────────────────────────────────────────────────────────────────────┘
```

#### 5.1 Mandatory User Permission Before Any Push
* **Zero Autonomous Pushes**: Never run `git push` autonomously.
* **Explicit "Go" Required**: You **must** present your completed work and local verification results to the user, and wait for their explicit permission (e.g. "go", "push it", "proceed with push") before executing any push command.

#### 5.2 Protected Root Branch (`main`)
* **Never Commit Directly to `main`**: All work must be carried out on a dedicated branch.
* **Never Push Directly to `main`**: Commands like `git push origin main` or pushing directly to the root branch are strictly prohibited.
* **Never Merge Directly into `main`**: Contributors and AI agents must never execute `git merge` into `main` or merge their own pull requests.

#### 5.3 Dedicated Feature / Fix Branches
* Always branch off an up-to-date `main` branch.
* Use clear, descriptive branch naming conventions:
  - `feature/<short-description>` (e.g. `feature/apple-ios-aesthetic-refinement`, `feature/patient-wallet`)
  - `fix/<short-description>` (e.g. `fix/triage-queue-ceiling`, `fix/language-fallback`)
  - `docs/<short-description>` (e.g. `docs/project-features-showcase`)

#### 5.4 Mandatory Local Verification Gate (Pre-Push)
Before requesting user permission to push, contributors must verify that the codebase is completely green:
1. **Typecheck**: `npx tsc -b` (must exit with code 0 and zero errors).
2. **Production Build**: `npm run build` (must successfully compile Vite chunks without build failures).
3. **Lint & Tests**: Run test suites (`npm test` / `pytest`) and ensure all checks pass.
4. **Visual & UI Verification**: For visual or frontend modifications, inspect the running application in the browser to ensure responsive alignment, aesthetic quality, and zero visual defects.

#### 5.5 Admin-Only Pull Request Merges
* **Policy**: The merge action to the `main` branch is **exclusively reserved for the repository Admin**.
* **Reasoning**:
  - Eliminates merge conflicts across concurrent feature developments.
  - Prevents breaking changes from corrupting the production-ready root branch.
  - Guarantees that every PR is audited for clinical safety and repository rule compliance before integration.
* **Procedure**: After pushing the feature branch with user approval, format and deliver the Pull Request link along with a clear summary of all modifications for the Admin's final review and merge.

---

## 🚦 Contributor Step-by-Step Lifecycle (Runbook)

Follow this exact workflow for every task, fix, or feature:

```
[Start Task]
     │
     ▼
Step 1: Check out a new descriptive branch:
        git checkout -b feature/<descriptive-name>
     │
     ▼
Step 2: Implement code following Rule 3 (explicit comments) & Rule 4 (atomic change).
     │
     ▼
Step 3: Run local verification:
        npx tsc -b
        npm run build
        (Verify UI in browser)
     │
     ▼
Step 4: Update documentation:
        - Add rationale entry to Decisions.md (Rule 1)
        - Update architecture / execution flow in Flow.md (Rule 2)
     │
     ▼
Step 5: Commit changes locally:
        git add <files>
        git commit -m "<type>(<scope>): <clear descriptive message>"
     │
     ▼
Step 6: STOP & REPORT to the user. Present:
        - Summary of changes made
        - Local verification results
        - Ask for explicit user verification and permission to push.
     │
     ▼
Step 7: Did the user say "go" / approve?
        ├── NO  ──► Wait for feedback / revisions. DO NOT PUSH.
        └── YES ──► Push feature branch:
                    git push -u origin feature/<descriptive-name>
     │
     ▼
Step 8: Deliver formatted PR link and modification log for repository Admin review.
        Leave PR merge action exclusively to the Admin.
```

---

## 🏥 Clinical & Safety Guardrails (AcuMed Specific)

In addition to standard coding rules, all AcuMed code must respect these clinical safety principles:

| Guardrail | Meaning in Practice |
| :--- | :--- |
| **Decision Support Only** | Never display an autonomous medical diagnosis or prescription. All suggestions require licensed clinician sign-off. |
| **No AI Inside Triage Scorer** | Clinical urgency rules live in plain, deterministic code (`packages/clinical-rules/`). LLMs are never used inside the triage scoring engine. |
| **Urgency Never Lowered by Software** | AI and algorithms may only raise urgency or flag for review. Only a human doctor or senior nurse can downgrade a tier, with a recorded reason. |
| **100% Provenance Citation** | Every claim in a generated clinical summary must link back to an atomic fact in the Fact Registry. |
| **Data Privacy & DPDP Act 2023** | Encrypt PII/PHI, require explicit consent before voice recording, purge raw audio after transcription sign-off, and maintain an immutable SHA-256 audit log. |

---

## ✅ Pre-Submission Checklist for Contributors

Before completing your turn or requesting push permission, confirm the following:

- [ ] **Branch**: Am I working on a dedicated `feature/...` or `fix/...` branch (NOT on `main`)?
- [ ] **One Change**: Is the change scoped strictly to the requested feature/fix?
- [ ] **Comments**: Does the new/modified code have clear, explanatory comments?
- [ ] **Decisions.md**: Is the decision and architectural rationale recorded?
- [ ] **Flow.md**: Is the execution flow mapped if components, routes, or events changed?
- [ ] **Typecheck**: Did `npx tsc -b` pass with 0 errors?
- [ ] **Build**: Did `npm run build` succeed?
- [ ] **No Autonomous Push**: Am I waiting for explicit user permission before running `git push`?
- [ ] **Admin Merge Reserved**: Have I left the PR merge action exclusively to the repository Admin?

---

*This file serves as the definitive engineering guideline for the AcuMed repository. All contributors are expected to know and respect these rules.*
