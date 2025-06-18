export const tool = {
  name: 'getComments',
  description: 'Gets paginated list of comments from any recording (message, document, todo, etc.)',
  inputSchema: {
    type: 'object',
    properties: {
      projectId: {
        type: 'string',
        description: 'ID of the project (bucket)'
      },
      recordingId: {
        type: 'string',
        description: 'ID of the recording (message, document, todo, etc.) to get comments from'
      },
      page: {
        type: 'number',
        description: 'Page number for pagination (optional, default: 1)'
      }
    },
    required: ['projectId', 'recordingId']
  },
  handler: async (args, basecampRequest) => {
    const { projectId, recordingId, page } = args;
    
    let url = `buckets/${projectId}/recordings/${recordingId}/comments.json`;
    if (page) {
      url += `?page=${page}`;
    }
    
    const response = await basecampRequest(url);
    
    return { comments: response };
  }
};