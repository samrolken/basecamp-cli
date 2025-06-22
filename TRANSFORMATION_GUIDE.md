# Response Transformation Guide

## Overview

The Basecamp MCP server now includes an intelligent response transformation system that dramatically reduces the verbosity of API responses while maintaining all essential information. This helps AI agents work more efficiently by reducing context usage.

## Benefits

- **80-90% reduction in response size** for typical queries
- **Cleaner, more readable output** for agents
- **Opt-in verbosity** when full details are needed
- **Consistent data structure** across all tools

## Default Behavior

By default, transformed responses include only essential fields:

### Projects
```json
{
  "id": 42152641,
  "name": "CARE / Schnitzer Cares",
  "description": "Project description...",
  "status": "active",
  "created_at": "2025-05-02T20:16:58.042Z",
  "updated_at": "2025-06-12T15:36:34.778Z",
  "tools": [
    {
      "id": 8609212501,
      "name": "message_board",
      "title": "Message Board",
      "enabled": true,
      "position": 1
    }
  ]
}
```

### Excluded by Default
- All URL fields (bookmark_url, app_url, etc.)
- Authentication tokens (sgids)
- Avatar URLs
- Permission flags
- Internal metadata

## Verbose Mode

Add `verbose: true` to any tool to get full API response:

```javascript
// Simplified (default)
await mcp.listProjects()

// Full verbose response
await mcp.listProjects({ verbose: true })
```

## Tool-Specific Options

### Projects
- `includeDock` (default: true) - Include project tools
- `includeMetrics` (default: false) - Include health metrics
- `verbose` (default: false) - Include all fields

### Todo Lists & Todos
- `includeCreator` (default: false) - Include creator details
- `verbose` (default: false) - Include timestamps and metadata

## Adding Transformation to New Tools

1. Add transform metadata to your tool:
```javascript
export const tool = {
  name: 'myTool',
  transform: {
    field: 'items',    // Field containing array to transform
    type: 'myType'     // Type for transformer
  },
  // ... rest of tool definition
}
```

2. Add verbose option to inputSchema:
```javascript
inputSchema: {
  type: 'object',
  properties: {
    verbose: {
      type: 'boolean',
      description: 'Return full detailed information (default: false)',
      default: false
    }
    // ... other properties
  }
}
```

3. Add transformation logic to responseTransformer.js for your type

## Transformation Types

Currently supported:
- `projects` / `project`
- `todolists` / `todolist`
- `todos` / `todo`
- `messages` / `message`
- `documents` / `document`
- `comments` / `comment`

## Examples

### Get project with minimal data
```javascript
const project = await mcp.getProject({ 
  projectId: "12345" 
});
// Returns: id, name, description, status, dates, enabled tools
```

### Get project with metrics
```javascript
const project = await mcp.getProject({ 
  projectId: "12345",
  includeMetrics: true
});
// Adds: color, needle_color, needle_position
```

### Get full project data
```javascript
const project = await mcp.getProject({ 
  projectId: "12345",
  verbose: true
});
// Returns: Complete API response with all fields
```

## Performance Impact

Typical response size reductions:
- Project list: ~85% smaller
- Todo lists: ~80% smaller  
- Messages: ~75% smaller
- Comments: ~70% smaller

This means agents can handle 5-7x more data in the same context window!