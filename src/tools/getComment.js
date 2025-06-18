export const tool = {
  name: 'getComment',
  description: 'Gets a specific comment by ID',
  inputSchema: {
    type: 'object',
    properties: {
      projectId: {
        type: 'string',
        description: 'ID of the project (bucket)'
      },
      commentId: {
        type: 'string',
        description: 'ID of the specific comment'
      }
    },
    required: ['projectId', 'commentId']
  },
  handler: async (args, basecampRequest) => {
    const { projectId, commentId } = args;
    
    const response = await basecampRequest(`buckets/${projectId}/comments/${commentId}.json`);
    
    return { comment: response };
  }
};