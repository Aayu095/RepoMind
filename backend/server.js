/**
 * server.js — RepoMind Express Backend
 *
 * Routes:
 *   POST /api/jobs              → Start pipeline, return { jobId }
 *   GET  /api/stream/:jobId     → SSE stream of pipeline steps
 *   GET  /api/jobs/:jobId       → Job status + result
 *   POST /api/chat/:jobId       → SSE chat with generated agent (gitclaw SDK)
 *   GET  /api/jobs/:jobId/files → Generated file list + contents
 */

import express from 'express';
import cors from 'cors';
import { EventEmitter } from 'events';
import { v4 as uuidv4 } from 'uuid';
import { fetchRepoContext } from './services/github-fetcher.js';
import { analyzeRepo, generateAgentFiles } from './services/ai-analyzer.js';
import { writeAgentFiles, getGeneratedFiles } from './services/file-generator.js';

const app = express();
const PORT = process.env.PORT || 3001;

// ── In-memory job store ───────────────────────────────────────────────────────
// { jobId → { status, steps, result, agentDir, emitter } }
const jobs = new Map();

// ── Middleware ────────────────────────────────────────────────────────────────
app.use(cors());
app.use(express.json());

// ── Parse GitHub URL → { owner, repo } ───────────────────────────────────────
function parseGitHubUrl(url) {
  const clean = url.trim().replace(/\.git$/, '').replace(/\/$/, '');
  const match = clean.match(/github\.com\/([^/]+)\/([^/]+)/);
  if (!match) throw new Error(`Invalid GitHub URL: ${url}`);
  return { owner: match[1], repo: match[2] };
}

// ── Pipeline runner ───────────────────────────────────────────────────────────
async function runPipeline(jobId, githubUrl) {
  const job = jobs.get(jobId);

  function emit(step, detail = '', status = 'running') {
    const stepObj = { type: 'step', step, detail, status, ts: Date.now() };
    job.steps.push(stepObj);
    job.emitter.emit('step', stepObj);
  }

  try {
    const { owner, repo } = parseGitHubUrl(githubUrl);
    const token = process.env.GITHUB_TOKEN;

    // ── Step 1: Fetch repo ────────────────────────────────────────────
    emit('fetch', `Connecting to github.com/${owner}/${repo}...`);
    const context = await fetchRepoContext(owner, repo, token);
    emit('fetch', `Fetched README, ${context.sourceFiles.length} source files, ${context.issues.length} issues`, 'done');

    // ── Step 2: Analyze ───────────────────────────────────────────────
    emit('analyze', 'Analyzing repo structure with AI...');
    const analysis = await analyzeRepo(context);
    emit('analyze', `Domain: ${analysis.domain} · ${analysis.key_concepts.length} concepts identified`, 'done');

    // ── Step 3: Generate files ────────────────────────────────────────
    emit('generate', 'Generating agent.yaml, SOUL.md, RULES.md, skills...');
    const aiFiles = await generateAgentFiles(context, analysis);
    emit('generate', 'Generated: agent.yaml, SOUL.md, RULES.md, 3 skills, knowledge', 'done');

    // ── Step 4: Write to disk ─────────────────────────────────────────
    emit('write', 'Writing gitagent directory structure...');
    const agentDir = await writeAgentFiles(jobId, context, analysis, aiFiles);
    job.agentDir = agentDir;
    emit('write', `Agent files saved to jobs/${jobId}/agent/`, 'done');

    // ── Step 5: Ready ────────────────────────────────────────────────
    emit('ready', `${analysis.agent_title || repo + ' Expert'} is live — ask anything below ↓`, 'done');

    job.status = 'done';
    job.result = {
      agentName: analysis.agent_name,
      agentTitle: analysis.agent_title,
      domain: analysis.domain,
      purpose: analysis.purpose,
      techStack: analysis.tech_stack,
      commonQuestions: analysis.common_questions,
      repoUrl: `https://github.com/${owner}/${repo}`,
      repoMeta: context.meta,
    };

    job.emitter.emit('done', job.result);
  } catch (err) {
    job.status = 'error';
    job.result = { error: err.message };
    const errStep = { type: 'step', step: 'error', detail: err.message, status: 'error', ts: Date.now() };
    job.steps.push(errStep);
    job.emitter.emit('step', errStep);
    job.emitter.emit('done', job.result);
    console.error(`[Job ${jobId}] Pipeline error:`, err);
  }
}

// ══════════════════════════════════════════════════════════════════════════════
// Routes
// ══════════════════════════════════════════════════════════════════════════════

// POST /api/jobs — Start pipeline
app.post('/api/jobs', (req, res) => {
  const { github_url } = req.body;
  if (!github_url) return res.status(400).json({ error: 'github_url is required' });

  const jobId = uuidv4().slice(0, 8);
  const emitter = new EventEmitter();
  emitter.setMaxListeners(20);

  jobs.set(jobId, { status: 'running', steps: [], result: null, agentDir: null, emitter });

  // Start async pipeline — don't await
  runPipeline(jobId, github_url);

  res.json({ jobId });
});

