export const tool = {
  name: 'trashProject',
  description: 'Moves a project to trash (soft delete). Projects in trash are deleted permanently after 30 days.',
  inputSchema: {
    type: 'object',
    properties: {
      projectId: {
        type: 'string',
        description: 'ID of the project to trash'
      }
    },
    required: ['projectId']
  },
  handler: async (args, basecampRequest) => {
    const { projectId } = args;
    
    await basecampRequest(`projects/${projectId}.json`, {
      method: 'DELETE'
    });
    
    return { success: true, message: 'Project moved to trash successfully' };
  }
};