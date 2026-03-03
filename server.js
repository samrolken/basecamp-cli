#!/usr/bin/env node
import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { CallToolRequestSchema, ListToolsRequestSchema } from '@modelcontextprotocol/sdk/types.js';
import { loadTools, createToolRegistry } from './src/tools/index.js';
import { AccountResolver } from './src/auth/AccountResolver.js';

// Run the server
async function main() {
  try {
    // Initialize authentication using shared AccountResolver
    // Supports: BASECAMP_ACCOUNT env var → config.json → legacy .env fallback
    // Includes automatic token refresh on 401 responses
    const resolver = new AccountResolver();
    const { basecampRequest, accountId, slug } = await resolver.createBasecampRequestForMCP();

    // Load all tools dynamically
    const tools = await loadTools();
    const toolRegistry = createToolRegistry(tools);

    console.error(`Loaded ${tools.size} tools for account ${slug || accountId}`);

    // Create MCP server
    const server = new Server(
      {
        name: 'basecamp-mcp-server',
        version: '0.2.0',
      },
      {
        capabilities: {
          tools: {},
        },
      }
    );

    // Handler for listing tools
    server.setRequestHandler(ListToolsRequestSchema, async () => {
      return {
        tools: toolRegistry.getDefinitions()
      };
    });

    // Handler for calling tools
    server.setRequestHandler(CallToolRequestSchema, async (request) => {
      const { name, arguments: args } = request.params;
      // Pass accountId/slug to enable automatic attachment downloading
      return toolRegistry.execute(name, args, basecampRequest, { accountId, accountSlug: slug });
    });

    // Connect to transport
    const transport = new StdioServerTransport();
    await server.connect(transport);

    console.error('Basecamp MCP server ready');
  } catch (error) {
    console.error('Error during server initialization:', error);
    throw error;
  }
}

main().catch((error) => {
  console.error('Fatal error:', error);
  console.error('Stack trace:', error.stack);
  process.exit(1);
});
