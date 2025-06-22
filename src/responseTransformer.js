/**
 * Response transformer to clean up verbose Basecamp API responses
 * Provides clean, agent-friendly data by default with options for verbosity
 */

// Fields to always exclude (noise)
const EXCLUDE_FIELDS = [
  'bookmark_url',
  'subscription_url',
  'comments_url',
  'app_url',
  'url',
  'groups_url',
  'todos_url',
  'app_todos_url',
  'attachable_sgid',
  'avatar_url',
  'can_ping',
  'can_manage_projects', 
  'can_manage_people',
  'can_access_timesheet',
  'can_access_hill_charts'
];

// Simplify user/creator objects
function simplifyPerson(person) {
  if (!person) return null;
  return {
    id: person.id,
    name: person.name,
    email: person.email_address,
    title: person.title,
    company: person.company?.name
  };
}

// Simplify dock items (tools)
function simplifyDockItem(item) {
  return {
    id: item.id,
    name: item.name,
    title: item.title,
    enabled: item.enabled,
    position: item.position
  };
}

// Transform a single project
function transformProject(project, options = {}) {
  const transformed = {
    id: project.id,
    name: project.name,
    description: project.description,
    status: project.status,
    created_at: project.created_at,
    updated_at: project.updated_at
  };

  // Add optional fields based on verbosity
  if (options.includeDock !== false) {
    transformed.tools = project.dock
      ?.filter(item => item.enabled)
      .map(simplifyDockItem)
      .sort((a, b) => (a.position || 999) - (b.position || 999));
  }

  if (options.includeMetrics) {
    transformed.metrics = {
      color: project.color,
      needle_color: project.last_needle_color,
      needle_position: project.last_needle_position
    };
  }

  if (options.verbose) {
    // In verbose mode, include more fields
    transformed.purpose = project.purpose;
    transformed.clients_enabled = project.clients_enabled;
    transformed.bookmarked = project.bookmarked;
    transformed.all_tools = project.dock?.map(simplifyDockItem);
  }

  return transformed;
}

// Transform todo lists
function transformTodoList(todolist, options = {}) {
  const transformed = {
    id: todolist.id,
    title: todolist.title || todolist.name,
    status: todolist.status,
    completed: todolist.completed,
    completed_ratio: todolist.completed_ratio,
    position: todolist.position
  };

  if (options.includeCreator) {
    transformed.creator = simplifyPerson(todolist.creator);
  }

  if (options.verbose) {
    transformed.created_at = todolist.created_at;
    transformed.updated_at = todolist.updated_at;
    transformed.description = todolist.description;
    transformed.parent_id = todolist.parent?.id;
  }

  return transformed;
}

// Transform todos
function transformTodo(todo, options = {}) {
  const transformed = {
    id: todo.id,
    content: todo.content,
    completed: todo.completed,
    due_on: todo.due_on,
    starts_on: todo.starts_on,
    position: todo.position
  };

  if (todo.assignees?.length > 0) {
    transformed.assignees = todo.assignees.map(a => ({
      id: a.id,
      name: a.name
    }));
  }

  if (options.includeCreator) {
    transformed.creator = simplifyPerson(todo.creator);
  }

  if (options.verbose) {
    transformed.created_at = todo.created_at;
    transformed.updated_at = todo.updated_at;
    transformed.description = todo.description;
  }

  return transformed;
}

// Transform messages
function transformMessage(message, options = {}) {
  const transformed = {
    id: message.id,
    subject: message.subject,
    content: message.content,
    created_at: message.created_at,
    creator: simplifyPerson(message.creator)
  };

  if (options.verbose) {
    transformed.updated_at = message.updated_at;
    transformed.category = message.category;
  }

  return transformed;
}

// Transform documents
function transformDocument(doc, options = {}) {
  const transformed = {
    id: doc.id,
    title: doc.title,
    content: doc.content,
    status: doc.status,
    created_at: doc.created_at,
    creator: simplifyPerson(doc.creator)
  };

  if (options.verbose) {
    transformed.updated_at = doc.updated_at;
    transformed.position = doc.position;
  }

  return transformed;
}

// Transform comments
function transformComment(comment, options = {}) {
  const transformed = {
    id: comment.id,
    content: comment.content,
    created_at: comment.created_at,
    creator: simplifyPerson(comment.creator)
  };

  if (options.verbose) {
    transformed.updated_at = comment.updated_at;
  }

  return transformed;
}

// Main transformer function
export function transformResponse(data, type, options = {}) {
  // Handle null/undefined
  if (!data) return data;

  // Parse options from args if provided
  if (options.verbose === 'true' || options.verbose === true) {
    options.verbose = true;
  }

  switch (type) {
    case 'projects':
      return data.map(p => transformProject(p, options));
    
    case 'project':
      return transformProject(data, options);
    
    case 'todolists':
      return data.map(tl => transformTodoList(tl, options));
    
    case 'todolist':
      return transformTodoList(data, options);
    
    case 'todos':
      return data.map(t => transformTodo(t, options));
    
    case 'todo':
      return transformTodo(data, options);
    
    case 'messages':
      return data.map(m => transformMessage(m, options));
    
    case 'message':
      return transformMessage(data, options);
    
    case 'documents':
      return data.map(d => transformDocument(d, options));
    
    case 'document':
      return transformDocument(data, options);
    
    case 'comments':
      return data.map(c => transformComment(c, options));
    
    case 'comment':
      return transformComment(data, options);
    
    default:
      // For unknown types, remove URL fields but keep the rest
      return removeUrls(data);
  }
}

// Recursively remove URL fields from objects
function removeUrls(obj) {
  if (typeof obj !== 'object' || obj === null) return obj;
  
  if (Array.isArray(obj)) {
    return obj.map(removeUrls);
  }
  
  const cleaned = {};
  for (const [key, value] of Object.entries(obj)) {
    if (!EXCLUDE_FIELDS.includes(key)) {
      cleaned[key] = removeUrls(value);
    }
  }
  
  return cleaned;
}

// Helper to extract options from tool arguments
export function extractTransformOptions(args) {
  const options = {};
  
  // Check for verbose flag
  if (args.verbose === true || args.verbose === 'true') {
    options.verbose = true;
  }
  
  // Check for specific include flags
  if (args.includeCreator !== undefined) {
    options.includeCreator = args.includeCreator;
  }
  
  if (args.includeDock !== undefined) {
    options.includeDock = args.includeDock;
  }
  
  if (args.includeMetrics !== undefined) {
    options.includeMetrics = args.includeMetrics;
  }
  
  return options;
}