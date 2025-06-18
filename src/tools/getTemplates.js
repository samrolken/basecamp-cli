export const tool = {
  name: 'getTemplates',
  description: 'Get available project templates that can be used to create new projects',
  inputSchema: {
    type: 'object',
    properties: {
      status: {
        type: 'string',
        description: 'Filter by template status',
        enum: ['active', 'archived', 'trashed']
      }
    },
    required: []
  },
  handler: async (args, basecampRequest) => {
    let url = '/templates.json';
    const queryParams = new URLSearchParams();
    
    // Add optional query parameters
    if (args?.status) queryParams.append('status', args.status);
    
    // Append query parameters if any exist
    const queryString = queryParams.toString();
    if (queryString) {
      url += `?${queryString}`;
    }
    
    const templates = await basecampRequest(url);
    return { templates };
  }
};