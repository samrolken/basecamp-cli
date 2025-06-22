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

# Test specific endpoints
npm run test:endpoints

# Run the MCP server
npm start
```

## Architecture

### Plugin-Based Tool System
- Each Basecamp operation is a self-contained tool in `/src/tools/`
- Tools are dynamically loaded at runtime - no registration required
- All tools use the BaseTool class pattern:

```javascript
import { BaseTool } from '../BaseTool.js';

export default class MyTool extends BaseTool {
  static metadata = {
    name: 'myTool',
    description: 'What this tool does'
  };

  static getInputSchema() {
    const baseSchema = super.getInputSchema();
    return {
      ...baseSchema,
      properties: {
        ...baseSchema.properties,
        customParam: { type: 'string', description: 'Custom parameter' }
      },
      required: ['customParam']
    };
  }

  getDefaultFields() {
    return ['id', 'name', 'status']; // Fields to return by default
  }

  async execute(args, basecampRequest) {
    const response = await basecampRequest('/endpoint');
    return this.formatResponse(response, args);
  }
}
```

### Key Components
- `server.js`: Main MCP server entry point (~100 lines)
- `src/tools/index.js`: Tool loader and registry
- `src/BaseTool.js`: Base class providing standardized response formatting with 3 modes:
  - **Default**: Returns only essential fields defined by each tool
  - **Custom**: Returns only fields specified in `fields` parameter
  - **Verbose**: Returns entire API response unchanged
- `src/responseTransformer.js`: Legacy response transformer (still used by some tools)
- `basecampRequest`: Helper function passed to all tools for authenticated API calls

## Development Guidelines

### Adding New Tools
1. Create a new file in `/src/tools/` named after the operation (e.g., `createTodoList.js`)
2. Extend `BaseTool` class for automatic response formatting
3. Use the `basecampRequest` helper for all API calls
4. Follow the existing error handling patterns

### Response Formatting (BaseTool)
All BaseTool-based tools automatically support these parameters:
- `verbose`: Return full API response (default: false)
- `fields`: Comma-separated list of specific fields to return
- Tool-specific parameters get added to the base schema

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