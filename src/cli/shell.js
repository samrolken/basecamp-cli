import readline from 'readline';
import chalk from 'chalk';
import { executeTool, commandToToolMap, initializeTools } from './adapter.js';
import { formatOutput, printError } from './output.js';

/**
 * Interactive shell state
 */
class ShellState {
  constructor() {
    this.accountSlug = null;
    this.accountName = null;
    this.currentProject = null;
    this.currentTodoList = null;
    this.currentVault = null;
    this.currentCampfire = null;
    this.currentSchedule = null;
  }

  getContextArgs() {
    const args = {};
    if (this.currentProject) args.projectId = this.currentProject.id;
    if (this.currentTodoList) args.todoListId = this.currentTodoList.id;
    if (this.currentVault) args.vaultId = this.currentVault.id;
    if (this.currentCampfire) args.campfireId = this.currentCampfire.id;
    if (this.currentSchedule) args.scheduleId = this.currentSchedule.id;
    return args;
  }

  setProject(project) {
    this.currentProject = project ? { id: project.id, name: project.name } : null;
    // Clear nested context when project changes
    this.currentTodoList = null;
    this.currentVault = null;
    this.currentCampfire = null;
    this.currentSchedule = null;
  }
}

/**
 * Build the shell prompt string
 */
function buildPrompt(state) {
  let prompt = chalk.green('basecamp');

  if (state.accountSlug && state.accountSlug !== '_legacy') {
    prompt += chalk.dim(` [${state.accountSlug}]`);
  }

  if (state.currentProject) {
    prompt += chalk.cyan(` ${state.currentProject.name}`);
  }

  if (state.currentTodoList) {
    prompt += chalk.dim(`/${state.currentTodoList.name}`);
  }

  return prompt + chalk.green('> ');
}

/**
 * Parse command input into parts
 */
function parseInput(input) {
  const parts = [];
  let current = '';
  let inQuote = false;
  let quoteChar = '';

  for (const char of input) {
    if ((char === '"' || char === "'") && !inQuote) {
      inQuote = true;
      quoteChar = char;
    } else if (char === quoteChar && inQuote) {
      inQuote = false;
      quoteChar = '';
    } else if (char === ' ' && !inQuote) {
      if (current) {
        parts.push(current);
        current = '';
      }
    } else {
      current += char;
    }
  }
  if (current) parts.push(current);

  return parts;
}

/**
 * Parse flags from command parts
 */
function parseFlags(parts) {
  const args = {};
  const positional = [];

  for (let i = 0; i < parts.length; i++) {
    const part = parts[i];

    if (part.startsWith('--')) {
      const [key, value] = part.slice(2).split('=');
      if (value !== undefined) {
        args[key] = value;
      } else if (parts[i + 1] && !parts[i + 1].startsWith('-')) {
        args[key] = parts[++i];
      } else {
        args[key] = true;
      }
    } else if (part.startsWith('-') && part.length === 2) {
      const key = part.slice(1);
      if (parts[i + 1] && !parts[i + 1].startsWith('-')) {
        args[key] = parts[++i];
      } else {
        args[key] = true;
      }
    } else {
      positional.push(part);
    }
  }

  return { args, positional };
}

/**
 * Handle shell-specific commands
 */
async function handleShellCommand(command, args, state) {
  switch (command) {
    case 'help':
      showHelp();
      return true;

    case 'exit':
    case 'quit':
    case 'q':
      console.log(chalk.dim('Goodbye!'));
      process.exit(0);

    case 'clear':
      if (args.positional[0] === 'context') {
        state.setProject(null);
        console.log(chalk.dim('Context cleared'));
      } else {
        console.clear();
      }
      return true;

    case 'context':
      showContext(state);
      return true;

    case 'use':
      await handleUseCommand(args.positional, state);
      return true;

    case 'history':
      console.log(chalk.dim('History not yet implemented'));
      return true;

    default:
      return false;
  }
}

/**
 * Handle 'use' command to set context
 */
async function handleUseCommand(positional, state) {
  const [resourceType, id] = positional;

  if (!resourceType || !id) {
    console.log('Usage: use <project|todolist|vault|campfire|schedule> <id>');
    return;
  }

  try {
    switch (resourceType) {
      case 'project': {
        const project = await executeTool('getProject', { projectId: id });
        state.setProject(project);
        console.log(chalk.green(`Context set to project: ${project.name}`));
        break;
      }
      case 'todolist': {
        if (!state.currentProject) {
          console.log(chalk.yellow('Set a project first: use project <id>'));
          return;
        }
        const todoList = await executeTool('getTodoList', {
          projectId: state.currentProject.id,
          todoListId: id
        });
        state.currentTodoList = { id, name: todoList.name || 'Todo List' };
        console.log(chalk.green(`Context set to todo list: ${state.currentTodoList.name}`));
        break;
      }
      default:
        console.log(`Unknown resource type: ${resourceType}`);
    }
  } catch (error) {
    printError(error.message);
  }
}

