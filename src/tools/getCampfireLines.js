export const tool = {
  name: 'getCampfireLines',
  description: 'Gets chat messages/history from a specific campfire (chat room). Note: Large chat histories may exceed response limits - use pagination',
  inputSchema: {
    type: 'object',
    properties: {
      projectId: {
        type: 'string',
        description: 'The ID of the project'
      },
      campfireId: {
        type: 'string',
        description: 'The ID of the campfire (chat room)'
      },
      page: {
        type: 'number',
        description: 'Page number for pagination (default: 1)'
      }
    },
    required: ['projectId', 'campfireId']
  },
  handler: async (args, basecampRequest) => {
    if (!args?.projectId || !args?.campfireId) {
      throw new Error('projectId and campfireId are required');
    }
    
    let endpoint = `/buckets/${args.projectId}/chats/${args.campfireId}/lines.json`;
    
    // Add pagination if specified
    if (args.page && args.page > 1) {
      endpoint += `?page=${args.page}`;
    }
    
    const lines = await basecampRequest(endpoint);
    return { lines };
  }
};