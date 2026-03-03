# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview
A Basecamp 3 integration providing both an MCP server (for AI assistants) and a full CLI (for humans). Both share the same tool infrastructure and authentication system. ESM module project (`"type": "module"` in package.json).

## Commands

```bash
npm install          # Install dependencies
npm start            # Run MCP server (node server.js)
npm run cli          # Run CLI (node bin/basecamp.js)
npm test             # Test Basecamp API connection
npm run test:endpoints  # Test specific API endpoints
npm run setup        # Initial OAuth setup (generates .env)
```

CLI usage: `./bin/basecamp.js <resource> <command> [options]` (e.g., `./bin/basecamp.js projects list`)

## Architecture

### Dual Entry Points, Shared Tools
- `server.js` — MCP server entry point. Creates `AccountResolver`, gets `basecampRequest`, loads tools dynamically, registers MCP handlers.
- `bin/basecamp.js` → `src/cli/index.js` — CLI entry point using yargs. Each resource (projects, todos, cards, etc.) is a command module in `src/cli/commands/`.
- Both entry points use the same tool registry from `src/tools/index.js` via `loadTools()` + `createToolRegistry()`.

### Tool System (`src/tools/`)
Each file exports a single `BaseTool` subclass as its default export. Tools are dynamically loaded by scanning the directory — no registration step needed. To add a new tool, just create a file.

Every tool must:
1. Extend `BaseTool` from `src/BaseTool.js`
2. Define `static metadata = { name, description }`
3. Override `getDefaultFields()` — returns array of field names for default response mode
4. Override `async execute(args, basecampRequest)` — makes API calls and returns data
5. Override `static getInputSchema()` if the tool has parameters beyond `verbose`/`fields`

The `BaseTool` base class provides three response modes (via `formatResponse()`):
- **Default**: Only fields from `getDefaultFields()`
- **Custom**: Only fields from the `fields` comma-separated parameter
- **Verbose**: Full API response unchanged

For tool input schemas, the base class provides `verbose` and `fields` parameters. Subclasses merge additional properties via `static getInputSchema()` calling `super.getInputSchema()`.

### CLI-to-Tool Bridge (`src/cli/adapter.js`)
- `commandToToolMap` maps CLI commands (e.g., `cards create`) to tool names (e.g., `createCardTableCard`)
- `transformArgs()` converts CLI kebab-case flags to camelCase tool parameters, with special mappings like `--project` → `projectId`, `--list` → `todoListId`
- `resolveAssigneeArgs()` resolves name-based assignees to IDs before tool execution (CLI-only feature; MCP tools accept IDs directly)

### Authentication (`src/auth/`)
- `AccountResolver` — Central auth orchestrator. Priority: CLI flag → `BASECAMP_ACCOUNT` env var → config default → first config account → legacy `.env` fallback. Creates `basecampRequest` functions with auto-refresh on 401.
- `ConfigManager` — Reads/writes `~/.basecamp/config.json` (multi-account credentials)
- `TokenManager` — OAuth token refresh logic
- `SessionManager` — Browser session cookies for downloading inline attachments (separate from OAuth)

### Attachment Processing (`src/attachments/`)
Post-processes tool responses to parse `<bc-attachment>` tags from HTML content and optionally auto-download inline attachments using browser session cookies. Cached to `/tmp/basecamp-attachments/`. This runs in `toolRegistry.execute()` after every tool call (except verbose mode).

### CLI Output (`src/cli/output.js`)
`formatOutput(data, options)` handles table display for humans and JSON for scripts. Automatically unwraps single-key objects (e.g., `{projects: [...]}` renders as a table of the array).

## Basecamp API Patterns
- Endpoints: `https://3.basecampapi.com/{accountId}/buckets/{projectId}/...`
- `basecampRequest(endpoint)` handles auth headers, 401 retry, and JSON parsing
- Create/update use POST/PUT with JSON body; delete operations are called "trash"
- IDs are passed as strings in tool schemas but represent numeric Basecamp IDs

## Key Conventions
- Tool files are named after their operation: `createTodo.js`, `getTodoList.js`, `listProjects.js`
- CLI command modules use `withTools(argv, callback)` pattern for lazy tool initialization
- The `formatOutput` function in CLI commands handles both `--json` and table output modes
