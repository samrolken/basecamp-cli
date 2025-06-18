export const tool = {
  name: 'trashComment',
  description: 'Moves a comment to trash (soft delete)',
  inputSchema: {
    type: 'object',
    properties: {
      projectId: {
        type: 'string',
        description: 'The ID of the project'
      },
      commentId: {
        type: 'string',
        description: 'The ID of the comment to trash'
      }
    },
    required: ['projectId', 'commentId']
  },
  handler: async (args, basecampRequest) => {
    const { projectId, commentId } = args;
    
    const response = await basecampRequest(`/buckets/${projectId}/recordings/${commentId}/status/trashed.json`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json'
      }
    });
    
    return { success: true, message: 'Comment moved to trash successfully' };
  }
};