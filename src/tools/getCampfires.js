export const tool = {
  name: 'getCampfires',
  description: 'Lists all active chat rooms (campfires) visible to the current user',
  inputSchema: {
    type: 'object',
    properties: {
      page: {
        type: 'number',
        description: 'Page number for pagination (default: 1)'
      }
    },
    required: []
  },
  handler: async (args, basecampRequest) => {
    let endpoint = '/chats.json';
    
    // Add pagination if specified
    if (args?.page && args.page > 1) {
      endpoint += `?page=${args.page}`;
    }
    
    const campfires = await basecampRequest(endpoint);
    return { campfires };
  }
};