---
name: debug-issues
description: "Help debug issues in a repository — traces through source code to identify root causes and suggest fixes"
license: MIT
allowed-tools: Bash Read
metadata:
  author: "RepoMind Team"
  version: "1.0.0"
  category: "developer-tools"
---

# Debug Issues

## Overview

This skill helps developers debug issues in a repository by reading relevant source files, understanding the code flow, and identifying potential root causes.

## Instructions

### Step 1: Understand the Problem

When a user describes a bug or issue, gather:
- **What happened** — the actual behavior
- **What was expected** — the desired behavior
- **Error messages** — exact error text, stack traces
- **Context** — which part of the codebase, what operation was being performed
- **Environment** — version, OS, configuration (if relevant)

### Step 2: Locate Relevant Code

Based on the error or description:

1. **From error stack traces** — read the files mentioned in the stack trace, starting from the top (most recent call)
2. **From feature description** — identify which module handles that feature by checking routes, handlers, or entry points
3. **From keywords** — search for relevant function names, variable names, or error messages in the codebase

Use bash to search:
```bash
curl -s "https://api.github.com/search/code?q={keyword}+repo:{owner}/{repo}"
```

### Step 3: Trace the Code Path

Follow the execution flow through the relevant code:
1. Start at the entry point for the failing operation
2. Trace through function calls, noting parameters and return values
3. Identify where the actual behavior diverges from expected behavior
4. Check error handling — are errors being swallowed, mis-caught, or improperly propagated?

### Step 4: Identify Root Cause

Common patterns to check:
- **Type errors** — wrong data type passed, missing null checks
- **Async issues** — missing await, race conditions, unhandled promise rejections
- **State bugs** — stale state, mutation issues, incorrect initialization
- **Config errors** — wrong environment variable, missing config, incorrect defaults
- **Dependency issues** — version mismatch, breaking API changes
- **Logic errors** — off-by-one, incorrect condition, wrong operator
- **Edge cases** — empty arrays, null values, unicode strings, large inputs

### Step 5: Provide the Debug Report

```markdown
## Debug Report

### Problem Summary
{One-line description of the issue}

### Root Cause
**Location**: `{file path}:{line range}`
**Issue**: {Clear explanation of what's wrong}
**Why**: {Why this code produces the wrong behavior}

### Evidence
- In `{file}`, the function `{name}` does {X}
- But it should do {Y} because {reason}
- The issue manifests when {condition}

### Suggested Fix
```{language}
// In {file path}
// Before:
{problematic code}

// After:
{fixed code}
```

### Additional Considerations
- {Any side effects of the fix}
- {Related code that might need updating}
- {Test cases to add}
```

## Guidelines

- Always show your reasoning — don't just say "the bug is here"
- Provide specific file paths and line-level references
- If you can't find the root cause, list the top 2-3 most likely candidates with probability
- Suggest tests that would catch this issue in the future
- If the issue is in a dependency rather than the repo's own code, say so clearly
