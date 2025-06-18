export const tool = {
  name: 'updateTodo',
  description: 'Updates an existing todo',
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
      },
      content: {
        type: 'string',
        description: 'The content of the todo'
      },
      description: {
        type: 'string',
        description: 'Optional HTML description'
      },
      assigneeIds: {
        type: 'array',
        items: { type: 'string' },
        description: 'Array of person IDs to assign'
      },
      completionSubscriberIds: {
        type: 'array',
        items: { type: 'string' },
        description: 'Array of person IDs to notify on completion'
      },
      notify: {
        type: 'boolean',
        description: 'Whether to notify assignees'
      },
      dueOn: {
        type: 'string',
        description: 'Due date in YYYY-MM-DD format'
      },
      startsOn: {
        type: 'string',
        description: 'Start date in YYYY-MM-DD format'
      }
    },
    required: ['projectId', 'todoId', 'content']
  },
  handler: async (args, basecampRequest) => {
    if (!args?.projectId || !args?.todoId || !args?.content) {
      throw new Error('projectId, todoId, and content are required');
    }
    
    const body = {
      content: args.content
    };
    
    // Add all parameters (API requires all fields to preserve values)
    if (args.description !== undefined) body.description = args.description;
    if (args.assigneeIds !== undefined) body.assignee_ids = args.assigneeIds;
    if (args.completionSubscriberIds !== undefined) {
      body.completion_subscriber_ids = args.completionSubscriberIds;
    }
    if (args.notify !== undefined) body.notify = args.notify;
    if (args.dueOn !== undefined) body.due_on = args.dueOn;
    if (args.startsOn !== undefined) body.starts_on = args.startsOn;
    
    const todo = await basecampRequest(
      `/buckets/${args.projectId}/todos/${args.todoId}.json`,
      {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body)
      }
    );
    
    return { todo };
  }
};