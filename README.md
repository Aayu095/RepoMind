<div align="center">

# 🧠 RepoMind
**A meta-agent built on the gitagent standard.**
*Analyzes any GitHub repository. Generates a complete expert agent definition. Automatically.*

[![GitAgent Framework](https://img.shields.io/badge/gitagent-v0.1.0-blue.svg)](https://gitagent.sh)
[![Powered by Groq](https://img.shields.io/badge/Powered%20By-Groq%20AI-cyan.svg)](https://groq.com)
[![Open Source](https://img.shields.io/badge/Open-Source-green.svg)](https://github.com/)

<br/>

<!-- 🚨 REPLACE THIS LINE WITH YOUR REAL SCREENSHOT / GIF URL FOR YOUR SUBMISSION 🚨 -->
<img src="BannerUI/UI.png" alt="RepoMind UI Banner" width="1000"/>

<br/>
<br/>

</div>

## 🌌 The Vision
Every GitHub repository contains deep expertise — architecture decisions, common bugs, design patterns — locked inside files that no one reads. Developers waste hours onboarding to new codebases, filing redundant issues, and re-discovering patterns. The gitagent standard makes it possible to package that expertise as a portable, versionable agent — but doing so manually for every repo is impractical.

<br>

> RepoMind IS gitagent's killer use case — **the project that makes every developer on GitHub want to adopt this standard.**

<br>

---

## ⚡ What it Does
RepoMind is itself a gitagent-standard agent. When run against any GitHub URL via our custom full-stack pipeline UI, it analyzes the repository's README, source files, issues, and pull requests — then auto-generates a complete, valid gitagent definition: 

<div align="center">
<br/>
  <code>agent.yaml</code> &nbsp;•&nbsp; <code>SOUL.md</code> &nbsp;•&nbsp; <code>RULES.md</code> &nbsp;•&nbsp; <code>skills/</code> &nbsp;•&nbsp; <code>knowledge/</code>
<br/>
<br/>
</div>

The generated agent instantly spins up natively inside our chat interface, becoming an interactive expert on that specific codebase.

**RepoMind is the first agent that uses the gitagent standard to create more gitagent-standard agents.**

---

## 💎 The Meta-Angle 
RepoMind demonstrates something we believe is fundamental to the gitagent standard's future: **agents that generate agents.** 

The gitagent format's portability — define once, run anywhere — means RepoMind's output works on Claude Code, OpenClaw, Lyzr Studio, or any adapter natively. Every public GitHub repository becomes a potential gitagent citizen. At 50M+ repos on GitHub, **RepoMind is an infinite distribution mechanism for the standard itself.**

---

## 🧠 Technical Depth

<details open>
<summary><b>📖 Two-Pass AI Engine Analysis</b></summary>
<blockquote>
A single LLM call producing both analysis and file content produces mere shallow output. The first pass extracts structured repo metadata (domain, key concepts, tech stack, common questions) as JSON natively via GitHub API parallel fetching. The second pass uses that structured seed to write each gitagent file with genuine depth — the <code>SOUL.md</code> reflects the actual codebase's real personality and the <code>knowledge/</code> files contain real architectural insights, not just generic descriptions.
</blockquote>
</details>

<details open>
<summary><b>🧠 Why the knowledge/ folder?</b></summary>
<blockquote>
Pre-digested knowledge injected at agent startup means the generated agent answers questions accurately without burning tokens re-analyzing source files on every query. This is a direct consequence of the gitagent standard's context injection feature.
</blockquote>
</details>

<details open>
<summary><b>⏱️ Why memory/ and hooks/?</b></summary>
<blockquote>
RepoMind improves over time. The hook scripts load previous analysis context on startup. The memory layer means if you run RepoMind against the same repo twice after new commits, it diffs its previous understanding and updates only what changed.
</blockquote>
</details>

<details open>
<summary><b>🔌 Fully Integrated Workflow Pipelines</b></summary>
<blockquote>
Uses Express & Vite with Groq AI for 100% FREE agent generation and chat. Custom streaming implementation provides real-time responses without any paid API dependencies.
</blockquote>
</details>

---

## 🧰 GitAgent Features Demonstrated

| Gitagent Feature | How RepoMind Uses It |
|---|---|
| **`agent.yaml` manifest** | Full spec including model preferences, sub-agent delegation config |
| **`SOUL.md` identity** | Expert persona properly calibrated to the repo's specific domain |
| **`RULES.md` constraints**| Prevents hallucination of function signatures, enforces citation |
| **`skills/` directory** | 5 composable skills generated dynamically based on the repo context |
| **`knowledge/` injection**| Pre-digested gitagent spec + architecture patterns safely loaded at start |
| **`memory/` persistence** | Tracks previously analyzed repos, diffs on re-analysis |
| **`hooks/` lifecycle** | Session start loads context, post-response updates memory tracking |
| **`workflows/`** | Full-analysis pipeline chains skills in sequence effectively |
| **`examples/` calibration**| Good output examples generated for specific agent self-correction |
| **Framework-agnostic** | `AGENTS.md` fallback + export-ready for Claude Code & OpenClaw |

---

## 🚀 How to Run Locally

We've built a fully responsive Web HUD Pipeline that runs the generation sequence locally in front of your eyes using Node and Vite.

### 1️⃣ Configure Authentication
Create a `.env` file in the root folder using `.env.example` as a template:
```env
# Groq API (100% FREE)
# Get your key at: https://console.groq.com/keys
GROQ_API_KEY=your_groq_api_key_here
AI_MODEL=llama-3.3-70b-versatile

# GitHub Token (increases rate limits)
GITHUB_TOKEN=your_github_token_here
```

### 2️⃣ Boot the Pipeline UI

```powershell
.\start.ps1
```

### 3️⃣ Generate!
1. A browser window will instantly pop up at `http://localhost:5173`.
2. Paste any GitHub repository URL (example: `https://github.com/expressjs/express`).
3. Hit **generate**, watch the pipeline run, and seamlessly begin chatting with the repository's new digital soul!

<br/>
<div align="center">
  <p><i>Transforming static codebases into intelligent, conversational agents.</i></p>
</div>
