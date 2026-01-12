# Basecamp MCP Server

A comprehensive Model Context Protocol (MCP) server that provides full Basecamp API integration for AI assistants. This server includes **65+ specialized tools** covering all major Basecamp features with intelligent response formatting and 78-92% response size reduction.

## Features

### 🎯 **Comprehensive Basecamp Integration**
- **65+ specialized tools** covering the complete Basecamp API
- **Production-ready** with BaseTool architecture for consistency
- **Smart response formatting** with 3 modes: minimal, custom fields, and verbose
- **Massive response size reduction** (78-92%) for faster AI processing
- **Plugin-based architecture** - tools auto-load with zero configuration

### 📊 **All Basecamp Features Supported**

#### **Project Management**
- `listProjects`, `getProject`, `createProject`, `updateProject`, `trashProject`
- `getAllPeople`, `getProjectPeople`, `getTemplates`

#### **Todo Lists & Tasks**
- `getTodoLists`, `createTodoList`, `getTodoList`
- `createTodo`, `getTodo`, `updateTodo`, `completeTodo`

#### **Messages & Communication**
- `getMessages`, `createMessage`, `getMessage`, `updateMessage`, `pinMessage`
- `getMessageBoard`, `createComment`, `getComment`, `getComments`, `updateComment`, `trashComment`

#### **Documents & Files**
- `getVaults`, `createVault`, `getVault`, `updateVault`
- `getDocuments`, `createDocument`, `getDocument`, `updateDocument`, `trashDocument`
- `getUploads`, `createUpload`, `getUpload`, `updateUpload`
- `createAttachment`, `getAttachment`

#### **Chat/Campfire**
- `getCampfires`, `getCampfire`, `createCampfireLine`, `getCampfireLines`, `getCampfireLine`, `deleteCampfireLine`

#### **Calendar/Schedule**
- `getSchedule`, `updateSchedule`, `getScheduleEntries`, `createScheduleEntry`, `getScheduleEntry`, `updateScheduleEntry`

#### **Kanban/Card Tables**
- `getCardTable`, `getCardTableColumns`, `createCardTableColumn`, `getCardTableColumn`
- `getCardTableCards`, `createCardTableCard`, `getCardTableCard`, `updateCardTableCard`

#### **Activity & Analytics**
- `getLatestActivity`, `getEvents`, `getRecordings`, `getSubscriptions`

### 🔧 **Advanced Response Modes**

All tools support three response modes for optimal performance:

1. **Default Mode** (Minimal) - Returns only essential fields
   ```json
   {
     "id": 123,
     "name": "My Project",
     "status": "active"
   }
   ```

2. **Custom Fields Mode** - Returns only requested fields
   ```json
   // Using fields: "id,name,description,dock"
   {
     "id": 123,
     "name": "My Project", 
     "description": "Project description",
     "dock": [...]
   }
   ```

3. **Verbose Mode** - Returns complete API response
   ```json
   // Full ~4KB response with all metadata
   {
     "id": 123,
     "name": "My Project",
     "description": "...",
     "purpose": "...",
     "clients_enabled": true,
     // ... 50+ additional fields
   }
   ```

## Setup

### 1. Install Dependencies
```bash
npm install
```

### 2. Create Basecamp OAuth App
First, create an OAuth app at https://launchpad.37signals.com/integrations

**Required settings:**
- **Name**: Your app name (e.g., "My MCP Server")
- **Website URL**: Your website or GitHub repo
- **Redirect URI**: `http://localhost:8888/callback`

Save your **Client ID** and **Client Secret**.

### 3. Configure Authentication
```bash
npm run setup
```

This interactive setup will:
- Prompt for your OAuth app credentials (Client ID, Client Secret)
- Ask for your Basecamp Account ID
- **Start a local server** on port 8888 for OAuth callback
- Open browser for Basecamp authorization
- Exchange authorization code for access token
- Generate `.env` file with all credentials
- Test the connection

### 4. Test Connection
```bash
npm test
```

### 5. Test Specific Endpoints
```bash
npm run test:endpoints
```

## Claude Desktop Configuration

Add to `~/Library/Application Support/Claude/claude_desktop_config.json`:

```json
{
  "mcpServers": {
    "basecamp": {
      "command": "node",
      "args": ["/path/to/your/basecamp-mcp/server.js"],
      "env": {
        "NODE_ENV": "production"
      }
    }
  }
}
```

## Usage Examples

### Basic Project Management
```javascript
// List all projects (minimal response)
listProjects()

// Get specific project with custom fields
getProject({ projectId: "123", fields: "id,name,description,dock" })

// Create new project
createProject({ name: "New Project", description: "Project description" })
```

### Todo Management
```javascript
// Create todo list
createTodoList({ projectId: "123", todoSetId: "456", name: "Sprint Tasks" })

// Add todo with assignment
createTodo({ 
  projectId: "123", 
  todoListId: "789", 
  content: "Implement feature X",
  assigneeIds: ["person123"],
  dueOn: "2024-01-15"
})

// Get todos (minimal response)
getTodoList({ projectId: "123", todoListId: "789" })
```

### Messaging & Communication
```javascript
// Post message
createMessage({ 
  projectId: "123", 
  messageBoardId: "456", 
  subject: "Weekly Update",
  content: "<p>Here's what we accomplished...</p>",
  status: "active"
})

// Add comment
createComment({ 
  projectId: "123", 
  recordingId: "789", 
  content: "Great work team!" 
})
```

### Response Size Comparison

| Resource | Full API Response | Default Mode | Reduction |
|----------|------------------|--------------|-----------|
| Project | ~4KB | ~500 bytes | 87% |
| Message | ~3KB | ~300 bytes | 90% |
| Todo | ~2.5KB | ~200 bytes | 92% |
| Activity List | ~10KB | ~1.5KB | 85% |

## Technical Architecture

### BaseTool System
- **Plugin-based**: All tools auto-load from `/src/tools/` directory
- **Consistent**: Every tool extends `BaseTool` class for standardized behavior
- **Flexible**: Three response modes handle different use cases
- **Smart**: Nested objects automatically simplified (person objects, references, etc.)

### Error Handling
- Comprehensive error messages with HTTP status codes
- Graceful handling of API rate limits
- Detailed logging for debugging

### Performance Optimizations
- Response size reduction (78-92% smaller responses)
- Efficient nested object simplification
- Minimal memory footprint

## Development

### Adding New Tools
1. Create new file in `/src/tools/` directory
2. Extend `BaseTool` class
3. Implement required methods
4. Tool auto-loads on server restart

```javascript
import { BaseTool } from '../BaseTool.js';

export default class MyTool extends BaseTool {
  static metadata = {
    name: 'myTool',
    description: 'What this tool does'
  };

  getDefaultFields() {
    return ['id', 'name', 'status'];
  }

  async execute(args, basecampRequest) {
    const response = await basecampRequest('/endpoint');
    return this.formatResponse(response, args);
  }
}
```

### Testing
```bash
# Test API connectivity
npm test

# Test specific endpoints
npm run test:endpoints

# Run specific tool tests
node test-tool.js toolName
```

## Environment Variables

Required in `.env` file:
- `BASECAMP_ACCOUNT_ID` - Your Basecamp account ID
- `BASECAMP_ACCESS_TOKEN` - OAuth access token

## Contributing

1. Fork the repository
2. Create feature branch
3. Add tests for new functionality
4. Ensure all tests pass
5. Submit pull request

## License

MIT License - see LICENSE file for details.

## Support

For issues or questions:
1. Check existing GitHub issues
2. Create new issue with detailed description
3. Include relevant logs and environment details