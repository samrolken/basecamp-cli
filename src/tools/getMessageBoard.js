export const tool = {
  name: 'getMessageBoard',
  description: 'Gets the message board for a specific project',
  inputSchema: {
    type: 'object',
    properties: {
      projectId: {
        type: 'string',
        description: 'ID of the project (bucket)'
      },
      messageBoardId: {
        type: 'string',
        description: 'ID of the message board'
      }
    },
    required: ['projectId', 'messageBoardId']
  },
  handler: async (args, basecampRequest) => {
    const { projectId, messageBoardId } = args;
    
    const response = await basecampRequest(`buckets/${projectId}/message_boards/${messageBoardId}.json`);
    
    return { messageBoard: response };
  }
};