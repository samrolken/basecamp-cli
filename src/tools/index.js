import { promises as fs } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath, pathToFileURL } from 'url';
import { BaseTool } from '../BaseTool.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

/**
 * Dynamically loads all tool modules from the tools directory
 * @returns {Promise<Map>} Map of tool name to tool module
 */
export async function loadTools() {
  const tools = new Map();
  
  // Read all files in the tools directory
  const files = await fs.readdir(__dirname);
  
  // Load each tool module
  for (const file of files) {
    // Skip index.js and non-js files
    if (file === 'index.js' || !file.endsWith('.js')) continue;
    
    try {
      const modulePath = pathToFileURL(join(__dirname, file)).href;
      const module = await import(modulePath);
      
      // Handle BaseTool classes
      if (module.default && module.default.prototype instanceof BaseTool) {
        const toolDef = module.default.createToolDefinition();
        tools.set(toolDef.name, toolDef);
      }
    } catch (error) {
      console.error(`Failed to load tool from ${file}:`, error);
    }
  }
  
  return tools;
}

/**
 * Creates a tool registry from loaded tools
 * @param {Map} tools - Map of tool modules
 * @returns {Object} Tool registry with helper methods
 */
export function createToolRegistry(tools) {
  return {
    // Get all tool definitions for MCP
    getDefinitions() {
      return Array.from(tools.values()).map(tool => ({
        name: tool.name,
        description: tool.description,
        inputSchema: tool.inputSchema
      }));
    },
    
    // Execute a tool by name
    async execute(name, args, basecampRequest) {
      const tool = tools.get(name);
      
      if (!tool) {
        throw new Error(`Unknown tool: ${name}`);
      }
      
      try {
        const result = await tool.handler(args, basecampRequest);
        
        // Standardize response format
        return {
          content: [
            {
              type: 'text',
              text: typeof result === 'string' ? result : JSON.stringify(result, null, 2)
            }
          ]
        };
      } catch (error) {
        return {
          content: [
            {
              type: 'text',
              text: `Error: ${error.message}`
            }
          ]
        };
      }
    }
  };
}