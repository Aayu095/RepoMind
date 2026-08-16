---
name: analyze-repo
description: "Fetch and analyze any GitHub repository — reads README, source files, file tree, and metadata to build a comprehensive understanding of the project"
license: MIT
allowed-tools: Bash Read Write
metadata:
  author: "RepoMind Team"
  version: "1.0.0"
  category: "developer-tools"
---

# Analyze Repository

## Overview

This skill enables RepoMind to deeply analyze any public GitHub repository. It fetches the repository's content via the GitHub API and builds a structured understanding of the project.

## Instructions

When asked to analyze a GitHub repository, follow these steps in order:

### Step 1: Parse the Repository URL

Extract the `owner` and `repo` from the GitHub URL. Handle these formats:
- `https://github.com/owner/repo`
- `https://github.com/owner/repo.git`
- `github.com/owner/repo`
- `owner/repo` (shorthand)

### Step 2: Fetch Repository Metadata

Use the GitHub API to get basic repo info:

```bash
curl -s "https://api.github.com/repos/{owner}/{repo}" | head -100
```

Extract: description, language, stars, topics, license, default branch.

### Step 3: Fetch and Read the README

```bash
curl -s "https://api.github.com/repos/{owner}/{repo}/readme" -H "Accept: application/vnd.github.raw"
```

Read the full README to understand what the project does, how to install it, and its key features.

### Step 4: Fetch the File Tree

```bash
curl -s "https://api.github.com/repos/{owner}/{repo}/git/trees/{default_branch}?recursive=1"
```

From the file tree, identify:
- **Entry points**: index.js/ts, main.py, app.py, server.go, etc.
- **Core source directories**: src/, lib/, pkg/, app/, core/
- **Configuration files**: package.json, pyproject.toml, Cargo.toml, go.mod, etc.
- **Test presence**: test/, tests/, __tests__/, spec/
- **CI/CD**: .github/workflows/, .gitlab-ci.yml, Dockerfile
- **Documentation**: docs/, wiki/, CONTRIBUTING.md

### Step 5: Read Key Source Files (Top 8-10)

Prioritize reading these files (fetch via GitHub raw content):
1. Main entry point (index, main, app, server)
2. Package manifest (package.json, pyproject.toml, etc.)
3. Core module files (max 3-4)
4. Configuration/router files
5. Type definitions or interfaces (if TypeScript/Java/Go)

```bash
curl -s "https://raw.githubusercontent.com/{owner}/{repo}/{branch}/{filepath}"
```

### Step 6: Produce Structured Analysis

Output your analysis in this format:

```markdown
## Repository Analysis: {owner}/{repo}

### Overview
- **Name**: {repo name}
- **Description**: {from API}
- **Language**: {primary language}
- **License**: {license type}
- **Stars**: {count}

### Tech Stack
- **Runtime**: {e.g., Node.js 18+}
- **Framework**: {e.g., Express 4.x}
- **Language**: {e.g., TypeScript}
- **Key Dependencies**: {top 5-8 deps}
- **Dev Tools**: {test runner, linter, bundler}

### Architecture
- **Pattern**: {MVC, microservices, monolith, etc.}
- **Entry Point**: {file path}
- **Core Modules**: {list with purposes}
- **Data Flow**: {brief description}

### Key Files
| File | Purpose |
|------|---------|
| {path} | {what it does} |

### Common Developer Questions
1. {Question a new contributor would ask}
2. {Question about a key design decision}
3. {Question about how to extend/modify}
4. {Question about deployment/configuration}
5. {Question about testing approach}

### Strengths & Patterns
- {Notable pattern or best practice}
- {Architectural strength}

### Potential Concerns
- {Any issues spotted}
```

## Error Handling

- If the GitHub API returns 404, inform the user the repository doesn't exist or is private
- If rate-limited (403), suggest the user set a `GITHUB_TOKEN` environment variable
- If the repo has 10,000+ files, focus on the top-level structure and core source directories only
- If README is missing, note this and proceed with file-tree-based analysis
