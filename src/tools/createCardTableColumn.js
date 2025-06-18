export const tool = {
  name: 'createCardTableColumn',
  description: 'Add new kanban column',
  inputSchema: {
    type: 'object',
    properties: {
      projectId: {
        type: 'string',
        description: 'The ID of the project'
      },
      cardTableId: {
        type: 'string',
        description: 'The ID of the card table'
      },
      title: {
        type: 'string',
        description: 'The title of the column'
      },
      description: {
        type: 'string',
        description: 'Optional description of the column'
      }
    },
    required: ['projectId', 'cardTableId', 'title']
  },
  handler: async (args, basecampRequest) => {
    if (!args?.projectId || !args?.cardTableId || !args?.title) {
      throw new Error('projectId, cardTableId, and title are required');
    }
    
    const body = {
      title: args.title
    };
    
    // Add optional parameters if provided
    if (args.description) body.description = args.description;
    
    const column = await basecampRequest(
      `/buckets/${args.projectId}/card_tables/${args.cardTableId}/columns.json`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body)
      }
    );
    
    return { column };
  }
};