export const tool = {
  name: 'getTodoList',
  description: 'Gets todos from a specific todo list. Note: Large lists may exceed response limits - use pagination or filter by completion status',
  inputSchema: {
    type: 'object',
    properties: {
      projectId: {
        type: 'string',
        description: 'The ID of the project'
      },
      todoListId: {
        type: 'string',
        description: 'The ID of the todo list'
      },
      status: {
        type: 'string',
        description: 'Filter by status: archived, trashed, or active (default)',
        enum: ['active', 'archived', 'trashed']
      },
      completed: {
        type: 'boolean',
        description: 'Filter by completion status'
      },
      page: {
        type: 'number',
        description: 'Page number for pagination (default: 1)'
      }
    },
    required: ['projectId', 'todoListId']
  },
  handler: async (args, basecampRequest) => {
    if (!args?.projectId || !args?.todoListId) {
      throw new Error('projectId and todoListId are required');
    }
    
    let endpoint = `/buckets/${args.projectId}/todolists/${args.todoListId}/todos.json`;
    
    // Build query parameters
    const params = [];
    if (args.status && args.status !== 'active') {
      params.push(`status=${args.status}`);
    }
    if (args.completed !== undefined) {
      params.push(`completed=${args.completed}`);
    }
    if (args.page && args.page > 1) {
      params.push(`page=${args.page}`);
    }
    
    if (params.length > 0) {
      endpoint += '?' + params.join('&');
    }
    
    const todos = await basecampRequest(endpoint);
    return { todos };
  }
};