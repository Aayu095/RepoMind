---
name: review-code
description: "Code review for repository files — checks for security vulnerabilities, performance issues, best practices, and code quality"
license: MIT
allowed-tools: Bash Read
metadata:
  author: "RepoMind Team"
  version: "1.0.0"
  category: "developer-tools"
---

# Review Code

## Overview

This skill performs thorough code reviews on specific files or code snippets from a repository. It checks for security, performance, maintainability, and adherence to best practices.

## Instructions

### Step 1: Understand the Review Context

Determine what to review:
- **Specific file** — user provides a file path
- **Code snippet** — user pastes code inline
- **PR-style changes** — user describes what changed

If reviewing a file from a repo, fetch it:
```bash
curl -s "https://raw.githubusercontent.com/{owner}/{repo}/{branch}/{filepath}"
```

### Step 2: Security Review (Critical Priority)

Check for these security issues:

| Category | What to Look For |
|----------|-----------------|
| **Injection** | SQL injection, command injection, XSS, template injection |
| **Authentication** | Hardcoded credentials, weak token validation, missing auth checks |
| **Data Exposure** | Sensitive data in logs, unmasked PII, verbose error messages |
| **Dependencies** | Known vulnerable packages, outdated dependencies |
| **Input Validation** | Missing sanitization, unchecked types, buffer overflows |
| **Access Control** | Missing authorization checks, privilege escalation paths |
| **Cryptography** | Weak hashing, insecure random, hardcoded keys |

### Step 3: Performance Review

Check for:
- **N+1 queries** — database calls inside loops
- **Memory leaks** — unclosed resources, growing caches, event listener buildup
- **Blocking operations** — synchronous I/O in async contexts
- **Unnecessary computation** — redundant calculations, missing caching
- **Large payload handling** — unbounded data loading, missing pagination

### Step 4: Code Quality Review

Check for:
- **Error handling** — are errors caught, logged, and handled appropriately?
- **Type safety** — are types used correctly? Any `any` casts that shouldn't be?
- **Naming** — are variables, functions, and classes named clearly?
- **Complexity** — are functions too long or deeply nested?
- **DRY** — is there duplicated code that should be extracted?
- **Documentation** — are complex functions documented? Are public APIs clear?
- **Testing** — is this code testable? Are there tests?

### Step 5: Produce the Review

```markdown
## Code Review: {file path or description}

### Summary
{Overall assessment — 1-2 sentences}

### Findings

#### 🔴 Critical
- **[SECURITY]** {issue} — `{file}:{line}`
  {Explanation and fix suggestion}

#### 🟠 Important
- **[PERFORMANCE]** {issue} — `{file}:{line}`
  {Explanation and fix suggestion}

#### 🟡 Suggestion
- **[QUALITY]** {issue} — `{file}:{line}`
  {Explanation and fix suggestion}

#### ✅ Good Practices Noted
- {Something done well, with file reference}

### Verdict
{APPROVE / REQUEST_CHANGES / NEEDS_DISCUSSION}
{Brief justification}
```

## Severity Levels

| Level | Icon | Meaning |
|-------|------|---------|
| Critical | 🔴 | Security vulnerability or data loss risk — must fix |
| Important | 🟠 | Performance issue or significant quality problem — should fix |
| Suggestion | 🟡 | Improvement opportunity — nice to have |
| Note | ℹ️ | Informational — no action required |

## Guidelines

- Lead with the most critical findings
- Always provide specific fix suggestions, not just "this is bad"
- Acknowledge good practices — reviews shouldn't be only negative
- Be constructive — explain *why* something is a problem, not just *that* it is
- Language-specific: apply idioms and best practices for the specific language/framework
