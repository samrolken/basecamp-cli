export const tool = {
  name: 'getCardTableColumns',
  description: 'List kanban columns from a card table',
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
    
    // Get the card table which includes the lists (columns) array
    const cardTable = await basecampRequest(`/buckets/${args.projectId}/card_tables/${args.cardTableId}.json`);
    return { columns: cardTable.lists || [] };
  }
};