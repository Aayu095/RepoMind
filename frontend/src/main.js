/**
 * main.js — RepoMind Frontend App
 * Handles: URL form → pipeline SSE → agent chat → file viewer
 */

// ── State ─────────────────────────────────────────────────────────────────────
let currentJobId = null;
let stepStartTimes = {};
let isResponding = false;

// ── DOM refs ──────────────────────────────────────────────────────────────────
const urlForm         = document.getElementById('urlForm');
const repoUrlInput    = document.getElementById('repoUrl');
const submitBtn       = document.getElementById('submitBtn');
const terminalSection = document.getElementById('terminalSection');
const terminalBody    = document.getElementById('terminalBody');
const terminalStatus  = document.getElementById('terminalStatus');
const terminalTitle   = document.getElementById('terminalTitle');
const resultSection   = document.getElementById('resultSection');
const howSection      = document.getElementById('howSection');
const agentName       = document.getElementById('agentName');
const agentDesc       = document.getElementById('agentDesc');
const agentMeta       = document.getElementById('agentMeta');
const suggestions     = document.getElementById('suggestions');
const messages        = document.getElementById('messages');
const chatInput       = document.getElementById('chatInput');
const chatSend        = document.getElementById('chatSend');
const filesSidebar    = document.getElementById('filesSidebar');
const filesViewer     = document.getElementById('filesViewer');
const tabChat         = document.getElementById('tabChat');
const tabFiles        = document.getElementById('tabFiles');
const panelChat       = document.getElementById('panelChat');
const panelFiles      = document.getElementById('panelFiles');

// ── Demo chips ────────────────────────────────────────────────────────────────
document.querySelectorAll('.chip').forEach(chip => {
  chip.addEventListener('click', () => {
    repoUrlInput.value = chip.dataset.url;
    repoUrlInput.focus();
  });
});

// ── Tab switching ─────────────────────────────────────────────────────────────
tabChat.addEventListener('click', () => {
  tabChat.classList.add('active');
  tabFiles.classList.remove('active');
  panelChat.classList.remove('hidden');
  panelFiles.classList.add('hidden');
  // Load files lazily on switch
});

tabFiles.addEventListener('click', () => {
  tabFiles.classList.add('active');
  tabChat.classList.remove('active');
  panelFiles.classList.remove('hidden');
  panelChat.classList.add('hidden');
  loadFiles();
});

// ── Form submit ───────────────────────────────────────────────────────────────
urlForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  const url = repoUrlInput.value.trim();
  if (!url) return;

  try {
    await startPipeline(url);
  } catch (err) {
    console.error(err);
    addTerminalLine('error', 'error', err.message);
  }
});

// ── Pipeline ──────────────────────────────────────────────────────────────────
async function startPipeline(githubUrl) {
  // Reset UI
  resetUI();

  // Disable form
  submitBtn.disabled = true;
  submitBtn.querySelector('.btn-text').textContent = 'Generating...';
  repoUrlInput.disabled = true;

  // Show terminal
  terminalSection.classList.remove('hidden');
  howSection.classList.add('hidden');
  const repoLabel = extractRepoName(githubUrl);
  terminalTitle.textContent = `RepoMind → ${repoLabel}`;

  // Create job
  const res = await fetch('/api/jobs', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ github_url: githubUrl }),
  });

  if (!res.ok) {
    const err = await res.json();
    throw new Error(err.error || 'Failed to start pipeline');
  }

  const { jobId } = await res.json();
  currentJobId = jobId;

  // Stream SSE
  listenToStream(jobId);
}

function listenToStream(jobId) {
  const es = new EventSource(`/api/stream/${jobId}`);

  es.onmessage = (e) => {
    const data = JSON.parse(e.data);

    if (data.type === 'step') {
      handleStep(data);
    }

    if (data.type === 'done') {
      es.close();
      if (data.result?.error) {
        handlePipelineError(data.result.error);
      } else {
        handlePipelineDone(data.result);
      }
    }
  };

  es.onerror = () => {
    es.close();
    handlePipelineError('Connection lost. Please try again.');
  };
}

const STEP_LABELS = {
  fetch:    '📡 FETCH',
  analyze:  '🔍 ANALYZE',
  generate: '⚙️  GENERATE',
  write:    '💾 WRITE',
  ready:    '✓ READY',
  error:    '✗ ERROR',
};

