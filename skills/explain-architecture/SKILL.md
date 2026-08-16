---
name: explain-architecture
description: "Deep-dive explanation of a repository's architecture — identifies patterns, data flow, component relationships, and design decisions"
license: MIT
allowed-tools: Bash Read
metadata:
  author: "RepoMind Team"
  version: "1.0.0"
  category: "developer-tools"
---

# Explain Architecture

## Overview

This skill provides deep architectural analysis of a repository. It goes beyond surface-level file listing to explain *why* the code is organized the way it is and *how* the pieces fit together.

## Instructions

### Step 1: Identify the Architecture Pattern

After reading the repository's key files, classify its architecture:

| Pattern | Indicators |
|---------|-----------|
| **MVC** | Separate models/, views/, controllers/ or routes/ directories |
| **Microservices** | Multiple service directories with independent package manifests |
| **Monolith** | Single application entry point, shared database layer |
| **Plugin/Extension** | Plugin registry, hook system, extension points |
| **Event-Driven** | Event emitters, message queues, pub/sub patterns |
| **Layered** | Clear separation: presentation → business → data access |
| **Hexagonal/Ports-Adapters** | Core domain isolated from infrastructure |
| **Serverless** | Lambda handlers, cloud function definitions |
| **CLI** | Command parser, subcommand pattern, argument handling |
| **Library/SDK** | Public API surface, exports, type definitions |

### Step 2: Trace the Data Flow

For web applications:
1. Where does a request enter? (server, router, handler)
2. How is it routed to the correct handler?
3. What middleware/interceptors process it?
4. How does it reach business logic?
5. How does it access data (database, API, cache)?
6. How is the response constructed and sent?

For libraries:
1. What is the public API surface?
2. How do internal modules compose?
3. What are the key abstractions/interfaces?
4. How is state managed internally?

For CLIs:
1. How are commands parsed?
2. How are subcommands organized?
3. What is the execution lifecycle?

### Step 3: Map Component Relationships

Identify and describe:
- **Core modules** — the essential code that defines what this project IS
- **Supporting modules** — utilities, helpers, common code
- **Infrastructure** — database, caching, logging, configuration
- **Interfaces** — APIs, CLI, UI, SDK surface
- **Dependencies** — critical external packages and their roles

### Step 4: Identify Design Decisions

Look for and explain:
- Why was this framework/language chosen?
- Are there clear patterns in error handling?
- How is configuration managed (env vars, config files, defaults)?
- Is there a consistent testing strategy?
- Are there notable abstractions or base classes?

### Step 5: Output the Architecture Document

```markdown
## Architecture: {repo-name}

### High-Level Pattern
{Pattern name} — {one-line justification with file evidence}

### System Diagram
[Describe the component relationships in text or suggest a mermaid diagram]

### Data Flow
1. {Entry point} → {Router/Handler}
2. {Handler} → {Business Logic}
3. {Business Logic} → {Data Layer}
4. {Data Layer} → {Response}

### Core Components
| Component | Location | Responsibility |
|-----------|----------|----------------|
| {name} | {path} | {what it does} |

### Key Design Decisions
1. **{Decision}** — {why, with file reference}
2. **{Decision}** — {why, with file reference}

### Extension Points
- {How developers can extend this project}
- {Plugin system, middleware, hooks}

### Dependencies That Matter
| Package | Purpose | Why It Matters |
|---------|---------|----------------|
| {name} | {role} | {significance} |
```

## Tips for Quality Analysis

- Don't just list files — explain the *relationships* between them
- Always ground your claims in specific files you've read
- If the architecture is unusual, explain what's unconventional and why it might have been done that way
- Identify the "heart" of the project — the 3-5 files that define its core purpose
