#!/usr/bin/env node
import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { CallToolRequestSchema, ListToolsRequestSchema } from '@modelcontextprotocol/sdk/types.js';
import dotenv from 'dotenv';
import fetch from 'node-fetch';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import { loadTools, createToolRegistry } from './src/tools/index.js';

// Get the directory of this script
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Load environment variables
dotenv.config({ path: join(__dirname, '.env') });

// Basecamp API configuration
const BASECAMP_ACCOUNT_ID = process.env.BASECAMP_ACCOUNT_ID;
const BASECAMP_ACCESS_TOKEN = process.env.BASECAMP_ACCESS_TOKEN;
const BASECAMP_API_BASE = `https://3.basecampapi.com/${BASECAMP_ACCOUNT_ID}`;
const USER_AGENT = 'Basecamp MCP Server (sam@samrolken.org)';

// Validate configuration
if (!BASECAMP_ACCOUNT_ID || !BASECAMP_ACCESS_TOKEN) {
  console.error('ERROR: BASECAMP_ACCOUNT_ID and BASECAMP_ACCESS_TOKEN must be set in .env file');
  console.error('Create a .env file with:');
  console.error('BASECAMP_ACCOUNT_ID=your_account_id');
  console.error('BASECAMP_ACCESS_TOKEN=your_access_token');
  process.exit(1);
}

// Helper function to make Basecamp API requests
async function basecampRequest(endpoint, options = {}) {
  const url = endpoint.startsWith('http') ? endpoint : `${BASECAMP_API_BASE}${endpoint}`;
  const method = options.method || 'GET';
  
  const response = await fetch(url, {
    ...options,
    headers: {
      'Authorization': `Bearer ${BASECAMP_ACCESS_TOKEN}`,
      'User-Agent': USER_AGENT,
      'Accept': 'application/json',
      ...options.headers
    }
  });
  
  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Basecamp API error (${method} ${endpoint}): ${response.status} - ${errorText}`);
  }
  
  // Handle 204 No Content responses
  if (response.status === 204) {
    return null;
  }
  
  return response.json();
}

// Run the server
async function main() {
  try {
    // Load all tools dynamically
    const tools = await loadTools();
    const toolRegistry = createToolRegistry(tools);
    
    console.error(`Loaded ${tools.size} tools`);
  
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
      return toolRegistry.execute(name, args, basecampRequest);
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