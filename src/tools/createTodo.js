export const tool = {
  name: 'createTodo',
  description: 'Creates a new todo in a todo list',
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
    required: ['projectId', 'todoListId', 'content']
  },
  handler: async (args, basecampRequest) => {
    if (!args?.projectId || !args?.todoListId || !args?.content) {
      throw new Error('projectId, todoListId, and content are required');
    }
    
    const body = {
      content: args.content
    };
    
    // Add optional parameters if provided
    if (args.description) body.description = args.description;
    if (args.assigneeIds?.length > 0) body.assignee_ids = args.assigneeIds;
    if (args.completionSubscriberIds?.length > 0) {
      body.completion_subscriber_ids = args.completionSubscriberIds;
    }
    if (args.notify !== undefined) body.notify = args.notify;
    if (args.dueOn) body.due_on = args.dueOn;
    if (args.startsOn) body.starts_on = args.startsOn;
    
    const todo = await basecampRequest(
      `/buckets/${args.projectId}/todolists/${args.todoListId}/todos.json`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body)
      }
    );
    
    return { todo };
  }
};