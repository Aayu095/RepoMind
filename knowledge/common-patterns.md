# Common Repository Patterns

> Reference guide for identifying architecture patterns and framework conventions across popular technologies.

## Architecture Patterns

### MVC (Model-View-Controller)
- **Indicators**: `models/`, `views/`, `controllers/` directories, or `routes/` + `templates/`
- **Common in**: Rails, Django, Laravel, Spring MVC, Express (with template engines)
- **Key files**: Route definitions, model schemas, controller handlers

### Microservices
- **Indicators**: Multiple `service-*/` directories, each with own package manifest, Docker Compose file
- **Common in**: Kubernetes-based apps, Go services, Node.js microservices
- **Key files**: Docker Compose, API gateway config, shared proto/schema files

### Monolith
- **Indicators**: Single application entry point, shared database layer, everything in one package
- **Common in**: Early-stage startups, Django apps, Rails apps
- **Key files**: Main entry point, database migrations, monolithic config

### Plugin/Extension System
- **Indicators**: Plugin registry, `plugins/` or `extensions/` directory, hook system
- **Common in**: Webpack, VS Code extensions, WordPress, Gatsby
- **Key files**: Plugin interface/base class, plugin loader, hook registry

### Event-Driven
- **Indicators**: Event emitters, message queue configs, pub/sub patterns, EventBus
- **Common in**: Node.js servers, microservices, real-time applications
- **Key files**: Event definitions, handlers/subscribers, message schemas

### CLI Application
- **Indicators**: Command parser (yargs, cobra, click), subcommand patterns, bin/ directory
- **Common in**: Developer tools, system utilities
- **Key files**: Command definitions, argument parser config, main entry

### Library/SDK
- **Indicators**: Exports/public API, type definitions, bundler config, examples/
- **Common in**: npm packages, Python packages, Rust crates
- **Key files**: Index/entry point (what gets exported), type definitions, README with API docs

## Framework Signatures

### JavaScript/TypeScript

| Framework | Key Files | Pattern |
|-----------|-----------|---------|
| **React** | `src/App.jsx`, `src/index.js`, component files | Component-based SPA |
| **Next.js** | `pages/` or `app/`, `next.config.js` | File-based routing, SSR |
| **Express** | `app.js` or `server.js`, `routes/`, middleware | Middleware chain |
| **Nest.js** | `*.module.ts`, `*.controller.ts`, `*.service.ts` | Decorators, DI, modules |
| **Vite** | `vite.config.ts`, `index.html`, `src/main.ts` | Build tool + dev server |

### Python

| Framework | Key Files | Pattern |
|-----------|-----------|---------|
| **FastAPI** | `main.py`, route decorators, Pydantic models | Async, type-hinted API |
| **Django** | `manage.py`, `settings.py`, `urls.py`, `models.py` | Full-stack MVC |
| **Flask** | `app.py`, route decorators, Blueprints | Micro-framework |
| **Click/Typer** | CLI decorators, `@app.command()` | CLI application |

### Go

| Framework | Key Files | Pattern |
|-----------|-----------|---------|
| **Gin** | `gin.Default()`, `r.GET/POST`, middleware | HTTP router |
| **Cobra** | `cmd/root.go`, `cmd/*.go`, `cobra.Command` | CLI framework |
| **Standard lib** | `net/http`, `http.HandleFunc` | Vanilla Go server |

### Rust

| Framework | Key Files | Pattern |
|-----------|-----------|---------|
| **Actix** | `HttpServer::new`, `web::resource` | Actor-based web |
| **Axum** | `Router::new`, `.route()`, extractors | Tower-based web |
| **Clap** | `#[derive(Parser)]`, `Arg`, `Command` | CLI framework |

## Common File Patterns

### Entry Points (Priority 1 for analysis)
- `index.js`, `index.ts`, `main.py`, `main.go`, `main.rs`, `App.java`
- `app.js`, `app.py`, `server.js`, `server.ts`
- `src/index.*`, `src/main.*`, `src/app.*`

### Package Manifests (Priority 2)
- `package.json` (Node.js)
- `pyproject.toml`, `setup.py`, `requirements.txt` (Python)
- `go.mod` (Go)
- `Cargo.toml` (Rust)
- `pom.xml`, `build.gradle` (Java)
- `Gemfile` (Ruby)

### Configuration
- `.env.example`, `config/`, `settings.py`
- `docker-compose.yml`, `Dockerfile`
- `.github/workflows/` (CI/CD)
- `tsconfig.json`, `.eslintrc`, `.prettierrc`

### Test Locations
- `test/`, `tests/`, `__tests__/`, `spec/`
- `*_test.go`, `*.test.ts`, `test_*.py`