/**
 * Show current context
 */
function showContext(state) {
  console.log(chalk.cyan('\nCurrent Context:'));
  console.log(`  Account: ${state.accountSlug || 'default'}`);
  console.log(`  Project: ${state.currentProject ? `${state.currentProject.name} (${state.currentProject.id})` : 'none'}`);
  console.log(`  Todo List: ${state.currentTodoList ? `${state.currentTodoList.name} (${state.currentTodoList.id})` : 'none'}`);
  console.log('');
}

/**
 * Show help
 */
function showHelp() {
  console.log(`
${chalk.bold('Basecamp Interactive Shell')}

${chalk.cyan('Resource Commands:')}
  projects list|get|create|update|trash
  todos list|get|create|update|complete
  todolists list|get|create
  messages list|get|create|update|pin
  documents list|get|create|update|trash
  campfire list|lines|send|info
  schedule list|get|create|update
  cards list|get|create|update
  people list|project
  activity latest|events|recordings

${chalk.cyan('Shell Commands:')}
  use <type> <id>   Set context (project, todolist, etc.)
  context           Show current context
  clear             Clear screen
  clear context     Clear context
  help              Show this help
  exit              Exit shell

${chalk.cyan('Flags:')}
  --json, -j        Output as JSON
  --verbose, -v     Return all fields
  --project, -p     Project ID
  --list, -l        Todo list ID
`);
}

/**
 * Execute a resource command
 */
async function executeResourceCommand(resource, verb, args, state) {
  const resourceMap = commandToToolMap[resource];

  if (!resourceMap) {
    throw new Error(`Unknown resource: ${resource}. Type 'help' for available commands.`);
  }

  const toolName = resourceMap[verb];

  if (!toolName) {
    throw new Error(`Unknown command: ${resource} ${verb}. Type '${resource} --help' for available commands.`);
  }

  // Merge context args with explicit args
  const contextArgs = state.getContextArgs();
  const mergedArgs = { ...contextArgs, ...args };

  // Add verbose/fields from shell args
  if (args.v || args.verbose) mergedArgs.verbose = true;
  if (args.f || args.fields) mergedArgs.fields = args.f || args.fields;

  const result = await executeTool(toolName, mergedArgs);
  formatOutput(result, { json: args.j || args.json, verbose: args.v || args.verbose });
}

/**
 * Start the interactive shell
 */
export async function startShell(options = {}) {
  const state = new ShellState();
  state.accountSlug = options.accountSlug;

  console.log(chalk.bold('\nBasecamp Interactive Shell'));
  console.log(chalk.dim("Type 'help' for commands, 'exit' to quit\n"));

  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
    prompt: buildPrompt(state),
    completer: (line) => {
      // Basic completion for resource types
      const resources = Object.keys(commandToToolMap);
      const shellCommands = ['help', 'exit', 'quit', 'clear', 'context', 'use', 'history'];
      const all = [...resources, ...shellCommands];

      const hits = all.filter(c => c.startsWith(line));
      return [hits.length ? hits : all, line];
    }
  });

  rl.prompt();

  rl.on('line', async (line) => {
    const trimmed = line.trim();

    if (!trimmed) {
      rl.prompt();
      return;
    }

    const parts = parseInput(trimmed);
    const { args, positional } = parseFlags(parts);
    const command = positional[0];

    try {
      // Check for shell commands first
      const isShellCommand = await handleShellCommand(command, { args, positional: positional.slice(1) }, state);

      if (!isShellCommand && command) {
        // Try as resource command
        const resource = command;
        const verb = positional[1];

        if (!verb) {
          console.log(`Usage: ${resource} <command> [options]`);
          console.log(`Available commands: ${Object.keys(commandToToolMap[resource] || {}).join(', ')}`);
        } else {
          await executeResourceCommand(resource, verb, args, state);
        }
      }
    } catch (error) {
      printError(error.message);
    }

    // Update prompt (context may have changed)
    rl.setPrompt(buildPrompt(state));
    rl.prompt();
  });

  rl.on('close', () => {
    console.log(chalk.dim('\nGoodbye!'));
    process.exit(0);
  });

  // Handle Ctrl+C gracefully
  rl.on('SIGINT', () => {
    console.log('');
    rl.prompt();
  });
}

export default startShell;
