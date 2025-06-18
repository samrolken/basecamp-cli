export const tool = {
  name: 'getTodo',
  description: 'Gets a specific todo by ID',
  inputSchema: {
    type: 'object',
    properties: {
      projectId: {
        type: 'string',
        description: 'The ID of the project'
      },
      todoId: {
        type: 'string',
        description: 'The ID of the todo'
      }
    },
    required: ['projectId', 'todoId']
  },
  handler: async (args, basecampRequest) => {
    if (!args?.projectId || !args?.todoId) {
      throw new Error('projectId and todoId are required');
    }
    
    const todo = await basecampRequest(`/buckets/${args.projectId}/todos/${args.todoId}.json`);
    return { todo };
  }
};