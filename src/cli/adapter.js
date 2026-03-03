import { loadTools, createToolRegistry } from '../tools/index.js';
import { AccountResolver } from '../auth/AccountResolver.js';
import { PeopleResolver } from './resolvers/people.js';

let toolRegistry = null;
let basecampRequest = null;
let currentAccountSlug = null;
let peopleResolver = null;

/**
 * Initialize the tool infrastructure with account configuration
 */
export async function initializeTools(options = {}) {
  const accountResolver = new AccountResolver();

  // Load tools
  const tools = await loadTools();
  toolRegistry = createToolRegistry(tools);

  // Get basecampRequest function for the selected account
  basecampRequest = await accountResolver.createBasecampRequest({
    accountFlag: options.account
  });

  // Track which account we're using
  const { slug } = await accountResolver.getAccount({ accountFlag: options.account });
  currentAccountSlug = slug;

  return {
    toolCount: tools.size,
    accountSlug: currentAccountSlug
  };
}

/**
 * Get the current account slug
 */
export function getCurrentAccount() {
  return currentAccountSlug;
}

/**
 * Execute a tool directly without name resolution (internal use)
 * Used by PeopleResolver to avoid circular dependency
 */
async function executeToolDirect(toolName, args) {
  const result = await toolRegistry.execute(toolName, args, basecampRequest, { accountSlug: currentAccountSlug });

  if (result.content && result.content[0] && result.content[0].text) {
    const text = result.content[0].text;
    if (text.startsWith('Error:')) {
      throw new Error(text.substring(7).trim());
    }
    try {
      return JSON.parse(text);
    } catch {
      return text;
    }
  }
  return result;
}

/**
 * Resolve name-based assignee arguments to IDs before tool execution
 */
async function resolveAssigneeArgs(args) {
  // Fields that accept person references
  const assigneeFields = ['assigneeIds', 'completionSubscriberIds', 'participantIds'];

  // Only resolve if we have a projectId
  if (!args.projectId) return args;

  // Check if any assignee fields have values
  const hasAssignees = assigneeFields.some(f => args[f]?.length > 0);
  if (!hasAssignees) return args;

  // Initialize resolver lazily (pass function to get people without recursion)
  if (!peopleResolver) {
    peopleResolver = new PeopleResolver(async (projectId) => {
      return executeToolDirect('getProjectPeople', { projectId });
    });
  }

  const resolved = { ...args };

  for (const field of assigneeFields) {
    if (resolved[field]?.length > 0) {
      const result = await peopleResolver.resolveAssignees(
        resolved[field],
        resolved.projectId
      );

      if (result.errors.length > 0) {
        throw new Error(result.errors.join('\n'));
      }

      resolved[field] = result.resolvedIds;
    }
  }

  return resolved;
}

/**
 * Execute a tool by name with CLI arguments
 */
export async function executeTool(toolName, args) {
  if (!toolRegistry || !basecampRequest) {
    throw new Error('Tools not initialized. Call initializeTools() first.');
  }

  // Transform CLI kebab-case args to camelCase
  let toolArgs = transformArgs(args);

  // Resolve name-based assignees to IDs
  toolArgs = await resolveAssigneeArgs(toolArgs);

  // Execute using existing tool infrastructure
  // Pass accountSlug for automatic attachment downloading
  const result = await toolRegistry.execute(toolName, toolArgs, basecampRequest, { accountSlug: currentAccountSlug });

  // Extract the actual data from MCP response format
  if (result.content && result.content[0] && result.content[0].text) {
    const text = result.content[0].text;

    // Check if it's an error
    if (text.startsWith('Error:')) {
      throw new Error(text.substring(7).trim());
    }

    // Try to parse as JSON
    try {
      return JSON.parse(text);
    } catch {
      return text;
    }
  }

  return result;
}

/**
 * Transform CLI arguments (kebab-case) to tool arguments (camelCase)
 */