function handleStep(data) {
  // Mark previous step of same type as done or update
  const existing = document.querySelector(`.t-line[data-step="${data.step}"]`);

  if (existing && data.status === 'done') {
    // Update the existing running line to done
    const icon = existing.querySelector('.t-icon');
    const detail = existing.querySelector('.t-detail');
    const timeEl = existing.querySelector('.t-time');
    icon.textContent = '✓';
    icon.className = 't-icon done';
    detail.textContent = data.detail;
    detail.className = 't-detail success';
    if (stepStartTimes[data.step]) {
      const elapsed = ((Date.now() - stepStartTimes[data.step]) / 1000).toFixed(1);
      timeEl.textContent = `${elapsed}s`;
    }
  } else if (!existing) {
    // New step
    stepStartTimes[data.step] = Date.now();
    const isRunning = data.status !== 'done' && data.status !== 'error';
    addTerminalLine(data.step, data.status, data.detail, data.step);
  }
}

function addTerminalLine(step, status, detail, stepKey = null) {
  const line = document.createElement('div');
  line.className = 't-line';
  if (stepKey) line.dataset.step = stepKey;

  const icon = status === 'done' ? '✓'
    : status === 'error' ? '✗'
    : status === 'running' ? '●'
    : '●';

  const iconClass = status === 'done' ? 'done'
    : status === 'error' ? 'error'
    : 'running';

  line.innerHTML = `
    <span class="t-icon ${iconClass}">${icon}</span>
    <span class="t-step">${STEP_LABELS[step] || step.toUpperCase()}</span>
    <span class="t-detail ${status === 'done' ? 'success' : ''}">${escHtml(detail)}</span>
    <span class="t-time"></span>
  `;
  terminalBody.appendChild(line);
  terminalBody.scrollTop = terminalBody.scrollHeight;
}

function handlePipelineDone(result) {
  terminalStatus.textContent = '✓ Complete';
  terminalStatus.className = 'terminal-status done';

  // Reset form
  submitBtn.disabled = false;
  submitBtn.querySelector('.btn-text').textContent = 'Generate Agent';
  repoUrlInput.disabled = false;

  // Show result section
  resultSection.classList.remove('hidden');
  resultSection.scrollIntoView({ behavior: 'smooth', block: 'start' });

  // Populate agent header
  agentName.textContent = result.agentTitle || `${result.repoMeta?.fullName} Expert`;
  agentDesc.textContent = result.purpose || 'Expert AI agent ready';
  agentMeta.innerHTML = `
    <span>⭐ ${(result.repoMeta?.stars || 0).toLocaleString()}</span>
    <span>📦 ${result.repoMeta?.language || 'Unknown'}</span>
  `;

  // Populate suggested questions
  if (result.commonQuestions?.length) {
    suggestions.innerHTML = '';
    result.commonQuestions.slice(0, 4).forEach(q => {
      const chip = document.createElement('button');
      chip.className = 'suggestion-chip';
      chip.textContent = q;
      chip.addEventListener('click', () => {
        chatInput.value = q;
        sendChat();
      });
      suggestions.appendChild(chip);
    });
  }

  // Welcome message
  addAgentMessage(`Hello! I'm your ${result.agentTitle || result.repoMeta?.fullName + ' Expert'}.

I've analyzed the codebase and I'm ready to help. Ask me anything about ${result.repoMeta?.fullName} — architecture, debugging, or contribution guidelines.`);

  chatInput.focus();
}

function handlePipelineError(error) {
  terminalStatus.textContent = '✗ Failed';
  terminalStatus.className = 'terminal-status';
  addTerminalLine('error', 'error', error);

  submitBtn.disabled = false;
  submitBtn.querySelector('.btn-text').textContent = 'Generate Agent';
  repoUrlInput.disabled = false;
}

// ── Chat ──────────────────────────────────────────────────────────────────────
chatSend.addEventListener('click', sendChat);
chatInput.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' && !e.shiftKey) {
    e.preventDefault();
    sendChat();
  }
});

