# Scenario: Analyze Express.js

## User Prompt

> Analyze https://github.com/expressjs/express and generate a gitagent for it

## Expected Agent Behavior

### Phase 1: Repository Analysis

RepoMind should:
1. Fetch the Express.js README using the GitHub API
2. Fetch the file tree to understand the project structure
3. Read key source files: `lib/express.js`, `lib/application.js`, `lib/router/index.js`, `lib/request.js`, `lib/response.js`
4. Read `package.json` for dependencies and metadata
5. Note that Express is a JavaScript project (not TypeScript)
6. Identify the middleware-chain architecture pattern
7. Note the 15k+ GitHub stars and MIT license

### Phase 2: Analysis Output

Should produce a structured analysis covering:
- **Overview**: Fast, unopinionated, minimalist web framework for Node.js
- **Tech Stack**: JavaScript, Node.js, no build step
- **Architecture**: Middleware pipeline pattern
- **Key Files**: lib/express.js (entry), lib/application.js (core), lib/router/ (routing)
- **Common Questions**: How middleware works, error handling, routing, templating

### Phase 3: Agent Generation

Should generate valid gitagent files:
- `agent.yaml` with correct schema
- `SOUL.md` with Express-specific persona
- `RULES.md` with middleware-aware constraints
- At least 2 skills (answer-questions + explain-middleware or similar)

### Phase 4: Validation Reminder

Should remind the user:
```bash
npx gitagent validate
npx gitagent info
npx gitagent run -a github -p "How does Express routing work?"
```

## Success Criteria

- [ ] Analysis references actual Express source files by path
- [ ] Generated SOUL.md mentions Express-specific concepts (middleware, req/res)
- [ ] Generated agent.yaml passes schema validation
- [ ] Skills have proper YAML frontmatter
- [ ] No fabricated file paths or non-existent APIs mentioned
