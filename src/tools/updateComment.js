export const tool = {
  name: 'updateComment',
  description: 'Updates an existing comment',
  inputSchema: {
    type: 'object',
    properties: {
      projectId: {
        type: 'string',
        description: 'ID of the project (bucket)'
      },
      commentId: {
        type: 'string',
        description: 'ID of the comment to update'
      },
      content: {
        type: 'string',
        description: 'New content of the comment (required, supports HTML)'
      }
    },
    required: ['projectId', 'commentId', 'content']
  },
  handler: async (args, basecampRequest) => {
    const { projectId, commentId, content } = args;
    
    const requestBody = { content };
    
    const response = await basecampRequest(`/buckets/${projectId}/comments/${commentId}.json`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(requestBody)
    });
    
    return { comment: response };
  }
};