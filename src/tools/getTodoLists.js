export const tool = {
  name: 'getTodoLists',
  description: 'Gets all todo lists in a project',
  inputSchema: {
    type: 'object',
    properties: {
      projectId: {
        type: 'string',
        description: 'The ID of the project'
      },
      todoSetId: {
        type: 'string',
        description: 'The ID of the todo set (get from project dock)'
      },
      status: {
        type: 'string',
        description: 'Filter by status: archived, trashed, or active (default)',
        enum: ['active', 'archived', 'trashed']
      }
    },
    required: ['projectId', 'todoSetId']
  },
  handler: async (args, basecampRequest) => {
    if (!args?.projectId || !args?.todoSetId) {
      throw new Error('projectId and todoSetId are required');
    }
    
    let endpoint = `/buckets/${args.projectId}/todosets/${args.todoSetId}/todolists.json`;
    
    if (args.status && args.status !== 'active') {
      endpoint += `?status=${args.status}`;
    }
    
    const todolists = await basecampRequest(endpoint);
    return { todolists };
  }
};