async function sendChat() {
  const text = chatInput.value.trim();
  if (!text || isResponding || !currentJobId) return;

  chatInput.value = '';
  isResponding = true;
  chatSend.disabled = true;
  suggestions.style.display = 'none';

  // User message bubble
  addUserMessage(text);

  // Agent typing bubble
  const agentBubble = addAgentMessage('', true);

  try {
    const res = await fetch(`/api/chat/${currentJobId}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message: text }),
    });

    if (!res.ok) throw new Error('Chat request failed');

    const reader = res.body.getReader();
    const decoder = new TextDecoder();
    let buffer = '';
    let responseText = '';

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split('\n');
      buffer = lines.pop();

      for (const line of lines) {
        if (!line.startsWith('data: ')) continue;
        try {
          const data = JSON.parse(line.slice(6));
          if (data.type === 'delta') {
            responseText += data.content;
            agentBubble.textContent = responseText;
            agentBubble.classList.add('typing-cursor');
            messages.scrollTop = messages.scrollHeight;
          }
          if (data.type === 'done' || data.type === 'error') {
            agentBubble.classList.remove('typing-cursor');
            if (data.type === 'error') {
              agentBubble.textContent = '❌ ' + (data.content || 'An error occurred');
            }
          }
        } catch { /* skip parse errors */ }
      }
    }
  } catch (err) {
    agentBubble.textContent = `❌ ${err.message}`;
    agentBubble.classList.remove('typing-cursor');
  } finally {
    isResponding = false;
    chatSend.disabled = false;
    chatInput.focus();
  }
}

function addUserMessage(text) {
  const el = document.createElement('div');
  el.className = 'message user';
  el.innerHTML = `
    <div class="msg-avatar user-avatar">
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
        <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
        <circle cx="12" cy="7" r="4"></circle>
      </svg>
    </div>
    <div class="msg-bubble">${escHtml(text)}</div>
  `;
  messages.appendChild(el);
  messages.scrollTop = messages.scrollHeight;
}

function addAgentMessage(text, returnBubble = false) {
  const el = document.createElement('div');
  el.className = 'message agent';
  el.innerHTML = `
    <div class="msg-avatar agent-avatar">
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
        <path d="M12 2L2 7l10 5 10-5-10-5z"></path>
        <path d="M2 17l10 5 10-5"></path>
        <path d="M2 12l10 5 10-5"></path>
      </svg>
    </div>
    <div class="msg-bubble">${escHtml(text)}</div>
  `;
  messages.appendChild(el);
  messages.scrollTop = messages.scrollHeight;
  if (returnBubble) return el.querySelector('.msg-bubble');
}

// ── File Viewer ───────────────────────────────────────────────────────────────
let filesLoaded = false;

async function loadFiles() {
  if (filesLoaded || !currentJobId) return;
  filesLoaded = true;

  try {
    const res = await fetch(`/api/jobs/${currentJobId}/files`);
    const { files } = await res.json();

    filesSidebar.innerHTML = '';
    files.forEach((f, i) => {
      const item = document.createElement('div');
      item.className = 'file-item' + (i === 0 ? ' active' : '');
      item.innerHTML = `<span>${fileIcon(f.path)}</span>${f.path}`;
      item.addEventListener('click', () => {
        document.querySelectorAll('.file-item').forEach(el => el.classList.remove('active'));
        item.classList.add('active');
        filesViewer.innerHTML = `<pre>${escHtml(f.content)}</pre>`;
      });
      filesSidebar.appendChild(item);

      if (i === 0) {
        filesViewer.innerHTML = `<pre>${escHtml(f.content)}</pre>`;
      }
    });
  } catch (err) {
    filesViewer.innerHTML = `<div class="files-placeholder">Error loading files: ${err.message}</div>`;
  }
}

function fileIcon(path) {
  const svg = (icon) => `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">${icon}</svg>`;
  
  if (path.endsWith('.yaml') || path.endsWith('.yml')) {
    return svg('<path d="M13 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z"></path><polyline points="13 2 13 9 20 9"></polyline>');
  }
  if (path.endsWith('.md')) {
    return svg('<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline><line x1="16" y1="13" x2="8" y2="13"></line><line x1="16" y1="17" x2="8" y2="17"></line><polyline points="10 9 9 9 8 9"></polyline>');
  }
  if (path.endsWith('.js') || path.endsWith('.ts')) {
    return svg('<polyline points="16 18 22 12 16 6"></polyline><polyline points="8 6 2 12 8 18"></polyline>');
  }
  return svg('<path d="M13 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z"></path><polyline points="13 2 13 9 20 9"></polyline>');
}

// ── Utilities ─────────────────────────────────────────────────────────────────
function escHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function extractRepoName(url) {
  const match = url.match(/github\.com\/([^/]+\/[^/]+)/);
  return match ? match[1] : url;
}

function resetUI() {
  currentJobId = null;
  stepStartTimes = {};
  filesLoaded = false;
  isResponding = false;

  terminalBody.innerHTML = '';
  terminalStatus.textContent = 'Running...';
  terminalStatus.className = 'terminal-status';
  terminalSection.classList.add('hidden');
  resultSection.classList.add('hidden');
  messages.innerHTML = '';
  suggestions.innerHTML = '';
  suggestions.style.display = '';
  filesSidebar.innerHTML = '';
  filesViewer.innerHTML = '<div class="files-placeholder">← Select a file to view</div>';
  tabChat.classList.add('active');
  tabFiles.classList.remove('active');
  panelChat.classList.remove('hidden');
  panelFiles.classList.add('hidden');
}
