/**
 * ai-analyzer.js
 * Two-pass AI engine supporting multiple providers
 * Works with: Groq (FREE & FAST), Google Gemini (FREE), OpenAI (paid)
 *
 * Pass 1: analyzeRepo()     → structured JSON (domain, tech stack, key concepts)
 * Pass 2: generateFiles()   → all gitagent file contents as strings
 */

import Groq from 'groq-sdk';
import { GoogleGenerativeAI } from '@google/generative-ai';
import OpenAI from 'openai';

// Auto-detect provider based on API keys
const AI_PROVIDER = process.env.GROQ_API_KEY ? 'groq' 
  : process.env.GEMINI_API_KEY ? 'gemini' 
  : 'openai';

const MODEL = process.env.AI_MODEL || 'llama-3.3-70b-versatile';

// Lazy clients
let _groqClient = null;
let _geminiClient = null;
let _openaiClient = null;

function getGroqClient() {
  if (!_groqClient) {
    if (!process.env.GROQ_API_KEY) {
      throw new Error('GROQ_API_KEY is not set. Get one FREE at https://console.groq.com/keys');
    }
    _groqClient = new Groq({
      apiKey: process.env.GROQ_API_KEY,
    });
  }
  return _groqClient;
}

function getGeminiClient() {
  if (!_geminiClient) {
    if (!process.env.GEMINI_API_KEY) {
      throw new Error('GEMINI_API_KEY is not set. Get one at https://aistudio.google.com/apikey');
    }
    _geminiClient = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
  }
  return _geminiClient;
}

function getOpenAIClient() {
  if (!_openaiClient) {
    if (!process.env.OPENAI_API_KEY) {
      throw new Error('OPENAI_API_KEY is not set. Get one at https://platform.openai.com/api-keys');
    }
    _openaiClient = new OpenAI({
      apiKey: process.env.OPENAI_API_KEY,
      baseURL: process.env.OPENAI_BASE_URL || 'https://api.openai.com/v1',
    });
  }
  return _openaiClient;
}

async function callAI(systemPrompt, userPrompt, options = {}) {
  if (AI_PROVIDER === 'groq') {
    // Groq uses OpenAI-compatible API
    const response = await getGroqClient().chat.completions.create({
      model: MODEL,
      temperature: options.temperature || 0,
      max_tokens: options.max_tokens || 2048,
      response_format: options.json ? { type: 'json_object' } : undefined,
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt },
      ],
    });
    return response.choices[0].message.content;
  } else if (AI_PROVIDER === 'gemini') {
    const model = getGeminiClient().getGenerativeModel({
      model: MODEL,
      generationConfig: {
        temperature: options.temperature || 0,
        maxOutputTokens: options.max_tokens || 2048,
        responseMimeType: options.json ? 'application/json' : 'text/plain',
      },
    });

    const prompt = `${systemPrompt}\n\n${userPrompt}`;
    const result = await model.generateContent(prompt);
    const text = result.response.text();
    
    // Clean up response if needed
    if (options.json) {
      const cleaned = text.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
      return cleaned;
    }
    
    return text;
  } else {
    const response = await getOpenAIClient().chat.completions.create({
      model: MODEL,
      temperature: options.temperature || 0,
      max_tokens: options.max_tokens || 2048,
      response_format: options.json ? { type: 'json_object' } : undefined,
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt },
      ],
    });
    return response.choices[0].message.content;
  }
}


function formatSourceFiles(files, maxFiles = 5, maxChars = 1500) {
  return files.slice(0, maxFiles)
    .map(f => `--- ${f.path} ---\n${f.content.slice(0, maxChars)}`)
    .join('\n\n');
}

