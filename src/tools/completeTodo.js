export const tool = {
  name: 'completeTodo',
  description: 'Marks a todo as complete',
  inputSchema: {
    type: 'object',
    properties: {
      projectId: {
        type: 'string',
        description: 'The ID of the project'
      },
      todoId: {
        type: 'string',
        description: 'The ID of the todo to complete'
      }
    },
    required: ['projectId', 'todoId']
  },
  handler: async (args, basecampRequest) => {
    if (!args?.projectId || !args?.todoId) {
      throw new Error('projectId and todoId are required');
    }
    
    await basecampRequest(
      `/buckets/${args.projectId}/todos/${args.todoId}/completion.json`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({})
      }
    );
    
    // Return a success message since the API returns 204 No Content
    return 'Todo marked as complete successfully';
  }
};