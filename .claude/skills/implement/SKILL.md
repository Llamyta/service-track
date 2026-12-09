---
name: implement
description: Implement a ticket from the tickets/ folder end to end - read the ticket and project docs, implement it on its own branch, review the result against CLAUDE.md conventions, format, run checks and tests, then wait for user approval before committing, pushing and opening a pull request.
argument-hint: "[TICKET] [description]"
disable-model-invocation: true
---

# Implement a ticket

Arguments: `$ARGUMENTS`

- The first word is the ticket id (for example `SETUP-01`). Match it case-insensitively.
- Anything after it is an optional description from the user: extra context, constraints or scope notes for this run. It refines the ticket; it never overrides `docs/requirements.md` or `CLAUDE.md`. If the two conflict, ask.

The project rules live in `CLAUDE.md`, the docs in `docs/`, and the ticket workflow in `tickets/README.md`. Read them instead of relying on memory, because they change over time and they are the source of truth. This skill only adds the order of work and the approval gate.

Talk to the user in the language they use (this project's user writes in Spanish). Code, commits and PRs stay in English, as `CLAUDE.md` requires.

## 1. Load the ticket

1. If no ticket id was given, list the tickets in `tickets/` with their status and ask which one to implement. Stop until the user answers.
2. Find `tickets/<ID>-*.md`. If it doesn't exist, list the available ids and stop.
3. Read the ticket: description, tasks, acceptance criteria and its "Depende de" line.
4. If its status is already `DONE`, ask before redoing it.
5. Check its dependencies. If any dependency is not `DONE`, tell the user which ones and ask whether to continue anyway. Implementing on top of missing work usually means redoing it later.

## 2. Read the context

Read `CLAUDE.md` and `tickets/README.md` in full, then the docs the ticket references (`docs/requirements.md`, `docs/architecture.md`, `docs/data-model.md`, the relevant ADRs in `docs/decisions/`). Read the existing code the ticket touches before changing it, so new code matches what is already there.

If the ticket creates or changes any interface (pages, components, styles, copy), also read `docs/design.md` and load the `frontend-design` skill. `docs/design.md` is the project's fixed design direction: where the skill and the document disagree, the document wins, because it is the brief.

If something in the ticket is unclear, or contradicts the docs, ask before writing code. `CLAUDE.md` forbids inventing business rules, and a wrong guess costs more than a question.

## 3. Prepare the branch

1. Run `git status`. If there are uncommitted changes that don't belong to this ticket, stop and ask what to do with them; never discard them.
2. The branch name is the ticket id and nothing else, written exactly as in the ticket's `id` field (for example `SETUP-01`), as `tickets/README.md` describes.
3. If that branch already exists (`git branch --list '<ID>'`), switch to it and continue from where it was left.
4. Otherwise update `main` (`git switch main && git pull`) and create it: `git switch -c <ID>`.
5. Set the ticket's `status` to `IN_PROGRESS`. This change goes into the final commit together with the work, as `tickets/README.md` says.

## 4. Plan

If the ticket touches more than one module, `CLAUDE.md` requires a plan and approval before writing code: present a short plan (files to create or change, approach, open questions) and wait for the user's answer. For a ticket confined to one module, state the plan in a few lines and continue.

## 5. Implement

Work through the ticket's tasks in order and tick each checkbox (`- [x]`) in the ticket file as you finish it.

- For logic in `domain/`, write the tests first from the examples in `docs/requirements.md`, then the implementation. This is how `CLAUDE.md` wants domain code built, and it catches misreadings of the rules early.
- Add only the dependencies the ticket or `CLAUDE.md` → Stack allows. For anything else, ask first and explain why it's needed.
- Stay inside the ticket's scope. If you notice something else worth fixing, mention it in the report instead of doing it, so the PR stays reviewable.
- Never edit `docs/requirements.md` unless the user or the ticket asks. If the change needs a requirement that isn't there, ask before writing it.
- Keep the documentation in sync. Whenever the change makes a doc stale, update it in the same branch, and before the code when it changes how the app behaves (`CLAUDE.md` → Git y flujo de trabajo). A ticket that doesn't list doc tasks still needs this. Check at least:
  - `docs/architecture.md`: new or moved files in the folder tree, layers, routes, data flow.
  - `docs/data-model.md`: types, fields, `localStorage` keys, validations.
  - `docs/design.md`: tokens, layout, components, copy and motion rules.
  - `README.md`: features, commands, requirements, setup and deployment.
  - `docs/testing.md`: test steps or results that the change affects.
  - `CLAUDE.md`: the folder structure, commands or stack, if they changed.
  - The ticket itself, and any other open ticket that the change affects.

## 6. Review against the project patterns

Before running any tool, review your own diff (`git diff main...HEAD` plus uncommitted changes) against `CLAUDE.md`, section by section:

- Architecture rules and the layer import table in `docs/architecture.md` (who may import what).
- For interface work, `docs/design.md`: colors only from the tokens, status always with its text, layout, copy, and the "Qué evitar" list.
- Every subsection of Convenciones and the sections Tests, Qué no hacer and Git.
- The ticket's acceptance criteria, one by one.
- The docs from step 5: search them for the names, files, texts and rules your change touched (`grep -rn` over `docs/`, `README.md` and `CLAUDE.md`), and fix anything that no longer matches the code.

Fix every violation you find. Keep a short list of what you checked and what you fixed; it goes into the report. If following a rule is impossible or would make the code worse, don't silently break it: leave it, and explain why in the report so the user can decide.

## 7. Format, lint and test

Run whatever of these exists in `package.json` (before SETUP-02 and SETUP-04 some commands don't exist yet; `tickets/README.md` says from when each one applies):

1. Format: `pnpm format` if that script exists; otherwise `pnpm lint --fix`. Don't add a formatter that isn't in the stack.
2. `pnpm typecheck`
3. `pnpm lint`
4. `pnpm test:run`
5. `pnpm build` when the ticket changes configuration, routing or anything that affects the build.

Write or update tests when the change has behavior worth testing: always for `domain/` and `storage/`, and for the key component flows listed in `CLAUDE.md` → Tests. Configuration-only changes usually need no new tests, but the existing suite must still pass.

If something fails, fix the cause and run the failing command again. Don't skip, disable or loosen tests or lint rules to get a green run. If you can't fix a failure, stop and report it with the output.

## 8. Report and wait for approval

Stop here and show the user, in their language:

- **Summary:** what was implemented, in a few sentences.
- **Files:** created, changed and deleted.
- **Docs:** which docs you updated and why, or why none needed changes.
- **Acceptance criteria:** each criterion from the ticket with ✅ or ❌ and a one-line note.
- **Pattern review:** what you checked in step 6 and anything you fixed or left on purpose.
- **Checks:** each command from step 7 and its result. Mention any command that doesn't exist yet.
- **Open points:** questions, deviations, or things noticed outside the ticket's scope.

Then ask for approval with the `AskUserQuestion` tool, so the user answers in a prompt instead of having to type it. Write the report first, as normal text, and only then call the tool, because the dialog may cover what was written before it. Make the question self-contained, in the user's language, naming the ticket, for example:

- **Question:** "¿Apruebas los cambios de SETUP-01 para hacer commit, push y abrir el PR?"
- **Header:** "Aprobación"
- **Options:**
  1. "Aprobar" - "Hago el commit, el push y abro el PR."
  2. "Pedir cambios" - "No hago commit. Dime qué cambiar (puedes escribirlo en 'Other')."

If `AskUserQuestion` is not available, ask the same question in plain text.

Then wait. Don't commit, push or open a PR unless the user chose "Aprobar" or clearly approved in their reply; a missing or ambiguous answer is not approval. If they ask for changes, apply them, go through steps 6 to 8 again, and ask again with the same prompt.

## 9. After approval: commit, push and PR

1. Set the ticket's `status` to `DONE`.
2. Stage only the files that belong to this ticket (check `git status` and name the paths; don't use `git add -A` blindly).
3. Commit following `CLAUDE.md` → Git: English, imperative mood, one task per commit. Use a subject line of 72 characters or fewer that says what changed, plus a body explaining why and listing the main changes. Include the ticket id in the body (`Ticket: SETUP-01`). Add any commit attribution trailer that the session's instructions require.
4. Push the branch: `git push -u origin <branch>`.
5. Open the PR against `main` with `gh pr create`:
   - **Title:** `[<ID>] <what the change does>`, in English, for example `[SETUP-01] Initialize the project with Vite, React and TypeScript`.
   - **Body**, in English, with these sections:

     ```markdown
     ## Summary
     What this PR does and why, in 2-4 sentences. Ticket: `tickets/<file>.md`.

     ## Changes
     - Main changes, grouped by area.

     ## Docs
     - Docs updated in this PR, or "No docs needed changes" and why.

     ## Acceptance criteria
     - [x] Each criterion from the ticket.

     ## How to test
     1. Commands or steps a reviewer can follow to verify it.

     ## Checks
     - typecheck / lint / test:run / build results.
     ```

     Add any PR attribution line that the session's instructions require.
6. Give the user the PR URL. Don't merge it: merging is the user's decision.