// ── Pass 1: Analyze Repository ───────────────────────────────────────────────
export async function analyzeRepo(context) {
  const sourcePreview = formatSourceFiles(context.sourceFiles, 5, 1500);

  const systemPrompt = 'You are a repository analysis expert. Analyze the provided repository and return ONLY a valid JSON object. No markdown, no code blocks, no explanations — just the raw JSON.';
  
  const userPrompt = `Analyze this GitHub repository: ${context.meta.fullName}

README (first 3000 chars):
${context.readme.slice(0, 3000)}

Key source files:
${sourcePreview}

Recent issues: ${context.issues.slice(0, 10).join(', ')}
Language: ${context.meta.language}
Description: ${context.meta.description}
Topics: ${context.meta.topics.join(', ')}

Return this exact JSON structure:
{
  "domain": "brief domain label (e.g., 'web framework', 'ML library', 'CLI tool')",
  "purpose": "one clear sentence describing what this project does",
  "tech_stack": ["Technology1", "Technology2", "Technology3"],
  "key_concepts": ["concept1", "concept2", "concept3", "concept4", "concept5"],
  "common_questions": [
    "question1 a developer would ask?",
    "question2?",
    "question3?",
    "question4?",
    "question5?"
  ],
  "tone": "technical",
  "agent_name": "kebab-case-name (e.g., express-expert)",
  "agent_title": "Human-Readable Title (e.g., Express.js Expert)",
  "architecture_pattern": "MVC|microservices|monolith|plugin|event-driven|library|CLI|other",
  "notable_patterns": ["pattern1", "pattern2"]
}`;

  const response = await callAI(systemPrompt, userPrompt, { json: true, max_tokens: 1200 });
  return JSON.parse(response);
}

// ── Pass 2: Generate GitAgent Files ─────────────────────────────────────────
export async function generateAgentFiles(context, analysis) {
  const sourcePreview = formatSourceFiles(context.sourceFiles, 6, 2000);
  const repoUrl = `https://github.com/${context.owner}/${context.repo}`;

  const systemPrompt = `You generate gitagent standard files (v0.1.0 spec). 
Return ONLY a JSON object. All values are complete file contents as strings.
Rules for generated files:
- agent.yaml: valid YAML, name in kebab-case, all referenced skills must be in skills array
- SOUL.md: first person, expert persona, minimum 5 sections, specific to this repo
- RULES.md: at least 5 "Must Always" and 5 "Must Never" rules, domain-specific
- SKILL.md files: valid YAML frontmatter with name and description fields, clear step-by-step instructions`;

  const userPrompt = `Generate complete gitagent files for: ${context.meta.fullName}
Repository URL: ${repoUrl}

Analysis:
- Domain: ${analysis.domain}
- Purpose: ${analysis.purpose}  
- Tech Stack: ${analysis.tech_stack.join(', ')}
- Key Concepts: ${analysis.key_concepts.join(', ')}
- Common Questions: ${analysis.common_questions.join(' | ')}
- Architecture: ${analysis.architecture_pattern}
- Tone: ${analysis.tone}
- Agent Name: ${analysis.agent_name}

Source files (for SOUL.md domain expertise and knowledge):
${sourcePreview.slice(0, 7000)}

Return this exact JSON (all values are complete file content strings):
{
  "agent_yaml": "complete agent.yaml content — use name: ${analysis.agent_name}, version: 0.1.0, include model preferred/fallback, skills, runtime, tags",
  "soul_md": "complete SOUL.md — 5 sections: Core Identity, Communication Style, Values & Principles, Domain Expertise (reference actual files like lib/router.js), Collaboration Style",
  "rules_md": "complete RULES.md — sections: Must Always (5+ rules), Must Never (5+ rules), Output Constraints, Interaction Boundaries, Safety & Ethics",
  "skill_answer_questions": "complete SKILL.md with YAML frontmatter (name: answer-questions, description, allowed-tools: Bash Read) — step-by-step instructions for answering ${context.meta.language} questions about ${context.repo}",
  "skill_explain_architecture": "complete SKILL.md with YAML frontmatter (name: explain-architecture) — instructions for explaining ${analysis.architecture_pattern} architecture with file references",
  "skill_debug_issues": "complete SKILL.md with YAML frontmatter (name: debug-issues) — instructions for debugging ${context.meta.language} issues in ${context.repo}",
  "knowledge_architecture": "400-word technical architecture summary based on the actual source files — mention specific file paths, key functions, data flow",
  "knowledge_index_yaml": "complete knowledge/index.yaml listing the architecture.md file with tags and priority"
}`;

  const response = await callAI(systemPrompt, userPrompt, { 
    json: true, 
    temperature: 0.3, 
    max_tokens: 4096 
  });
  
  return JSON.parse(response);
}
