# Basecamp CLI & MCP Server

A powerful command-line interface and MCP server for Basecamp 3. Manage projects, todos, messages, schedules, and more directly from your terminal or through AI assistants.

## Features

- **Full CLI** - Complete command-line interface with 65+ commands
- **Multi-account support** - Switch between multiple Basecamp accounts seamlessly
- **Interactive shell** - REPL mode with context and tab completion
- **MCP Server** - Model Context Protocol server for AI assistants
- **Flexible output** - Tables for humans, JSON for scripts
- **OAuth authentication** - Secure token-based auth with automatic refresh

---

## Table of Contents

- [Installation](#installation)
- [Quick Start](#quick-start)
- [Authentication](#authentication)
- [CLI Commands](#cli-commands)
- [Interactive Shell](#interactive-shell)
- [Scripting](#scripting)
- [MCP Server](#mcp-server)
- [Troubleshooting](#troubleshooting)

---

## Installation

```bash
# Clone the repository
git clone https://github.com/yourusername/basecamp-mcp.git
cd basecamp-mcp

# Install dependencies
npm install

# Link globally (optional, for "basecamp" command anywhere)
npm link
```

---

## Quick Start

### 1. Create OAuth App

Create an integration at https://launchpad.37signals.com/integrations

**Required settings:**
- **Redirect URI**: `http://localhost:8888/callback`

Save your **Client ID** and **Client Secret**.

### 2. Authenticate

```bash
# Interactive OAuth login (automatically adds ALL your accessible accounts)
./bin/basecamp.js auth login

# Or if you have existing .env credentials
./bin/basecamp.js auth migrate
```

### 3. Use the CLI

```bash
# List your projects
./bin/basecamp.js projects list

# Use a different account
./bin/basecamp.js --account digital-counsel projects list

# Enter interactive mode
./bin/basecamp.js
```

---

## Authentication

### Commands

| Command | Description |
|---------|-------------|
| `auth login` | OAuth login - automatically adds all accessible accounts |
| `auth logout [name]` | Remove an account |
| `auth list` | List all configured accounts |
| `auth switch <name>` | Set default account |
| `auth status` | Show current account status |
| `auth accounts` | List all Basecamp accounts you have access to |
| `auth add <id>` | Add a specific account by ID |
| `auth refresh [name]` | Manually refresh access token |
| `auth migrate` | Import credentials from .env file |
| `auth session-login` | Setup browser session for inline attachments |
| `auth session-logout` | Clear browser session credentials |

### Multi-Account Usage

When you login, the CLI automatically discovers and adds **all** Basecamp accounts associated with your identity:

```bash
$ ./bin/basecamp.js auth login
# Opens browser for OAuth...

✓ Added 4 accounts:
  - kennedy-technology
  - digital-counsel
  - runway-extenders
  - poppins

User: Sam Kennedy
Email: sam@example.com
```

Switch between accounts:

```bash
# Use --account flag with any command
./bin/basecamp.js --account digital-counsel projects list

# Or set a different default
./bin/basecamp.js auth switch digital-counsel
```

### View Available Accounts

```bash
$ ./bin/basecamp.js auth accounts

Basecamp Accounts for Sam Kennedy:

  1. Kennedy Technology
     ID: 5779042
     Product: Basecamp 3

  2. Digital Counsel [configured]
     ID: 5786319
     Product: Basecamp 3
  ...
```

### Configuration

Credentials are stored in `~/.basecamp/config.json` with secure permissions (0600). Tokens are automatically refreshed when they expire.

### Session Authentication (for Inline Attachments)

Basecamp has two types of attachments:
- **Vault uploads** - Files in Docs & Files, accessible via OAuth
- **Inline attachments** - Images embedded in cards/messages/comments, require browser session

To download inline attachments, you need to setup browser session authentication:

```bash
# Setup session (one-time)
./bin/basecamp.js auth session-login

# Enter your Basecamp email and password
# Password is stored locally for auto-refresh when session expires
```

Once configured, `auth status` shows your session:

```bash
$ ./bin/basecamp.js auth status

Current Account: poppins

  Name: Poppins
  Token: Valid (Expires in 13 days)
  Session: Configured (Last login: 2 hours ago)
```

**How it works:**
- Session cookies are obtained by logging into launchpad.37signals.com
- Cookies are cached locally and reused for subsequent downloads
- When cookies expire, they're automatically refreshed using stored credentials
- If no session is configured, downloads show a helpful message with instructions

### Automatic Attachment Downloads

When session credentials are configured, **inline attachments are automatically downloaded** and cached locally. This works in both CLI and MCP server modes.

**CLI Example:**
```bash
$ ./bin/basecamp.js cards get 123456 -p 44773792 --json
{
  "card": {
    "title": "Design Review",
    "attachments": [
      {
        "filename": "mockup.png",
        "download_url": "https://storage.3.basecamp.com/...",
        "local_path": "/tmp/basecamp-attachments/BAh7CEki_mockup.png",
        "requires_browser_auth": true
      }
    ]
  }
}
```

**How it works:**
- Attachments are cached to `/tmp/basecamp-attachments/`
- Files are cached by SGID (unique identifier) - same file won't be re-downloaded
- The `local_path` field is added to each attachment that was successfully downloaded
- If session is not configured, `local_path` is simply omitted (no errors)

**MCP Server:** AI assistants can read the `local_path` directly to view images and files attached to cards, messages, comments, etc.

---

## CLI Commands

### Global Options

These flags work with **every command**:

| Flag | Alias | Description |
|------|-------|-------------|
| `--account <name>` | `-a` | Use a specific account |
| `--json` | `-j` | Output as JSON (for scripting) |
| `--verbose` | `-v` | Return full API response |
| `--fields <list>` | `-f` | Comma-separated fields to return |
| `--help` | `-h` | Show help |
| `--version` | `-V` | Show version |

### Output Formats

**Default (Table)**
```
$ ./bin/basecamp.js projects list
┌──────────┬─────────────────────────────┬────────┬──────────────┐
│ Id       │ Name                        │ Status │ Created At   │
├──────────┼─────────────────────────────┼────────┼──────────────┤
│ 44773792 │ Poppins Product Engineering │ active │ Nov 12, 2025 │
└──────────┴─────────────────────────────┴────────┴──────────────┘
1 item
```

**JSON**
```bash
$ ./bin/basecamp.js projects list --json
{
  "projects": [
    {
      "id": 44773792,
      "name": "Poppins Product Engineering",
      "status": "active"
    }
  ]
}
```

---

### Projects

```bash
projects list [--status <status>] [--include-dock]
projects get <id> [--include-dock] [--include-metrics]
projects create --name <name> [--description <desc>]
projects update <id> --name <name> [--description <desc>]
projects trash <id>
```

**Examples:**
```bash
# List all active projects
./bin/basecamp.js projects list

# Get project with tools/dock info
./bin/basecamp.js projects get 44773792 --include-dock

# Create a new project
./bin/basecamp.js projects create --name "Q1 Planning" -d "Q1 2026 initiatives"
```

---

### Todos

```bash
todos list --project <id> --list <id> [--completed] [--page <n>]
todos get <id> --project <id>
todos create --project <id> --list <id> --content <text> [options]
todos update <id> --project <id> --content <text> [options]
todos complete <id> --project <id>
```

**Options for create/update:**

| Option | Alias | Description |
|--------|-------|-------------|
| `--content` | `-c` | Todo text (required) |
| `--description` | `-d` | HTML description |
| `--due` | | Due date (YYYY-MM-DD) |
| `--starts` | | Start date (YYYY-MM-DD) |
| `--assignees` | | Person IDs to assign |
| `--notify` | | Notify assignees |

**Examples:**
```bash
# List incomplete todos
./bin/basecamp.js todos list -p 44773792 -l 123456

# Create with due date and assignee
./bin/basecamp.js todos create -p 44773792 -l 123456 \
  --content "Review PR" \
  --due 2026-01-20 \
  --assignees 50431924

# Mark complete
./bin/basecamp.js todos complete 789012 -p 44773792
```

---

### Todo Lists

```bash
todolists list --project <id> --todoset <id> [--status <status>]
todolists get <id> --project <id>
todolists create --project <id> --todoset <id> --name <name> [--description <desc>]
```

**Examples:**
```bash
# List todo lists (get todoset ID from "projects get <id> --include-dock")
./bin/basecamp.js todolists list -p 44773792 -t 123456

# Create a new list
./bin/basecamp.js todolists create -p 44773792 -t 123456 --name "Sprint 1"
```

---

### Messages

```bash
messages list --project <id> --board <id> [--page <n>]
messages get <id> --project <id>
messages create --project <id> --board <id> --subject <subj> [--content <html>] [--status active]
messages update <id> --project <id> [--subject <subj>] [--content <html>]
messages pin <id> --project <id> [--unpin]
messages board --project <id> --board <id>
```

**Examples:**
```bash
# Post an announcement
./bin/basecamp.js messages create -p 44773792 -b 123456 \
  --subject "Team Update" \
  --content "<p>Great progress this week!</p>" \
  --status active

# Pin important message
./bin/basecamp.js messages pin 789012 -p 44773792
```

---

### Documents

```bash
documents list --project <id> --vault <id> [--page <n>]
documents get <id> --project <id>
documents create --project <id> --vault <id> --title <title> --content <html> [--status active]
documents update <id> --project <id> [--title <title>] [--content <html>]
documents trash <id> --project <id>
```

**Examples:**
```bash
# Create a document
./bin/basecamp.js documents create -p 44773792 -v 123456 \
  --title "API Documentation" \
  --content "<h1>Getting Started</h1><p>...</p>" \
  --status active
```

---

### Campfire (Chat)

```bash
campfire list [--page <n>]
campfire lines --project <id> --campfire <id> [--page <n>]
campfire send --project <id> --campfire <id> --content <message>
campfire info --project <id> --campfire <id>
campfire delete-line --project <id> --campfire <id> --line <id>
```

**Examples:**
```bash
# List all campfires
./bin/basecamp.js campfire list

# Send a message
./bin/basecamp.js campfire send -p 44773792 -c 123456 -m "Deploying to production!"

# Get recent messages
./bin/basecamp.js campfire lines -p 44773792 -c 123456
```

---

### Schedule

```bash
schedule list --project <id> --schedule <id> [--status <status>] [--page <n>]
schedule get <id> --project <id>
schedule create --project <id> --schedule <id> --summary <text> --starts <iso> --ends <iso> [options]
schedule update <id> --project <id> --summary <text> --starts <iso> --ends <iso> [options]
schedule info --project <id> --schedule <id>
```

**Options:**

| Option | Description |
|--------|-------------|
| `--summary` | Event title |
| `--starts` | Start datetime (ISO 8601) |
| `--ends` | End datetime (ISO 8601) |
| `--description, -d` | HTML description |
| `--all-day` | All day event |
| `--notify` | Notify participants |

**Examples:**
```bash
# Create a meeting
./bin/basecamp.js schedule create -p 44773792 -s 123456 \
  --summary "Sprint Planning" \
  --starts "2026-01-15T10:00:00Z" \
  --ends "2026-01-15T11:00:00Z" \
  --notify
```

---

### Cards (Kanban)

```bash
cards list --project <id> --column <id>
cards get <id> --project <id>
cards create --project <id> --column <id> --title <title> [--content <html>] [--due <date>] [--assignees <ids|names>]
cards update <id> --project <id> [--title] [--content] [--column <id>] [--due] [--assignees <ids|names>]
cards columns --project <id> --table <id>
cards create-column --project <id> --table <id> --title <title>
cards table --project <id> --table <id>
```

**Examples:**
```bash
# List columns
./bin/basecamp.js cards columns -p 44773792 -t 123456

# Create a card
./bin/basecamp.js cards create -p 44773792 -c 789012 \
  --title "Fix login bug" \
  --due 2026-01-20

# Move card to different column
./bin/basecamp.js cards update 111111 -p 44773792 --column 999999
```

---

### People

```bash
people list
people project --project <id>
```

**Examples:**
```bash
# List everyone across all projects
./bin/basecamp.js people list

# List project members
./bin/basecamp.js people project -p 44773792
```

---

### Assignee Management

Assign people to cards and todos by **ID** or **name**.

**By ID:**
```bash
./bin/basecamp.js cards create -p 44773792 -c 123 -t "Design task" --assignees 1049716126
./bin/basecamp.js cards update 456 -p 44773792 --assignees 1049716126 1049716127
```

**By Name (CLI resolves to ID automatically):**
```bash
./bin/basecamp.js cards create -p 44773792 -c 123 -t "Design task" --assignees "John Smith"
./bin/basecamp.js cards update 456 -p 44773792 --assignees "John" "Sarah"
./bin/basecamp.js todos create -p 44773792 -l 789 -c "Review docs" --assignees "Sarah"
```

**Name Matching:**
- Exact match first (case-insensitive)
- Then "starts-with" match
- Then "contains" match
- If multiple matches, you'll see options with IDs

**Disambiguation:**
```bash
# If "John" matches multiple people:
Error: "John" matches multiple people:
  - John Smith (id: 1049716126)
  - John Doe (id: 1049716127)
Please be more specific or use the ID directly.

# Force ID or name lookup with prefix:
--assignees "id:1049716126"
--assignees "name:John Smith"
```

**MCP Server (AI Agents):**

MCP tools accept person IDs only. To assign by name:
1. Call `getProjectPeople` to get the people list
2. Find the person by name
3. Call create/update with the ID

---

### Activity

```bash
activity latest [--project <id>] [--limit <n>] [--status <status>]
activity events --project <id> --recording <id> [--since <iso>] [--page <n>]
activity recordings --type <type> [--project <id>] [--status <status>] [--page <n>]
activity templates [--status <status>]
```

**Recording Types:** `Comment`, `Document`, `Message`, `Todo`, `Todolist`, `Upload`, `Vault`

**Examples:**
```bash
# Recent activity across all projects
./bin/basecamp.js activity latest --limit 20

# All todos across projects
./bin/basecamp.js activity recordings --type Todo
```

---

### Comments

```bash
comments list --project <id> --recording <id> [--page <n>]
comments get <id> --project <id>
comments create --project <id> --recording <id> --content <html>
comments update <id> --project <id> --content <html>
comments trash <id> --project <id>
```

**Examples:**
```bash
# Add comment to a todo
./bin/basecamp.js comments create -p 44773792 -r 123456 \
  --content "<p>Looks good to me!</p>"
```

---

### Uploads

```bash
uploads list --project <id> --vault <id> [--page <n>]
uploads get <id> --project <id>
uploads create --project <id> --vault <id> --attachment <sgid> [--base-name <name>] [--description <html>]
uploads update <id> --project <id> [--base-name <name>] [--description <html>]
uploads attachment --file <path> --name <filename> [--type <mime>]
uploads download --url <url>
```

**Examples:**
```bash
# Upload a file (two-step process)
# 1. Create attachment
./bin/basecamp.js uploads attachment --file ./report.pdf --name report.pdf

# 2. Create upload with the returned SGID
./bin/basecamp.js uploads create -p 44773792 -v 123456 --attachment <sgid>
```

---

### Attachments

Download inline attachments (images embedded in cards/messages/comments):

```bash
attachments download <url> [--output <filename>]
```

**Examples:**
```bash
# Download an inline image
./bin/basecamp.js attachments download "https://storage.3.basecamp.com/..." -o screenshot.png

# Get attachment URLs from a card (look for "attachments" in output)
./bin/basecamp.js cards get 123456 -p 44773792 --verbose --json
```

**Note:** Inline attachments require session authentication. See [Session Authentication](#session-authentication-for-inline-attachments) to set up.

---

### Vaults (Folders)

```bash
vaults list --project <id> --vault <id> [--page <n>]
vaults get <id> --project <id>
vaults create --project <id> --parent <id> --title <title>
vaults update <id> --project <id> --title <title>
```

---

## Interactive Shell

Launch the interactive shell by running with no arguments:

```bash
$ ./bin/basecamp.js

Initializing...
Loaded 65 commands

Basecamp Interactive Shell
Type 'help' for commands, 'exit' to quit

basecamp [poppins]>
```

### Shell Features

- **Tab completion** for commands and options
- **Command history** (persisted between sessions)
- **Context management** to avoid repeating project/list IDs
- **Account indicator** in prompt

### Shell Commands

| Command | Description |
|---------|-------------|
| `use project <id>` | Set current project context |
| `use todolist <id>` | Set current todo list context |
| `context` | Show current context |
| `clear` | Clear screen |
| `clear context` | Clear all context |
| `history` | Show command history |
| `help` | Show help |
| `exit` / `quit` | Exit shell |

### Context Example

```bash
basecamp [poppins]> use project 44773792
Context set: Poppins Product Engineering

basecamp [poppins] Poppins Product Engineering> todolists list -t 123456
# No need for -p flag - uses context

basecamp [poppins] Poppins Product Engineering> use todolist 789012

basecamp [poppins] .../Sprint 1> todos list
# No need for -p or -l flags - uses context

basecamp [poppins] .../Sprint 1> todos create --content "New task"
# Creates in the current project and list
```

---

## Scripting

### JSON Output

```bash
# Get project IDs
./bin/basecamp.js projects list --json | jq '.projects[].id'

# Get incomplete todos
./bin/basecamp.js todos list -p 44773792 -l 123456 --json | \
  jq '.[] | select(.completed == false)'
```

### Batch Operations

```bash
# Complete all todos in a list
for id in $(./bin/basecamp.js todos list -p 44773792 -l 123456 --json | jq -r '.[].id'); do
  ./bin/basecamp.js todos complete $id -p 44773792
done
```

### Cross-Account Operations

```bash
# List projects from all accounts
for acc in kennedy-technology digital-counsel poppins; do
  echo "=== $acc ==="
  ./bin/basecamp.js --account $acc projects list
done
```

---

## MCP Server

This project also includes an MCP (Model Context Protocol) server for AI assistants like Claude.

### Running the Server

```bash
npm start
```

### Authentication

The MCP server uses the **same authentication infrastructure as the CLI**. This means:

- **Automatic token refresh** - No more manual refresh needed when tokens expire
- **Multi-account support** - Use `BASECAMP_ACCOUNT` env var to select account
- **Unified credentials** - Works with `~/.basecamp/config.json` or legacy `.env`

**Account resolution priority:**
1. `BASECAMP_ACCOUNT` environment variable
2. Default account in `~/.basecamp/config.json`
3. First account in config
4. Legacy `.env` file (backwards compatible)

**Examples:**

```bash
# Use default account from config
npm start

# Use specific account
BASECAMP_ACCOUNT=digital-counsel npm start

# Legacy .env mode (still works)
# Just have BASECAMP_ACCOUNT_ID and BASECAMP_ACCESS_TOKEN in .env
npm start
```

### Claude Desktop Configuration

Add to `~/Library/Application Support/Claude/claude_desktop_config.json`:

```json
{
  "mcpServers": {
    "basecamp": {
      "command": "node",
      "args": ["/path/to/basecamp-mcp/server.js"],
      "env": {
        "NODE_ENV": "production"
      }
    }
  }
}
```

**Multi-account configuration:**

```json
{
  "mcpServers": {
    "basecamp-work": {
      "command": "node",
      "args": ["/path/to/basecamp-mcp/server.js"],
      "env": {
        "BASECAMP_ACCOUNT": "work-account"
      }
    },
    "basecamp-personal": {
      "command": "node",
      "args": ["/path/to/basecamp-mcp/server.js"],
      "env": {
        "BASECAMP_ACCOUNT": "personal-account"
      }
    }
  }
}
```

### MCP Tools

The server provides 65+ tools covering the complete Basecamp API:

- **Projects**: `listProjects`, `getProject`, `createProject`, `updateProject`, `trashProject`
- **Todos**: `getTodoList`, `createTodo`, `getTodo`, `updateTodo`, `completeTodo`
- **Messages**: `getMessages`, `createMessage`, `getMessage`, `updateMessage`, `pinMessage`
- **Documents**: `getDocuments`, `createDocument`, `getDocument`, `updateDocument`, `trashDocument`
- **Campfire**: `getCampfires`, `getCampfireLines`, `createCampfireLine`, `deleteCampfireLine`
- **Schedule**: `getScheduleEntries`, `createScheduleEntry`, `updateScheduleEntry`
- **Cards**: `getCardTableCards`, `createCardTableCard`, `updateCardTableCard`
- **And more...**

### Response Modes

All tools support three response modes:

1. **Default** - Returns only essential fields (78-92% smaller)
2. **Custom Fields** - `fields: "id,name,description"`
3. **Verbose** - Complete API response

---

## Troubleshooting

### Token Expired

```bash
# Manually refresh
./bin/basecamp.js auth refresh

# Or re-login
./bin/basecamp.js auth login
```

### Account Not Found

```bash
# List configured accounts
./bin/basecamp.js auth list

# List all accessible accounts
./bin/basecamp.js auth accounts

# Add missing account
./bin/basecamp.js auth add <account-id>
```

### 404 Errors

The Basecamp account may be inactive or empty:

```bash
# Check which accounts you can access
./bin/basecamp.js auth accounts
```

### Getting IDs

Many commands require IDs for projects, todo lists, etc. Here's how to find them:

```bash
# Get project ID
./bin/basecamp.js projects list

# Get todoset ID (needed for todolists)
./bin/basecamp.js projects get <project-id> --include-dock
# Look for "todoset" in the dock

# Get message board ID
./bin/basecamp.js projects get <project-id> --include-dock
# Look for "message_board" in the dock

# Get schedule ID
./bin/basecamp.js projects get <project-id> --include-dock
# Look for "schedule" in the dock
```

---

## Project Structure

```
basecamp-mcp/
├── bin/
│   └── basecamp.js           # CLI entry point
├── src/
│   ├── cli/
│   │   ├── index.js          # CLI setup with yargs
│   │   ├── commands/         # Command modules (15 files)
│   │   │   ├── auth.js
│   │   │   ├── projects.js
│   │   │   ├── todos.js
│   │   │   ├── attachments.js
│   │   │   └── ...
│   │   ├── resolvers/
│   │   │   └── people.js     # Name-to-ID resolution
│   │   ├── shell.js          # Interactive REPL
│   │   ├── output.js         # Table/JSON formatters
│   │   └── adapter.js        # Tool bridge
│   ├── auth/
│   │   ├── ConfigManager.js  # ~/.basecamp/config.json
│   │   ├── TokenManager.js   # Token refresh
│   │   ├── AccountResolver.js
│   │   ├── SessionManager.js # Browser session for inline attachments
│   │   └── OAuthFlow.js      # OAuth handling
│   ├── attachments/
│   │   ├── parser.js         # Parse <bc-attachment> from HTML
│   │   └── AttachmentProcessor.js  # Auto-download & caching
│   ├── tools/                # 65+ Basecamp API tools
│   └── BaseTool.js           # Base class for tools
├── server.js                 # MCP server entry point
└── package.json
```

---

## Environment Variables

| Variable | Description |
|----------|-------------|
| `BASECAMP_ACCOUNT` | Select account by slug (works for both CLI and MCP server) |

**Legacy `.env` variables** (backwards compatible, used as fallback):

| Variable | Description |
|----------|-------------|
| `BASECAMP_ACCOUNT_ID` | Basecamp account ID |
| `BASECAMP_ACCESS_TOKEN` | OAuth access token |
| `BASECAMP_REFRESH_TOKEN` | OAuth refresh token (enables auto-refresh) |
| `BASECAMP_CLIENT_ID` | OAuth client ID |
| `BASECAMP_CLIENT_SECRET` | OAuth client secret |

**Note:** The recommended approach is to use `basecamp auth login` which stores credentials in `~/.basecamp/config.json`. The `.env` file is supported for backwards compatibility but lacks multi-account support and token expiry tracking.

---

## License

MIT
