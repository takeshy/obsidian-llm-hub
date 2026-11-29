---
type: Feature
title: Agent Skills
description: Skills add reusable instructions, references, and optional workflows and scripts to chat, with built-in Obsidian skills and installable external skills.
tags: [skills, workflow, chat]
timestamp: 2026-07-05T00:00:00Z
---

# Agent Skills

Agent Skills extend chat with reusable instructions, reference files, executable workflows, and executable scripts. A vault skill lives under `skills/<skill-id>/` and must have `SKILL.md`; it can also include `references/`, `workflows/`, and `scripts/`.

Built-in skills are available without vault setup. They teach the AI about Obsidian-specific formats, and one helps author new skills:

- `obsidian-markdown` covers Obsidian Markdown extensions such as wikilinks, embeds, callouts, properties, tags, highlights, comments, math, and footnotes. No skill is switched on by default; when a Markdown, Canvas, Base, or Dashboard file is open, the empty chat offers the matching skill.
- `json-canvas` covers `.canvas` JSON Canvas files.
- `base` covers `.base` files and includes the Bases authoring reference.
- `skill-creator` creates simple vault skills from chat: `SKILL.md`, an optional `SYSTEM.md` system prompt (useful for a profile, preferences, or a persona), and optional `references/`. It writes into the configured skills folder, asks before creating files, and never overwrites an existing skill. Skills that need workflows or scripts are handed off to Create skill with AI in the Workflow / skill tab. It is off by default; enable it in the skill selector or type `/skill-creator`. With per-message routing and Vault writes enabled, the decision model can also select it for a skill creation request. Enable the created skill to apply its system prompt to subsequent chat messages.
- When the separate Dashboard Hub plugin is enabled, it contributes a `dashboard` skill at runtime for authoring `.dashboard` files and backing `.base` files.

External skills are installed from the official `takeshy/llm-hub-skills` repository into the vault `skills/` folder. Each external skill must include `SKILL.md` and `manifest.json`; versions are compared with semver for updates.

Users activate skills from the chat skill selector or by slash command using the skill folder name, for example `/weekly-report`. Built-in skills are fully inlined into the system prompt. Vault skills are lazy-loaded: chat initially sees only name, description, and `SKILL.md` path, then reads `SKILL.md` with `read_note` before invoking workflows or scripts. In CLI and local-LLM mode, where vault tools are unavailable, the model instead emits the `[READ_SKILL: skillName]` marker to load `SKILL.md`. If a skill exposes workflows, chat gets a `run_skill_workflow` tool; if it exposes scripts, chat gets a `run_skill_script` tool (desktop only). Workflow results return all variables whose names do not start with `__` (double underscore); single-underscore variables are returned.

Skills can be created with AI from the Workflow / skill tab. The AI generates both the `SKILL.md` instructions and workflow YAML. Existing skills can be modified with AI from an active `SKILL.md`.

# Related

- [Workflows](./workflows.md) explains executable workflow capabilities.
- [Skill Authoring](./skill-authoring.md) explains SKILL.md, references, workflows, and scripts.
- [Skill Chat and Workflows](./skill-chat-workflows.md) explains activation and workflow execution.
- [OKF Knowledge Sources](./okf.md) explains when to use OKF instead of skills.
