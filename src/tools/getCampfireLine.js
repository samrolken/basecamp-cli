export const tool = {
  name: 'getCampfireLine',
  description: 'Gets a specific chat message from a campfire (chat room)',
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
      lineId: {
        type: 'string',
        description: 'The ID of the chat message (line)'
      }
    },
    required: ['projectId', 'campfireId', 'lineId']
  },
  handler: async (args, basecampRequest) => {
    if (!args?.projectId || !args?.campfireId || !args?.lineId) {
      throw new Error('projectId, campfireId, and lineId are required');
    }
    
    const line = await basecampRequest(`/buckets/${args.projectId}/chats/${args.campfireId}/lines/${args.lineId}.json`);
    return { line };
  }
};