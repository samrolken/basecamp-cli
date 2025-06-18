export const tool = {
  name: 'getProjectPeople',
  description: 'Get all active people on a specific project',
  inputSchema: {
    type: 'object',
    properties: {
      projectId: {
        type: 'string',
        description: 'The ID of the project'
      }
    },
    required: ['projectId']
  },
  handler: async (args, basecampRequest) => {
    const { projectId } = args;
    const people = await basecampRequest(`/projects/${projectId}/people.json`);
    return { people };
  }
};