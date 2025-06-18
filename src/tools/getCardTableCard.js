export const tool = {
  name: 'getCardTableCard',
  description: 'Get individual card details',
  inputSchema: {
    type: 'object',
    properties: {
      projectId: {
        type: 'string',
        description: 'The ID of the project'
      },
      cardId: {
        type: 'string',
        description: 'The ID of the card'
      }
    },
    required: ['projectId', 'cardId']
  },
  handler: async (args, basecampRequest) => {
    if (!args?.projectId || !args?.cardId) {
      throw new Error('projectId and cardId are required');
    }
    
    const card = await basecampRequest(`/buckets/${args.projectId}/card_tables/cards/${args.cardId}.json`);
    return { card };
  }
};