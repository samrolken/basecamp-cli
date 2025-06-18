# Basecamp MCP Server Architecture

## Overview

This is a clean, plugin-based MCP (Model Context Protocol) server for interacting with the Basecamp API. The architecture prioritizes simplicity, maintainability, and extensibility.

## Directory Structure

```
basecamp-server/
├── server.js              # Main entry point - loads tools and provides API glue
├── src/
│   └── tools/            # Self-contained tool definitions
│       ├── index.js      # Tool loader and registry
│       ├── listProjects.js
│       ├── getProject.js
│       ├── getAllPeople.js
│       ├── createTodo.js
│       └── ...           # Each tool in its own file
├── .env                  # Environment variables
├── package.json          # Dependencies
├── README.md            # User documentation
└── ARCHITECTURE.md      # This file
```

## Design Principles

1. **Plugin-based**: Each tool is self-contained with its definition and handler
2. **Dynamic Loading**: Tools are loaded automatically from the tools directory
3. **No Hardcoding**: No if statements or manual routing in server.js
4. **Clean Separation**: Server provides infrastructure, tools provide functionality

## How It Works

### 1. Entry Point (`server.js`) - ~100 lines

- Sets up the MCP server infrastructure
- Provides the `basecampRequest` helper for API calls
- Dynamically loads all tools from the tools directory
- Delegates all tool handling to the tool registry

### 2. Tool Loader (`src/tools/index.js`)

- Scans the tools directory for tool modules
- Creates a registry with methods to:
  - Get tool definitions for MCP
  - Execute tools by name
  - Handle errors consistently

### 3. Tool Files (`src/tools/*.js`)

Each tool exports a standardized object:

```javascript
export const tool = {
  name: 'toolName',
  description: 'What this tool does',
  inputSchema: {
    // JSON Schema for parameters
  },
  handler: async (args, basecampRequest) => {
    // Tool implementation
    return result;
  }
};
```

### 4. Tool Flow

1. MCP client calls a tool
2. `server.js` passes request to tool registry
3. Registry finds and executes the tool's handler
4. Handler uses `basecampRequest` for API calls
5. Result is formatted and returned

## Adding New Tools

To add a new tool, simply create a new file in `src/tools/`:

```javascript
// src/tools/myNewTool.js
export const tool = {
  name: 'myNewTool',
  description: 'Does something new',
  inputSchema: {
    type: 'object',
    properties: {
      param1: { type: 'string', description: 'First parameter' }
    },
    required: ['param1']
  },
  handler: async (args, basecampRequest) => {
    const result = await basecampRequest(`/endpoint/${args.param1}`);
    return { data: result };
  }
};
```

That's it! The tool will be automatically loaded and available.

## Authentication

Uses OAuth 2.0 with environment variables:
- `BASECAMP_ACCOUNT_ID`: Your Basecamp account ID
- `BASECAMP_ACCESS_TOKEN`: OAuth 2.0 access token

## Benefits

- **Extensible**: Add tools without touching server.js
- **Maintainable**: Each tool is isolated
- **Testable**: Tools can be tested independently
- **Clean**: No repetitive code or massive switch statements