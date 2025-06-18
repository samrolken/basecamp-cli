export const tool = {
  name: 'createCardTableCard',
  description: 'Create new kanban card',
  inputSchema: {
    type: 'object',
    properties: {
      projectId: {
        type: 'string',
        description: 'The ID of the project'
      },
      columnId: {
        type: 'string',
        description: 'The ID of the column/list to create the card in'
      },
      title: {
        type: 'string',
        description: 'The title of the card'
      },
      content: {
        type: 'string',
        description: 'Optional content/description of the card (HTML allowed)'
      },
      dueOn: {
        type: 'string',
        description: 'Due date in YYYY-MM-DD format'
      },
      notify: {
        type: 'boolean',
        description: 'Whether to notify assignees'
      }
    },
    required: ['projectId', 'columnId', 'title']
  },
  handler: async (args, basecampRequest) => {
    if (!args?.projectId || !args?.columnId || !args?.title) {
      throw new Error('projectId, columnId, and title are required');
    }
    
    const body = {
      title: args.title
    };
    
    // Add optional parameters if provided
    if (args.content) body.content = args.content;
    if (args.dueOn) body.due_on = args.dueOn;
    if (args.notify !== undefined) body.notify = args.notify;
    
    const card = await basecampRequest(
      `/buckets/${args.projectId}/card_tables/lists/${args.columnId}/cards.json`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body)
      }
    );
    
    return { card };
  }
};