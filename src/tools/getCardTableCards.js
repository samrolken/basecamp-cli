export const tool = {
  name: 'getCardTableCards',
  description: 'List cards in a kanban column',
  inputSchema: {
    type: 'object',
    properties: {
      projectId: {
        type: 'string',
        description: 'The ID of the project'
      },
      columnId: {
        type: 'string',
        description: 'The ID of the column/list'
      }
    },
    required: ['projectId', 'columnId']
  },
  handler: async (args, basecampRequest) => {
    if (!args?.projectId || !args?.columnId) {
      throw new Error('projectId and columnId are required');
    }
    
    const cards = await basecampRequest(`/buckets/${args.projectId}/card_tables/lists/${args.columnId}/cards.json`);
    return { cards };
  }
};