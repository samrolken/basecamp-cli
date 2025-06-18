export const tool = {
  name: 'getCardTable',
  description: 'Get kanban board layout and columns',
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
      }
    },
    required: ['projectId', 'cardTableId']
  },
  handler: async (args, basecampRequest) => {
    if (!args?.projectId || !args?.cardTableId) {
      throw new Error('projectId and cardTableId are required');
    }
    
    const cardTable = await basecampRequest(`/buckets/${args.projectId}/card_tables/${args.cardTableId}.json`);
    return { cardTable };
  }
};