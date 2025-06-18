export const tool = {
  name: 'createComment',
  description: 'Creates a new comment on any recording (message, document, todo, etc.)',
  inputSchema: {
    type: 'object',
    properties: {
      projectId: {
        type: 'string',
        description: 'ID of the project (bucket)'
      },
      recordingId: {
        type: 'string',
        description: 'ID of the recording (message, document, todo, etc.) to comment on'
      },
      content: {
        type: 'string',
        description: 'Content of the comment (required, supports HTML)'
      }
    },
    required: ['projectId', 'recordingId', 'content']
  },
  handler: async (args, basecampRequest) => {
    const { projectId, recordingId, content } = args;
    
    const requestBody = { content };
    
    const response = await basecampRequest(`/buckets/${projectId}/recordings/${recordingId}/comments.json`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(requestBody)
    });
    
    return { comment: response };
  }
};