import { query } from 'gitclaw';

const model = process.env.GITCLAW_MODEL || 'openai:gpt-4o';
if (process.env.OPENAI_BASE_URL) {
  process.env.GITCLAW_MODEL_BASE_URL = process.env.OPENAI_BASE_URL;
}

async function run() {
  console.log('Sending query...');
  try {
    for await (const msg of query({
      prompt: 'Hello this is a test',
      dir: './backend/jobs/test-dir', // Needs a dummy dir
      model,
      constraints: { maxTokens: 4096 }
    })) {
      console.log('got msg:', msg);
    }
  } catch (err) {
    console.error('Crash!', err);
  }
}

import fs from 'fs/promises';
async function setup() {
  await fs.mkdir('./backend/jobs/test-dir', { recursive: true });
  await fs.writeFile('./backend/jobs/test-dir/agent.yaml', 'name: test\nversion: 1\ndescription: Test');
  run();
}
setup();
