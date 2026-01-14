#!/usr/bin/env node

/**
 * Basecamp CLI Entry Point
 *
 * Usage:
 *   basecamp                    # Enter interactive shell
 *   basecamp <resource> <verb>  # Execute command
 *   basecamp auth login         # Add account
 */

import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

// Get directory for relative imports
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Import and run CLI
const { runCLI } = await import(join(__dirname, '../src/cli/index.js'));

runCLI().catch(error => {
  console.error(`Error: ${error.message}`);
  if (process.env.DEBUG) {
    console.error(error.stack);
  }
  process.exit(1);
});
