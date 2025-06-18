export const tool = {
  name: 'getMessages',
  description: 'Gets paginated list of messages from a message board',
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
      },
      page: {
        type: 'number',
        description: 'Page number for pagination (optional, default: 1)'
      }
    },
    required: ['projectId', 'messageBoardId']
  },
  handler: async (args, basecampRequest) => {
    const { projectId, messageBoardId, page } = args;
    
    let url = `buckets/${projectId}/message_boards/${messageBoardId}/messages.json`;
    if (page) {
      url += `?page=${page}`;
    }
    
    const response = await basecampRequest(url);
    
    return { messages: response };
  }
};