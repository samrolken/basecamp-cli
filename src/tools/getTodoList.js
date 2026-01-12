import { BaseTool } from '../BaseTool.js';

export default class GetTodoListTool extends BaseTool {
  static metadata = {
    name: 'getTodoList',
    description: 'Retrieves all todos from a specific todo list with flexible filtering and pagination options. Use this to view task progress, check what\'s pending or completed, or manage project workload. Supports filtering by completion status (completed/incomplete), pagination for large lists, and status filtering (active/archived/trashed). Returns todo details including content, due dates, assignees, completion status, and creation timestamps. Essential for project management, progress tracking, and task assignment workflows. Note: Large lists may exceed response limits - use pagination or completion status filtering for better performance.'
  };

  static getInputSchema() {
    const baseSchema = super.getInputSchema();
    return {
      ...baseSchema,
      properties: {
        ...baseSchema.properties,
        projectId: {
          type: 'string',
          description: 'The ID of the project'
        },
        todoListId: {
          type: 'string',
          description: 'The ID of the todo list'
        },
        completed: {
          type: 'boolean',
          description: 'Filter by completion status'
        },
        page: {
          type: 'number',
          description: 'Page number for pagination (default: 1)'
        },
        status: {
          type: 'string',
          description: 'Filter by status: archived, trashed, or active (default)',
          enum: ['active', 'archived', 'trashed']
        }
      },
      required: ['projectId', 'todoListId']
    };
  }

  getDefaultFields() {
    return [
      'id',
      'content',
      'completed',
      'due_on',
      'starts_on',
      'position',
      'assignees',
      'created_at'
    ];
  }

  async execute(args, basecampRequest) {
    if (!args?.projectId || !args?.todoListId) {
      throw new Error('projectId and todoListId are required');
    }
    
    const { projectId, todoListId, completed, page, status } = args;
    
    let url = `/buckets/${projectId}/todolists/${todoListId}/todos.json`;
    const params = [];
    
    if (status && status !== 'active') {
      params.push(`status=${status}`);
    }
    
    if (completed !== undefined) {
      params.push(`completed=${completed}`);
    }
    
    if (page && page > 1) {
      params.push(`page=${page}`);
    }
    
    if (params.length > 0) {
      url += '?' + params.join('&');
    }
    
    const todos = await basecampRequest(url);
    return { todos: this.formatResponse(todos, args) };
  }
}