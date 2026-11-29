---
type: Feature Reference
title: Skill Authoring
description: How to structure vault skills with SKILL.md, references, workflows, scripts, and skill-capabilities.
tags: [skills, authoring, skill-md, references]
timestamp: 2026-07-05T00:00:00Z
---

# Skill Authoring

Vault-authored skills live under the vault `skills/` folder. Each skill is a folder whose stable command name is the folder name.

```text
skills/
  code-review/
    SKILL.md
    references/
      style-guide.md
      checklist.md
    workflows/
      review.md
    scripts/
      check.sh
```

# SKILL.md

`SKILL.md` has YAML frontmatter for user-facing metadata and a Markdown body for instructions.

````markdown
---
name: Code Review
description: Reviews code blocks in notes for quality and best practices
---

```skill-capabilities
workflows:
  - path: workflows/review.md
    description: Review the selected file
    inputVariables: [filePath]
```

When this skill is active, review code for correctness, maintainability, and concrete fixes.
````

Frontmatter fields:

- `name` - display name; defaults to folder name.
- `description` - short description shown in selectors and prompt context.
- `systemPrompt` - optional path, relative to the skill folder, of a file (for example `SYSTEM.md`) whose contents are appended to the end of the system prompt while the skill is active. It adds to the base system prompt and never replaces it. With several such skills, the files follow the skill order. A missing file is ignored.

The Markdown body should explain when to use the skill, what behavior to follow, what files or references matter, when to call workflows, and how to present results.

# skill-capabilities

Workflow and script capability definitions live in a fenced YAML block tagged `skill-capabilities`. This is the current source of truth for skill workflows and scripts.

```yaml
workflows:
  - path: workflows/run-lint.md
    description: Run linting on the current note
    inputVariables: [targetPath]
scripts:
  - path: scripts/check.sh
    description: Run the project check script
```

Workflow fields:

- `path` - workflow file path relative to the skill folder.
- `description` - description used for workflow tool selection.
- `inputVariables` - variables the chat model should pass when invoking the workflow.

Script fields:

- `path` - script file path relative to the skill folder; it must live under `scripts/`.
- `description` - description used for script tool selection.

Legacy `workflows:` / `scripts:` frontmatter is still accepted for backward compatibility, but LLM Hub warns and prefers migration to `skill-capabilities`.

# References

Reference files belong in `references/`. Use them for style guides, templates, checklists, examples, and domain-specific material. Built-in skills inline their references. Vault skills are lazy-loaded, so the assistant should read `SKILL.md` first and then read referenced files when the skill instructions require them.

# Workflows

Skill workflows use normal LLM Hub workflow Markdown files. Place them in `workflows/` by convention. Workflows are executed through chat with `run_skill_workflow`.

A variable read as `{{var}}` counts as a workflow input when it is never initialized anywhere in the workflow: not by a `variable` or `set` node, and not written by any `save*` property (`saveTo`, `saveFileTo`, `savePathTo`, `saveStatus`, `saveImageTo`, `saveSelectionTo`, `saveUiTo`). Order does not matter. Names starting with `_` are excluded; that namespace is reserved for runtime system variables. AI-generated skills derive these input variables and write them into the `skill-capabilities` block.

# Scripts

Skill scripts are executable files under `scripts/` declared in the `skill-capabilities` block. Chat executes them with `run_skill_script` (desktop only). Scripts run with the environment variables `SKILL_DIR` (the skill folder) and `VAULT_PATH` (the vault root). Script entries whose `path` is not under `scripts/` are skipped.

# AI Creation And Modification

Skills can be created from the Workflow / skill tab by choosing `+ New (AI)` and enabling "Create as agent skill", or by using the "Create skill with AI" action. LLM Hub writes `SKILL.md`, the `skill-capabilities` block, and the workflow file.

When the active file is `SKILL.md`, "Modify skill with AI" edits both the skill instructions and the related workflow together while preserving frontmatter and capabilities.

# Example Instruction-Only Skill

```markdown
---
name: Summarizer
description: Summarizes notes in concise bullet-point format
---

When asked to summarize:

- Use concise bullet points.
- Group related items under headings.
- Include key dates and action items.
- Keep the summary under 500 words unless the user asks for detail.
```

# Example Skill With References

Use `references/style-guide.md` for voice, formatting, and vocabulary rules. In `SKILL.md`, tell the assistant to read and follow the reference before reviewing or drafting text.

# Example Skill With Workflow

A daily-journal skill can expose `workflows/create-entry.md` to create today's journal file, then use the `SKILL.md` body to guide the chat model to ask reflection questions and present the result.
