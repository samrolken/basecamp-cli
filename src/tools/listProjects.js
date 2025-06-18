export const tool = {
  name: 'listProjects',
  description: 'Lists all projects in Basecamp',
  inputSchema: {
    type: 'object',
    properties: {
      status: {
        type: 'string',
        description: 'Filter by status: archived, trashed, or all (default: all active projects)',
        enum: ['archived', 'trashed', 'all']
      }
    },
    required: []
  },
  handler: async (args, basecampRequest) => {
    let endpoint = '/projects.json';
    if (args?.status === 'archived' || args?.status === 'trashed') {
      endpoint = `/projects.json?status=${args.status}`;
    }
    
    const projects = await basecampRequest(endpoint);
    return { projects };
  }
};