export const tool = {
  name: 'getCardTableColumn',
  description: 'Get column details',
  inputSchema: {
    type: 'object',
    properties: {
      projectId: {
        type: 'string',
        description: 'The ID of the project'
      },
      columnId: {
        type: 'string',
        description: 'The ID of the column'
      }
    },
    required: ['projectId', 'columnId']
  },
  handler: async (args, basecampRequest) => {
    if (!args?.projectId || !args?.columnId) {
      throw new Error('projectId and columnId are required');
    }
    
    const column = await basecampRequest(`/buckets/${args.projectId}/card_tables/columns/${args.columnId}.json`);
    return { column };
  }
};