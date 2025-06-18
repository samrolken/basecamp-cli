export const tool = {
  name: 'getCampfire',
  description: 'Gets detailed information about a specific chat room (campfire)',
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
      }
    },
    required: ['projectId', 'campfireId']
  },
  handler: async (args, basecampRequest) => {
    if (!args?.projectId || !args?.campfireId) {
      throw new Error('projectId and campfireId are required');
    }
    
    const campfire = await basecampRequest(`/buckets/${args.projectId}/chats/${args.campfireId}.json`);
    return { campfire };
  }
};