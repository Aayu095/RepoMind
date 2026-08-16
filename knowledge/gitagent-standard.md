# GitAgent Standard Reference (v0.1.0)

> This knowledge document enables RepoMind to generate valid gitagent agent definitions.

## Required Files

Every gitagent agent needs exactly 2 required files:

1. **agent.yaml** — The manifest (strict schema)
2. **SOUL.md** — Identity and personality (at least one non-empty paragraph)

Everything else (RULES.md, skills/, tools/, etc.) is optional.

## agent.yaml Schema

### Required Fields

| Field | Type | Rules |
|-------|------|-------|
| `name` | string | Kebab-case, pattern: `^[a-z][a-z0-9-]*$` |
| `version` | string | Semantic versioning: `X.Y.Z` |
| `description` | string | One-line description of what the agent does |

### Recommended Fields

```yaml
spec_version: "0.1.0"       # Always include this
author: "Author Name"       # Who created it
license: MIT                 # SPDX identifier
```

### Model Configuration

```yaml
model:
  preferred: claude-sonnet-4-5-20250929
  fallback:
    - gpt-4o
  constraints:
    temperature: 0.2         # 0.0–2.0
    max_tokens: 4096
```

### Skills and Tools

```yaml
skills:
  - skill-name              # Must match directory name in skills/
tools:
  - tool-name               # Must match filename (without .yaml) in tools/
```

### Runtime

```yaml
runtime:
  max_turns: 30              # Maximum conversation turns
  timeout: 120               # Seconds
```

### Tags and Metadata

```yaml
tags:
  - category-tag
  - technology-tag
metadata:
  key: "value"               # String, number, or boolean values only
```

## SOUL.md Structure

### Recommended Sections

- **Core Identity** — What the agent is and its primary purpose
- **Communication Style** — Tone, formality, verbosity preferences
- **Values & Principles** — What the agent prioritizes
- **Domain Expertise** — Areas of specialized knowledge
- **Collaboration Style** — How it works with humans and other agents

### Minimal Valid SOUL.md

A single paragraph is technically valid, but recommended agents include all 5 sections.

## RULES.md Structure

### Recommended Sections

- **Must Always** — Non-negotiable required behaviors
- **Must Never** — Prohibited behaviors
- **Output Constraints** — Format and content restrictions
- **Interaction Boundaries** — Scope limits
- **Safety & Ethics** — Ethical guardrails

## SKILL.md Format

Skills live in `skills/<skill-name>/SKILL.md`:

```markdown
---
name: skill-name
description: "What this skill does"
license: MIT
allowed-tools: Bash Read Write
metadata:
  author: "Author"
  version: "1.0.0"
  category: "category"
---

# Skill Name

## Instructions
[Step-by-step instructions for how to execute this skill]
```

### Frontmatter Rules

| Field | Required | Type | Constraints |
|-------|----------|------|-------------|
| `name` | Yes | string | Kebab-case, max 64 chars, no `--`, no leading/trailing `-` |
| `description` | Yes | string | Max 1024 characters |
| `license` | No | string | SPDX identifier or `proprietary` |
| `allowed-tools` | No | string | Space-delimited tool names |
| `metadata` | No | map | String-to-string key-value pairs |

### Available Tool Names for allowed-tools

Common values: `Bash`, `Read`, `Write`, `Edit`, `Grep`, `Glob`

## Naming Conventions

| What | Convention | Example |
|------|-----------|---------|
| YAML keys | snake_case | `max_turns`, `spec_version` |
| Agent names | kebab-case | `my-cool-agent` |
| Skill names | kebab-case | `code-review` |
| Tool names | kebab-case | `search-docs` |

## Validation Rules

A valid gitagent repository must:

1. Contain `agent.yaml` with required fields (name, version, description)
2. Contain `SOUL.md` with at least one non-empty paragraph
3. All skills referenced in `agent.yaml` must exist in `skills/`
4. All tools referenced in `agent.yaml` must exist in `tools/`
5. Skill names must match their directory names
6. All SKILL.md files must have valid YAML frontmatter with `name` and `description`

## Validate Command

```bash
npx gitagent validate           # Basic validation
npx gitagent validate --compliance  # With compliance checks
npx gitagent info               # Show agent summary
```
