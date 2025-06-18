export const tool = {
  name: 'getProject',
  description: 'Gets detailed information about a specific project including its dock (tools)',
  inputSchema: {
    type: 'object',
    properties: {
      projectId: {
        type: 'string',
        description: 'The ID of the project to retrieve'
      }
    },
    required: ['projectId']
  },
  handler: async (args, basecampRequest) => {
    if (!args?.projectId) {
      throw new Error('projectId is required');
    }
    
    const project = await basecampRequest(`/projects/${args.projectId}.json`);
    return { project };
  }
};