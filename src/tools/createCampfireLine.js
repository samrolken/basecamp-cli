export const tool = {
  name: 'createCampfireLine',
  description: 'Sends a chat message to a campfire (chat room)',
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
      content: {
        type: 'string',
        description: 'The plain text content of the chat message'
      }
    },
    required: ['projectId', 'campfireId', 'content']
  },
  handler: async (args, basecampRequest) => {
    if (!args?.projectId || !args?.campfireId || !args?.content) {
      throw new Error('projectId, campfireId, and content are required');
    }
    
    const body = {
      content: args.content
    };
    
    const line = await basecampRequest(
      `/buckets/${args.projectId}/chats/${args.campfireId}/lines.json`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body)
      }
    );
    
    return { line };
  }
};