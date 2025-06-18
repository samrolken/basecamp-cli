# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview
This is a Model Context Protocol (MCP) server that enables AI assistants to interact with the Basecamp API through a standardized tool interface. The server provides 65+ tools covering all major Basecamp features.

## Commands

```bash
# Install dependencies
npm install

# Initial OAuth setup (generates .env file)
npm run setup

# Test Basecamp API connection
npm test

# Run the MCP server
npm start
```

## Architecture

### Plugin-Based Tool System
- Each Basecamp operation is a self-contained tool in `/src/tools/`
- Tools are dynamically loaded at runtime - no registration required
- To add a new tool, simply create a new file in `/src/tools/` following this pattern:

```javascript
export const tool = {
  name: 'toolName',
  description: 'What this tool does',
  inputSchema: {
    type: 'object',
    properties: {
      // Define parameters here
    },
    required: ['requiredParams']
  },
  handler: async (args, basecampRequest) => {
    const response = await basecampRequest('/endpoint', {
      method: 'GET/POST/PUT/DELETE',
      body: args // for POST/PUT
    });
    return response;
  }
};
```

### Key Components
- `server.js`: Main MCP server entry point (~100 lines)
- `src/tools/index.js`: Tool loader and registry
- `basecampRequest`: Helper function passed to all tools for authenticated API calls

## Development Guidelines

### Adding New Tools
1. Create a new file in `/src/tools/` named after the operation (e.g., `createTodoList.js`)
2. Export a `tool` object with name, description, inputSchema, and handler
3. Use the `basecampRequest` helper for all API calls
4. Follow the existing error handling patterns

### Testing Changes
- Use `npm test` to verify API connectivity
- For full MCP testing, configure Claude Desktop to use this server

### Environment Configuration
Required `.env` variables:
- `BASECAMP_ACCOUNT_ID`: Your Basecamp account ID
- `BASECAMP_ACCESS_TOKEN`: OAuth access token

## Basecamp API Patterns
- All endpoints start with `/buckets/{accountId}/`
- Most create operations return the created object
- Update operations use PUT with partial data
- Delete operations are typically named "trash" in Basecamp