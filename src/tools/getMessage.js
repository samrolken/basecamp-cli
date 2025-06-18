export const tool = {
  name: 'getMessage',
  description: 'Gets a specific message by ID',
  inputSchema: {
    type: 'object',
    properties: {
      projectId: {
        type: 'string',
        description: 'ID of the project (bucket)'
      },
      messageId: {
        type: 'string',
        description: 'ID of the specific message'
      }
    },
    required: ['projectId', 'messageId']
  },
  handler: async (args, basecampRequest) => {
    const { projectId, messageId } = args;
    
    const response = await basecampRequest(`buckets/${projectId}/messages/${messageId}.json`);
    
    return { message: response };
  }
};