// GET /api/stream/:jobId — SSE pipeline progress
app.get('/api/stream/:jobId', (req, res) => {
  const job = jobs.get(req.params.jobId);
  if (!job) return res.status(404).json({ error: 'Job not found' });

  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');
  res.setHeader('X-Accel-Buffering', 'no');
  res.flushHeaders();

  // Send any steps already emitted before client connected
  for (const step of job.steps) {
    res.write(`data: ${JSON.stringify(step)}\n\n`);
  }

  // If already done, send final event
  if (job.status !== 'running') {
    res.write(`data: ${JSON.stringify({ type: 'done', result: job.result })}\n\n`);
    res.end();
    return;
  }

  // Heartbeat to keep connection alive
  const heartbeat = setInterval(() => {
    res.write(': ping\n\n');
  }, 15000);

  const onStep = (step) => res.write(`data: ${JSON.stringify(step)}\n\n`);
  const onDone = (result) => {
    res.write(`data: ${JSON.stringify({ type: 'done', result })}\n\n`);
    cleanup();
    res.end();
  };

  function cleanup() {
    clearInterval(heartbeat);
    job.emitter.off('step', onStep);
    job.emitter.off('done', onDone);
  }

  job.emitter.on('step', onStep);
  job.emitter.on('done', onDone);
  req.on('close', cleanup);
});

// GET /api/jobs/:jobId — Status check
app.get('/api/jobs/:jobId', (req, res) => {
  const job = jobs.get(req.params.jobId);
  if (!job) return res.status(404).json({ error: 'Job not found' });
  res.json({ status: job.status, steps: job.steps, result: job.result });
});

// GET /api/jobs/:jobId/files — Get generated file contents
app.get('/api/jobs/:jobId/files', async (req, res) => {
  const job = jobs.get(req.params.jobId);
  if (!job || !job.agentDir) return res.status(404).json({ error: 'Agent not ready' });
  try {
    const files = await getGeneratedFiles(job.agentDir);
    res.json({ files });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/chat/:jobId — Simple chat with generated agent (NO GitClaw, direct Groq)
app.post('/api/chat/:jobId', async (req, res) => {
  const job = jobs.get(req.params.jobId);
  if (!job || !job.agentDir) {
    return res.status(404).json({ error: 'Agent not ready' });
  }

  const { message } = req.body;
  if (!message) return res.status(400).json({ error: 'message is required' });

  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');
  res.flushHeaders();

  try {
    // Read agent context files
    const fs = await import('fs-extra');
    const path = await import('path');
    
    let agentContext = '';
    try {
      const soulPath = path.join(job.agentDir, 'SOUL.md');
      const rulesPath = path.join(job.agentDir, 'RULES.md');
      const knowledgePath = path.join(job.agentDir, 'knowledge', 'architecture.md');
      
      if (await fs.pathExists(soulPath)) {
        agentContext += '\n\n# Agent Identity:\n' + await fs.readFile(soulPath, 'utf-8');
      }
      if (await fs.pathExists(rulesPath)) {
        agentContext += '\n\n# Agent Rules:\n' + await fs.readFile(rulesPath, 'utf-8');
      }
      if (await fs.pathExists(knowledgePath)) {
        agentContext += '\n\n# Repository Knowledge:\n' + await fs.readFile(knowledgePath, 'utf-8');
      }
    } catch (err) {
      console.error('Error loading agent context:', err.message);
    }

    // Use Groq SDK for streaming chat
    const Groq = (await import('groq-sdk')).default;
    const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

    const stream = await groq.chat.completions.create({
      messages: [
        {
          role: 'system',
          content: `You are an expert AI agent for the repository ${job.result?.repoMeta?.fullName || 'this codebase'}.

${agentContext}

Answer questions about the repository based on the knowledge above. Be helpful, technical, and specific.`
        },
        {
          role: 'user',
          content: message
        }
      ],
      model: process.env.AI_MODEL || 'llama-3.3-70b-versatile',
      temperature: 0.7,
      max_tokens: 2048,
      stream: true,
    });

    for await (const chunk of stream) {
      const content = chunk.choices[0]?.delta?.content || '';
      if (content) {
        res.write(`data: ${JSON.stringify({ type: 'delta', content })}\n\n`);
      }
    }

    res.write(`data: ${JSON.stringify({ type: 'done' })}\n\n`);
    res.end();

  } catch (err) {
    res.write(`data: ${JSON.stringify({ type: 'error', content: err.message })}\n\n`);
    res.end();
    console.error(`[Chat ${req.params.jobId}] Error:`, err);
  }
});

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', model: process.env.GITCLAW_MODEL || 'openai:gpt-4o' });
});

// ── Start ─────────────────────────────────────────────────────────────────────
app.listen(PORT, () => {
  const provider = process.env.GROQ_API_KEY ? 'Groq (FREE & FAST ✓)' 
    : process.env.GEMINI_API_KEY ? 'Google Gemini' 
    : process.env.OPENAI_API_KEY ? 'OpenAI' 
    : '✗ Not configured';
  
  console.log(`\n🧠 RepoMind Backend running at http://localhost:${PORT}`);
  console.log(`   AI Provider: ${provider}`);
  console.log(`   Model: ${process.env.AI_MODEL || 'llama-3.3-70b-versatile'}`);
  console.log(`   GitHub Token: ${process.env.GITHUB_TOKEN ? '✓' : '✗ (set GITHUB_TOKEN for better rate limits)'}\n`);
});
