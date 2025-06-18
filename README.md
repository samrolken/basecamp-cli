# Basecamp MCP Server

Minimal MCP server for Basecamp integration. Currently supports listing projects.

## Setup

1. Install dependencies:
```bash
npm install
```

2. Get your Basecamp credentials:
```bash
npm run setup
```

3. Test connection:
```bash
npm test
```

## Configuration

Add to `~/Library/Application Support/Claude/claude_desktop_config.json`:
```json
{
  "mcpServers": {
    "basecamp": {
      "command": "node",
      "args": ["/Users/sam/notes/memex/mcp-servers/basecamp-server/server.js"]
    }
  }
}
```

## Current Functionality

- **listProjects** - List all projects (active, archived, or all)

## Next Steps

Additional tools will be added incrementally as needed.