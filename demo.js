/**
 * RepoMind Demo — Run the agent using gitclaw SDK
 * 
 * Usage:
 *   Option 1 (GitHub Models — FREE):
 *     Set GITHUB_TOKEN as OPENAI_API_KEY with GitHub Models base URL
 *     export OPENAI_API_KEY="your_github_token"
 *     export OPENAI_BASE_URL="https://models.inference.ai.azure.com"
 *     node demo.js "Analyze https://github.com/expressjs/express"
 * 
 *   Option 2 (OpenAI — paid):
 *     export OPENAI_API_KEY="sk-..."
 *     node demo.js "Analyze https://github.com/expressjs/express"
 * 
 *   Option 3 (Anthropic — paid):
 *     export ANTHROPIC_API_KEY="sk-ant-..."
 *     node demo.js --model anthropic:claude-sonnet-4-5-20250929 "Analyze https://github.com/expressjs/express"
 */

import { query } from "gitclaw";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// Parse arguments
const args = process.argv.slice(2);
let model = "openai:gpt-4o";
let prompt = "";

for (let i = 0; i < args.length; i++) {
  if (args[i] === "--model" || args[i] === "-m") {
    model = args[++i];
  } else {
    prompt = args.slice(i).join(" ");
    break;
  }
}

if (!prompt) {
  console.log(`
🧠 RepoMind — Repository Intelligence Agent

Usage:
  node demo.js "Your prompt here"
  node demo.js --model openai:gpt-4o "Your prompt here"

Examples:
  node demo.js "Analyze https://github.com/expressjs/express and generate a gitagent for it"
  node demo.js "Explain the architecture of https://github.com/facebook/react"
  node demo.js "What are the common patterns in https://github.com/tiangolo/fastapi"

Environment:
  Set OPENAI_API_KEY or ANTHROPIC_API_KEY before running.
  For FREE access via GitHub Models:
    export OPENAI_API_KEY="your_github_personal_access_token"
    export OPENAI_BASE_URL="https://models.inference.ai.azure.com"
  `);
  process.exit(0);
}

console.log("🧠 RepoMind — Starting agent...\n");
console.log(`📝 Prompt: ${prompt}`);
console.log(`🤖 Model: ${model}`);
console.log("─".repeat(60));
console.log("");

try {
  for await (const msg of query({
    prompt: prompt,
    dir: __dirname,
    model: model,
  })) {
    switch (msg.type) {
      case "delta":
        process.stdout.write(msg.content);
        break;
      case "assistant":
        console.log("\n\n" + "─".repeat(60));
        console.log("✅ RepoMind response complete.");
        if (msg.usage) {
          console.log(`📊 Tokens used: ${msg.usage.totalTokens || "N/A"}`);
        }
        break;
      case "tool_use":
        console.log(`\n🔧 Using tool: ${msg.toolName}`);
        break;
      case "tool_result":
        // Tool results are processed silently
        break;
      case "system":
        if (msg.subtype === "error") {
          console.error(`\n❌ Error: ${msg.content}`);
        }
        break;
    }
  }
} catch (error) {
  console.error(`\n❌ Failed to run agent: ${error.message}`);
  console.error("\nMake sure you have set your API key:");
  console.error("  export OPENAI_API_KEY='your_key_here'");
  console.error("\nFor FREE access via GitHub Models:");
  console.error("  export OPENAI_API_KEY='your_github_token'");
  console.error("  export OPENAI_BASE_URL='https://models.inference.ai.azure.com'");
  process.exit(1);
}