function transformArgs(cliArgs) {
  const transformed = {};

  for (const [key, value] of Object.entries(cliArgs)) {
    // Skip yargs internal keys
    if (key === '_' || key === '$0') continue;

    // Convert kebab-case to camelCase
    const camelKey = key.replace(/-([a-z])/g, (_, c) => c.toUpperCase());

    // Handle special transformations
    if (camelKey === 'project') {
      transformed.projectId = value;
    } else if (camelKey === 'list') {
      transformed.todoListId = value;
    } else if (camelKey === 'board') {
      transformed.messageBoardId = value;
    } else if (camelKey === 'vault') {
      transformed.vaultId = value;
    } else if (camelKey === 'campfire') {
      transformed.campfireId = value;
    } else if (camelKey === 'schedule') {
      transformed.scheduleId = value;
    } else if (camelKey === 'column') {
      transformed.columnId = value;
    } else if (camelKey === 'table') {
      transformed.cardTableId = value;
    } else if (camelKey === 'todoset') {
      transformed.todoSetId = value;
    } else {
      transformed[camelKey] = value;
    }
  }

  return transformed;
}

/**
 * Get all available tool names
 */
export function getToolNames() {
  if (!toolRegistry) {
    throw new Error('Tools not initialized. Call initializeTools() first.');
  }
  return toolRegistry.getDefinitions().map(def => def.name);
}

/**
 * Get tool definition by name
 */
export function getToolDefinition(name) {
  if (!toolRegistry) {
    throw new Error('Tools not initialized. Call initializeTools() first.');
  }
  const definitions = toolRegistry.getDefinitions();
  return definitions.find(def => def.name === name);
}

/**
 * Mapping from CLI command structure to tool names
 */
export const commandToToolMap = {
  projects: {
    list: 'listProjects',
    get: 'getProject',
    create: 'createProject',
    update: 'updateProject',
    trash: 'trashProject'
  },
  todos: {
    list: 'getTodoList',
    get: 'getTodo',
    create: 'createTodo',
    update: 'updateTodo',
    complete: 'completeTodo'
  },
  todolists: {
    list: 'getTodoLists',
    get: 'getTodoList',
    create: 'createTodoList'
  },
  messages: {
    list: 'getMessages',
    get: 'getMessage',
    create: 'createMessage',
    update: 'updateMessage',
    pin: 'pinMessage',
    board: 'getMessageBoard'
  },
  documents: {
    list: 'getDocuments',
    get: 'getDocument',
    create: 'createDocument',
    update: 'updateDocument',
    trash: 'trashDocument'
  },
  vaults: {
    list: 'getVaults',
    get: 'getVault',
    create: 'createVault',
    update: 'updateVault'
  },
  campfire: {
    list: 'getCampfires',
    lines: 'getCampfireLines',
    send: 'createCampfireLine',
    info: 'getCampfire',
    'get-line': 'getCampfireLine',
    'delete-line': 'deleteCampfireLine'
  },
  schedule: {
    list: 'getScheduleEntries',
    get: 'getScheduleEntry',
    create: 'createScheduleEntry',
    update: 'updateScheduleEntry',
    info: 'getSchedule',
    config: 'updateSchedule'
  },
  cards: {
    list: 'getCardTableCards',
    get: 'getCardTableCard',
    create: 'createCardTableCard',
    update: 'updateCardTableCard',
    columns: 'getCardTableColumns',
    'create-column': 'createCardTableColumn',
    column: 'getCardTableColumn',
    table: 'getCardTable'
  },
  people: {
    list: 'getAllPeople',
    project: 'getProjectPeople'
  },
  activity: {
    latest: 'getLatestActivity',
    events: 'getEvents',
    recordings: 'getRecordings',
    templates: 'getTemplates'
  },
  comments: {
    list: 'getComments',
    get: 'getComment',
    create: 'createComment',
    update: 'updateComment',
    trash: 'trashComment'
  },
  uploads: {
    list: 'getUploads',
    get: 'getUpload',
    create: 'createUpload',
    update: 'updateUpload',
    attachment: 'createAttachment',
    download: 'getAttachment'
  },
  subscriptions: {
    get: 'getSubscriptions'
  }
};

/**
 * Get the tool name for a CLI command
 */
export function getToolForCommand(resource, verb) {
  const resourceMap = commandToToolMap[resource];
  if (!resourceMap) {
    throw new Error(`Unknown resource: ${resource}`);
  }

  const toolName = resourceMap[verb];
  if (!toolName) {
    throw new Error(`Unknown command: ${resource} ${verb}`);
  }

  return toolName;
}
